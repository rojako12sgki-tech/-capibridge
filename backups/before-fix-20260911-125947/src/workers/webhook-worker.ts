/**
 * Webhook Worker
 * Processes webhook events and delivers them to destinations
 */

import { db } from "@/lib/db";
import { EmailClient } from "@/lib/integrations/email/client";
import { SlackClient } from "@/lib/integrations/slack/client";
import { DiscordClient } from "@/lib/integrations/discord/client";
import { TelegramClient } from "@/lib/integrations/telegram/client";

interface WebhookEvent {
  id: string;
  endpoint_id: string;
  payload: any;
  headers: any;
  signature: string;
  status: string;
  received_at: Date;
}

interface WebhookEndpoint {
  id: string;
  destination_url: string;
  signature_type: string;
  signature_secret: string;
  retry_policy: any;
  project_id: string;
  name: string;
}

interface UserNotification {
  email: string;
  slackChannel?: string;
  discordWebhook?: string;
  telegramChatId?: number;
}

class WebhookWorker {
  private emailClient: EmailClient;
  private slackClient: SlackClient;
  private discordClient: DiscordClient;
  private telegramClient: TelegramClient;

  constructor() {
    this.emailClient = new EmailClient({
      apiKey: process.env.RESEND_API_KEY!,
      from: 'Capibridge <noreply@capibridge.fyi>'
    });
    
    this.slackClient = new SlackClient({
      botToken: process.env.SLACK_BOT_TOKEN!,
      signingSecret: process.env.SLACK_SIGNING_SECRET!
    });
    
    this.discordClient = new DiscordClient(process.env.DISCORD_WEBHOOK_URL!);
    
    this.telegramClient = new TelegramClient({
      botToken: process.env.TELEGRAM_BOT_TOKEN!
    });
  }

  /**
   * Process pending webhook events
   */
  async processPendingEvents(): Promise<number> {
    const result = await db.query(
      `SELECT * FROM webhook_events 
       WHERE status = 'pending' 
       ORDER BY received_at ASC 
       LIMIT 100`
    );

    let processedCount = 0;

    for (const event of result.rows) {
      try {
        await this.processEvent(event);
        processedCount++;
      } catch (error) {
        console.error(`Failed to process event ${event.id}:`, error);
        await this.handleFailure(event, error);
      }
    }

    return processedCount;
  }

  /**
   * Process a single webhook event
   */
  private async processEvent(event: WebhookEvent): Promise<void> {
    // Get endpoint details
    const endpointResult = await db.query(
      `SELECT * FROM webhook_endpoints WHERE id = $1`,
      [event.endpoint_id]
    );

    if (endpointResult.rows.length === 0) {
      throw new Error('Endpoint not found');
    }

    const endpoint = endpointResult.rows[0] as WebhookEndpoint;

    // Deliver webhook
    const deliveryResult = await this.deliverWebhook(event, endpoint);

    // Update event status
    await db.query(
      `UPDATE webhook_events 
       SET status = $1, processed_at = NOW() 
       WHERE id = $2`,
      [deliveryResult.success ? 'delivered' : 'failed', event.id]
    );

    // Record delivery attempt
    await db.query(
      `INSERT INTO webhook_delivery_attempts 
       (event_id, attempt_number, status, response_status, response_body, error_message, attempted_at) 
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [
        event.id,
        deliveryResult.attemptNumber,
        deliveryResult.success ? 'success' : 'failed',
        deliveryResult.responseStatus,
        deliveryResult.responseBody,
        deliveryResult.errorMessage
      ]
    );

    // Send notifications if failed
    if (!deliveryResult.success) {
      await this.sendFailureNotification(endpoint, event, deliveryResult.failureCount);
    }
  }

  /**
   * Deliver webhook to destination
   */
  private async deliverWebhook(event: WebhookEvent, endpoint: WebhookEndpoint): Promise<{
    success: boolean;
    attemptNumber: number;
    responseStatus?: number;
    responseBody?: string;
    errorMessage?: string;
    failureCount: number;
  }> {
    const attemptNumber = await this.getAttemptCount(event.id);
    
    try {
      const response = await fetch(endpoint.destination_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Capibridge-Webhook/1.0',
          'X-Capibridge-Event-Id': event.id,
          'X-Capibridge-Signature': this.generateSignature(event.payload, endpoint.signature_secret),
          ...event.headers
        },
        body: JSON.stringify(event.payload),
        signal: AbortSignal.timeout(30000)
      });

      return {
        success: response.ok,
        attemptNumber,
        responseStatus: response.status,
        responseBody: await response.text(),
        errorMessage: response.ok ? undefined : `HTTP ${response.status}`,
        failureCount: response.ok ? 0 : attemptNumber
      };
    } catch (error: any) {
      return {
        success: false,
        attemptNumber,
        errorMessage: error.message,
        failureCount: attemptNumber
      };
    }
  }

  /**
   * Handle event delivery failure
   */
  private async handleFailure(event: WebhookEvent, error: any): Promise<void> {
    const maxAttempts = 3; // From retry policy
    const attemptCount = await this.getAttemptCount(event.id);

    if (attemptCount >= maxAttempts) {
      // Move to replay queue
      await db.query(
        `INSERT INTO webhook_replay_queue (event_id, reason, status, scheduled_at) 
         VALUES ($1, $2, 'pending', NOW())`,
        [event.id, error.message]
      );

      // Update event status
      await db.query(
        `UPDATE webhook_events SET status = 'exhausted' WHERE id = $1`,
        [event.id]
      );
    } else {
      // Schedule retry with exponential backoff
      const nextRetry = new Date(Date.now() + Math.pow(2, attemptCount) * 60000);
      await db.query(
        `UPDATE webhook_events 
         SET status = 'retrying', next_retry_at = $1 
         WHERE id = $2`,
        [nextRetry, event.id]
      );
    }
  }

  /**
   * Send failure notification to user
   */
  private async sendFailureNotification(endpoint: WebhookEndpoint, event: WebhookEvent, failureCount: number): Promise<void> {
    // Get user notification preferences
    const userResult = await db.query(
      `SELECT u.email, nc.channel_type, nc.channel_config 
       FROM webhook_endpoints we
       JOIN projects p ON we.project_id = p.id
       JOIN workspaces w ON p.workspace_id = w.id
       JOIN users u ON w.user_id = u.id
       LEFT JOIN notification_channels nc ON u.id = nc.user_id
       WHERE we.id = $1`,
      [endpoint.id]
    );

    if (userResult.rows.length === 0) return;

    const user = userResult.rows[0];

    // Send email notification
    if (user.email) {
      try {
        await this.emailClient.sendWebhookFailureAlert(
          { email: user.email },
          endpoint.name,
          failureCount
        );
      } catch (error) {
        console.error('Failed to send email notification:', error);
      }
    }

    // Send Slack notification
    if (user.channel_type === 'slack' && user.channel_config?.channel) {
      try {
        await this.slackClient.sendWebhookFailureAlert(
          user.channel_config.channel,
          endpoint.name,
          failureCount,
          `https://app.capibridge.fyi/webhooks/${endpoint.id}`
        );
      } catch (error) {
        console.error('Failed to send Slack notification:', error);
      }
    }

    // Send Discord notification
    if (user.channel_type === 'discord' && user.channel_config?.webhook_url) {
      try {
        const discord = new DiscordClient(user.channel_config.webhook_url);
        await discord.sendWebhookFailureAlert(endpoint.name, failureCount);
      } catch (error) {
        console.error('Failed to send Discord notification:', error);
      }
    }

    // Send Telegram notification
    if (user.channel_type === 'telegram' && user.channel_config?.chat_id) {
      try {
        await this.telegramClient.sendWebhookFailureAlert(
          user.channel_config.chat_id,
          endpoint.name,
          failureCount
        );
      } catch (error) {
        console.error('Failed to send Telegram notification:', error);
      }
    }
  }

  /**
   * Get attempt count for an event
   */
  private async getAttemptCount(eventId: string): Promise<number> {
    const result = await db.query(
      `SELECT COUNT(*) FROM webhook_delivery_attempts WHERE event_id = $1`,
      [eventId]
    );
    return parseInt(result.rows[0].count);
  }

  /**
   * Generate signature for webhook
   */
  private generateSignature(payload: any, secret: string): string {
    const crypto = require('crypto');
    const payloadStr = JSON.stringify(payload);
    return crypto
      .createHmac('sha256', secret)
      .update(payloadStr)
      .digest('hex');
  }
}

export const webhookWorker = new WebhookWorker();


/**
 * Notification Worker
 * Processes and sends notifications to users
 */

import { db } from "@/lib/db";
import { EmailClient } from "@/lib/integrations/email/client";
import { SlackClient } from "@/lib/integrations/slack/client";
import { DiscordClient } from "@/lib/integrations/discord/client";
import { TelegramClient } from "@/lib/integrations/telegram/client";

interface Notification {
  id: string;
  user_id: string;
  notification_type: string;
  title: string;
  message: string;
  metadata: any;
  severity: string;
  created_at: Date;
}

interface UserPreferences {
  email: string;
  channel_type?: 'email' | 'slack' | 'discord' | 'telegram';
  slack_channel?: string;
  discord_webhook?: string;
  telegram_chat_id?: number;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  digest_enabled?: boolean;
}

class NotificationWorker {
  private emailClient: EmailClient;
  private slackClient: SlackClient;
  private discordClient: DiscordClient;
  private telegramClient: TelegramClient;

  constructor() {
    this.emailClient = new EmailClient({
      apiKey: process.env.RESEND_API_KEY!,
      from: 'Capibridge <notifications@capibridge.fyi>'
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
   * Process pending notifications
   */
  async processNotifications(): Promise<number> {
    const result = await db.query(
      `SELECT n.*, u.email, nc.channel_type, nc.channel_config, np.quiet_hours_start, np.quiet_hours_end
       FROM notifications n
       JOIN users u ON n.user_id = u.id
       LEFT JOIN notification_channels nc ON u.id = nc.user_id
       LEFT JOIN notification_preferences np ON u.id = np.user_id AND n.notification_type = np.notification_type
       WHERE n.sent_at IS NULL
       ORDER BY n.created_at ASC
       LIMIT 100`
    );

    let sentCount = 0;

    for (const notification of result.rows) {
      try {
        await this.sendNotification(notification);
        sentCount++;
      } catch (error) {
        console.error(`Failed to send notification ${notification.id}:`, error);
      }
    }

    return sentCount;
  }

  /**
   * Send a single notification
   */
  private async sendNotification(notification: Notification & UserPreferences): Promise<void> {
    // Check quiet hours
    if (this.isQuietHours(notification.quiet_hours_start, notification.quiet_hours_end)) {
      // Schedule for later
      return;
    }

    // Send via preferred channel
    if (notification.channel_type === 'email' && notification.email) {
      await this.sendEmail(notification);
    } else if (notification.channel_type === 'slack' && notification.slack_channel) {
      await this.sendSlack({ ...notification, slack_channel: notification.slack_channel! });
    } else if (notification.channel_type === 'discord' && notification.discord_webhook) {
      await this.sendDiscord({ ...notification, discord_webhook: notification.discord_webhook! });
    } else if (notification.channel_type === 'telegram' && notification.telegram_chat_id) {
      await this.sendTelegram({ ...notification, telegram_chat_id: notification.telegram_chat_id! });
    }

    // Mark as sent
    await db.query(
      `UPDATE notifications SET sent_at = NOW() WHERE id = $1`,
      [notification.id]
    );
  }

  /**
   * Send email notification
   */
  private async sendEmail(notification: Notification & { email: string }): Promise<void> {
    const templates: Record<string, { subject: string; html: string }> = {
      'api_down': {
        subject: `🔴 ${notification.title}`,
        html: `<h1>${notification.title}</h1><p>${notification.message}</p>`
      },
      'webhook_failed': {
        subject: `⚠️ ${notification.title}`,
        html: `<h1>${notification.title}</h1><p>${notification.message}</p>`
      },
      'contract_changed': {
        subject: `📝 ${notification.title}`,
        html: `<h1>${notification.title}</h1><p>${notification.message}</p>`
      },
      'usage_limit': {
        subject: `📊 ${notification.title}`,
        html: `<h1>${notification.title}</h1><p>${notification.message}</p>`
      }
    };

    const template = templates[notification.notification_type] || {
      subject: notification.title,
      html: `<h1>${notification.title}</h1><p>${notification.message}</p>`
    };

    await this.emailClient.send({
      to: { email: notification.email },
      subject: template.subject,
      html: template.html,
      tags: [
        { name: 'type', value: notification.notification_type },
        { name: 'severity', value: notification.severity }
      ]
    });
  }

  /**
   * Send Slack notification
   */
  private async sendSlack(notification: Notification & { slack_channel: string }): Promise<void> {
    const severityMap: Record<string, 'info' | 'warning' | 'critical' | 'success'> = {
      'info': 'info',
      'warning': 'warning',
      'error': 'critical',
      'success': 'success'
    };

    await this.slackClient.sendAlert(
      notification.slack_channel,
      notification.title,
      notification.message,
      severityMap[notification.severity] || 'info'
    );
  }

  /**
   * Send Discord notification
   */
  private async sendDiscord(notification: Notification & { discord_webhook: string }): Promise<void> {
    const discord = new DiscordClient(notification.discord_webhook);

    const severityMap: Record<string, 'info' | 'warning' | 'critical' | 'success'> = {
      'info': 'info',
      'warning': 'warning',
      'error': 'critical',
      'success': 'success'
    };

    await discord.sendAlert(
      notification.title,
      notification.message,
      severityMap[notification.severity] || 'info'
    );
  }

  /**
   * Send Telegram notification
   */
  private async sendTelegram(notification: Notification & { telegram_chat_id: number }): Promise<void> {
    const severityMap: Record<string, 'info' | 'warning' | 'critical' | 'success'> = {
      'info': 'info',
      'warning': 'warning',
      'error': 'critical',
      'success': 'success'
    };

    await this.telegramClient.sendAlert(
      notification.telegram_chat_id,
      notification.title,
      notification.message,
      severityMap[notification.severity] || 'info'
    );
  }

  /**
   * Check if current time is within quiet hours
   */
  private isQuietHours(start?: string, end?: string): boolean {
    if (!start || !end) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);

    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      // Quiet hours span midnight
      return currentTime >= startTime || currentTime <= endTime;
    }
  }
}

export const notificationWorker = new NotificationWorker();

/**
 * Monitor Worker
 * Performs API health checks and uptime monitoring
 */

import { db } from "@/lib/db";
import { EmailClient } from "@/lib/integrations/email/client";
import { SlackClient } from "@/lib/integrations/slack/client";
import { DiscordClient } from "@/lib/integrations/discord/client";
import { TelegramClient } from "@/lib/integrations/telegram/client";

interface ApiMonitor {
  id: string;
  name: string;
  url: string;
  method: string;
  headers: any;
  body: string;
  auth_type: string;
  auth_config: any;
  interval_seconds: number;
  timeout_seconds: number;
  success_conditions: any;
  project_id: string;
}

interface MonitorResult {
  status: 'up' | 'down' | 'degraded';
  responseStatus: number;
  responseTime: number;
  responseSize: number;
  errorMessage?: string;
}

class MonitorWorker {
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
   * Check all monitors that are due
   */
  async checkDueMonitors(): Promise<number> {
    const result = await db.query(
      `SELECT * FROM api_monitors
       WHERE status = 'active'
       AND (
         last_check_at IS NULL
         OR last_check_at < NOW() - (interval_seconds * INTERVAL '1 second')
       )
       ORDER BY last_check_at ASC NULLS FIRST
       LIMIT 100`
    );

    let checkedCount = 0;

    for (const monitor of result.rows) {
      try {
        await this.checkMonitor(monitor);
        checkedCount++;
      } catch (error) {
        console.error(`Failed to check monitor ${monitor.id}:`, error);
      }
    }

    return checkedCount;
  }

  /**
   * Check a single API monitor
   */
  private async checkMonitor(monitor: ApiMonitor): Promise<void> {
    const startTime = Date.now();

    try {
      // Perform HTTP request
      const response = await fetch(monitor.url, {
        method: monitor.method || 'GET',
        headers: this.buildHeaders(monitor),
        body: monitor.body || undefined,
        signal: AbortSignal.timeout(monitor.timeout_seconds * 1000)
      });

      const responseTime = Date.now() - startTime;
      const responseSize = parseInt(response.headers.get('content-length') || '0');
      const responseText = await response.text();

      // Validate response
      const validationResult = this.validateResponse(response, responseText, monitor.success_conditions);

      // Record check result
      await this.recordCheck(monitor, {
        status: validationResult.valid ? 'up' : 'down',
        responseStatus: response.status,
        responseTime,
        responseSize,
        errorMessage: validationResult.error
      });

      // Send alert if down
      if (!validationResult.valid) {
        await this.sendDowntimeAlert(monitor, response.status, validationResult.error ?? 'Validation failed');
      }

    } catch (error: any) {
      // Record failure
      await this.recordCheck(monitor, {
        status: 'down',
        responseStatus: 0,
        responseTime: Date.now() - startTime,
        responseSize: 0,
        errorMessage: error.message
      });

      // Send alert
      await this.sendDowntimeAlert(monitor, 0, error.message);
    }
  }

  /**
   * Build request headers
   */
  private buildHeaders(monitor: ApiMonitor): HeadersInit {
    const headers: Record<string, string> = {
      'User-Agent': 'Capibridge-Monitor/1.0',
      ...(monitor.headers || {})
    };

    // Add auth headers
    if (monitor.auth_type === 'bearer') {
      headers['Authorization'] = `Bearer ${monitor.auth_config?.token}`;
    } else if (monitor.auth_type === 'basic') {
      const credentials = Buffer.from(
        `${monitor.auth_config?.username}:${monitor.auth_config?.password}`
      ).toString('base64');
      headers['Authorization'] = `Basic ${credentials}`;
    } else if (monitor.auth_type === 'api_key') {
      headers[monitor.auth_config?.header_name || 'X-API-Key'] = monitor.auth_config?.api_key;
    }

    return headers;
  }

  /**
   * Validate response against success conditions
   */
  private validateResponse(
    response: Response,
    body: string,
    conditions: any
  ): { valid: boolean; error?: string } {
    try {
      const data = JSON.parse(body);

      // Check status code
      if (conditions?.status_code && response.status !== conditions.status_code) {
        return {
          valid: false,
          error: `Expected status ${conditions.status_code}, got ${response.status}`
        };
      }

      // Check response time
      if (conditions?.max_response_time) {
        // This is checked separately
      }

      // Check field exists
      if (conditions?.field_exists) {
        const fieldPath = conditions.field_exists.split('.');
        let value = data;
        for (const field of fieldPath) {
          if (value === undefined || value === null) {
            return { valid: false, error: `Field '${conditions.field_exists}' not found` };
          }
          value = value[field];
        }
      }

      // Check field value
      if (conditions?.field_value) {
        const { field, expected } = conditions.field_value;
        const fieldPath = field.split('.');
        let value = data;
        for (const f of fieldPath) {
          value = value[f];
        }
        if (value !== expected) {
          return {
            valid: false,
            error: `Field '${field}' expected '${expected}', got '${value}'`
          };
        }
      }

      return { valid: true };
    } catch (error: any) {
      return { valid: false, error: `Validation error: ${error.message}` };
    }
  }

  /**
   * Record check result
   */
  private async recordCheck(monitor: ApiMonitor, result: MonitorResult): Promise<void> {
    await db.query(
      `INSERT INTO api_monitor_checks
       (monitor_id, status, response_status, response_time_ms, response_size_bytes, error_message, checked_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [monitor.id, result.status, result.responseStatus, result.responseTime, result.responseSize, result.errorMessage]
    );

    // Update last check time
    await db.query(
      `UPDATE api_monitors SET last_check_at = NOW() WHERE id = $1`,
      [monitor.id]
    );

    // Update daily uptime
    await this.updateDailyUptime(monitor.id, result.status === 'up');
  }

  /**
   * Update daily uptime stats
   */
  private async updateDailyUptime(monitorId: string, isUp: boolean): Promise<void> {
    await db.query(
      `INSERT INTO api_monitor_uptime (monitor_id, date, uptime_percentage, total_checks, successful_checks, avg_response_time_ms)
       VALUES ($1, CURRENT_DATE, 0, 1, $2, 0)
       ON CONFLICT (monitor_id, date) DO UPDATE SET
         total_checks = api_monitor_uptime.total_checks + 1,
         successful_checks = api_monitor_uptime.successful_checks + $2,
         uptime_percentage = (api_monitor_uptime.successful_checks + $2) * 100.0 / (api_monitor_uptime.total_checks + 1)`,
      [monitorId, isUp ? 1 : 0]
    );
  }

  /**
   * Send downtime alert
   */
  private async sendDowntimeAlert(monitor: ApiMonitor, statusCode: number, error: string): Promise<void> {
    // Get user notification preferences
    const userResult = await db.query(
      `SELECT u.email, nc.channel_type, nc.channel_config
       FROM api_monitors m
       JOIN projects p ON m.project_id = p.id
       JOIN workspaces w ON p.workspace_id = w.id
       JOIN users u ON w.user_id = u.id
       LEFT JOIN notification_channels nc ON u.id = nc.user_id
       WHERE m.id = $1`,
      [monitor.id]
    );

    if (userResult.rows.length === 0) return;

    const user = userResult.rows[0];

    // Send email
    if (user.email) {
      try {
        await this.emailClient.sendApiDowntimeAlert(
          { email: user.email },
          monitor.name,
          5 // minutes
        );
      } catch (error) {
        console.error('Failed to send email alert:', error);
      }
    }

    // Send Slack
    if (user.channel_type === 'slack' && user.channel_config?.channel) {
      try {
        await this.slackClient.sendApiDowntimeAlert(
          user.channel_config.channel,
          monitor.name,
          5,
          `https://app.capibridge.fyi/monitoring/${monitor.id}`
        );
      } catch (error) {
        console.error('Failed to send Slack alert:', error);
      }
    }

    // Send Discord
    if (user.channel_type === 'discord' && user.channel_config?.webhook_url) {
      try {
        const discord = new DiscordClient(user.channel_config.webhook_url);
        await discord.sendApiDowntimeAlert(monitor.name, 5);
      } catch (error) {
        console.error('Failed to send Discord alert:', error);
      }
    }

    // Send Telegram
    if (user.channel_type === 'telegram' && user.channel_config?.chat_id) {
      try {
        await this.telegramClient.sendApiDowntimeAlert(
          user.channel_config.chat_id,
          monitor.name,
          5
        );
      } catch (error) {
        console.error('Failed to send Telegram alert:', error);
      }
    }
  }
}

export const monitorWorker = new MonitorWorker();
 /**
 * Monitor Worker
 * Performs API health checks and uptime monitoring
 */

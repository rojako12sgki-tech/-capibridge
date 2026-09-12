/**
 * Slack Integration
 * Handles Slack notifications and webhooks
 */

interface SlackConfig {
  botToken: string;
  signingSecret: string;
}

interface SlackMessage {
  channel: string;
  text?: string;
  blocks?: any[];
  attachments?: any[];
  thread_ts?: string;
  reply_broadcast?: boolean;
}

interface SlackMessageResponse {
  ok: boolean;
  channel: string;
  ts: string;
  message?: any;
}

class SlackClient {
  private config: SlackConfig;
  private baseUrl = 'https://slack.com/api';

  constructor(config: SlackConfig) {
    this.config = config;
  }

  private async request<T>(endpoint: string, body: any): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Authorization': `Bearer ${this.config.botToken}`,
      'Content-Type': 'application/json',
    };

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error('Slack API error');
    }

    const result = await response.json() as SlackMessageResponse & {
      error?: string;
    };

    if (!result.ok) {
      throw new Error(`Slack API error: ${result.error}`);
    }

    return result as T;
  }

  async sendMessage(message: SlackMessage): Promise<SlackMessageResponse> {
    return this.request<SlackMessageResponse>('/chat.postMessage', message);
  }

  async sendAlert(channel: string, title: string, message: string, severity: 'info' | 'warning' | 'critical' | 'success'): Promise<SlackMessageResponse> {
    const colors = {
      info: '#2563eb',
      warning: '#f59e0b',
      critical: '#dc2626',
      success: '#16a34a',
    };

    return this.sendMessage({
      channel,
      attachments: [{
        color: colors[severity],
        title,
        text: message,
        footer: 'Capibridge',
        ts: Math.floor(Date.now() / 1000),
      }],
    });
  }

  async sendWebhookFailureAlert(channel: string, webhookName: string, failureCount: number, workspaceUrl: string): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '🔴 Webhook Failure Alert',
      `Your webhook *${webhookName}* has failed *${failureCount}* times.\n\nPlease check your endpoint configuration.`,
      'critical'
    );
  }

  async sendApiDowntimeAlert(channel: string, apiName: string, downtime: number, monitoringUrl: string): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '🔴 API Downtime Alert',
      `Your monitored API *${apiName}* has been down for *${downtime}* minutes.`,
      'critical'
    );
  }

  async sendContractChangeAlert(channel: string, apiName: string, changeType: string, details: string): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '⚠️ API Contract Change Detected',
      `API: *${apiName}*\nChange: *${changeType}*\n\n${details}`,
      'warning'
    );
  }

  async sendUsageAlert(channel: string, usageType: string, percentage: number): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '⚠️ Usage Alert',
      `You've used *${percentage}%* of your ${usageType} limit for this billing period.`,
      'warning'
    );
  }

  async sendWelcomeMessage(channel: string, userName: string): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '👋 Welcome to Capibridge!',
      `Hi *${userName}*, thanks for joining! Let's get started protecting your API integrations.`,
      'success'
    );
  }

  async sendPaymentSuccessAlert(channel: string, amount: number, currency: string, plan: string): Promise<SlackMessageResponse> {
    return this.sendAlert(
      channel,
      '✅ Payment Successful',
      `Payment of *${currency} ${(amount / 100).toFixed(2)}* received for *${plan}* plan.`,
      'success'
    );
  }
}

export { SlackClient };
export type { SlackConfig, SlackMessage, SlackMessageResponse };

/**
 * Discord Integration
 * Handles Discord webhook notifications
 */

interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string;
  footer?: {
    text: string;
    icon_url?: string;
  };
  fields?: {
    name: string;
    value: string;
    inline?: boolean;
  }[];
  thumbnail?: {
    url: string;
  };
  image?: {
    url: string;
  };
  author?: {
    name: string;
    url?: string;
    icon_url?: string;
  };
}

interface DiscordWebhookPayload {
  content?: string;
  embeds?: DiscordEmbed[];
  username?: string;
  avatar_url?: string;
  tts?: boolean;
}

class DiscordClient {
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  private async send(payload: DiscordWebhookPayload): Promise<void> {
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Discord webhook error');
    }
  }

  async sendMessage(content: string): Promise<void> {
    await this.send({ content });
  }

  async sendEmbed(embed: DiscordEmbed): Promise<void> {
    await this.send({ embeds: [embed] });
  }

  async sendAlert(title: string, description: string, severity: 'info' | 'warning' | 'critical' | 'success'): Promise<void> {
    const colors = {
      info: 0x2563eb,
      warning: 0xf59e0b,
      critical: 0xdc2626,
      success: 0x16a34a,
    };

    const emojis = {
      info: 'ℹ️',
      warning: '⚠️',
      critical: '🔴',
      success: '✅',
    };

    await this.sendEmbed({
      title: `${emojis[severity]} ${title}`,
      description,
      color: colors[severity],
      timestamp: new Date().toISOString(),
      footer: { text: 'Capibridge' },
    });
  }

  async sendWebhookFailureAlert(webhookName: string, failureCount: number): Promise<void> {
    await this.sendAlert(
      'Webhook Failure',
      `Your webhook **${webhookName}** has failed **${failureCount}** times.\n\nPlease check your endpoint configuration.`,
      'critical'
    );
  }

  async sendApiDowntimeAlert(apiName: string, downtime: number): Promise<void> {
    await this.sendAlert(
      'API Downtime',
      `Your monitored API **${apiName}** has been down for **${downtime}** minutes.`,
      'critical'
    );
  }

  async sendContractChangeAlert(apiName: string, changeType: string, details: string): Promise<void> {
    await this.sendAlert(
      'API Contract Change',
      `API: **${apiName}**\nChange: **${changeType}**\n\n${details}`,
      'warning'
    );
  }

  async sendUsageAlert(usageType: string, percentage: number): Promise<void> {
    await this.sendAlert(
      'Usage Alert',
      `You've used **${percentage}%** of your ${usageType} limit for this billing period.`,
      'warning'
    );
  }

  async sendWelcomeMessage(userName: string): Promise<void> {
    await this.sendAlert(
      'Welcome to Capibridge!',
      `Hi **${userName}**, thanks for joining! Let's get started protecting your API integrations.`,
      'success'
    );
  }

  async sendPaymentSuccessAlert(amount: number, currency: string, plan: string): Promise<void> {
    await this.sendAlert(
      'Payment Successful',
      `Payment of **${currency} ${(amount / 100).toFixed(2)}** received for **${plan}** plan.`,
      'success'
    );
  }
}

export { DiscordClient };
export type { DiscordEmbed, DiscordWebhookPayload };

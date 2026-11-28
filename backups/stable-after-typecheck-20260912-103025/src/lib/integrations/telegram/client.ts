/**
 * Telegram Bot Integration
 * Handles Telegram notifications
 */

interface TelegramConfig {
  botToken: string;
}

interface TelegramMessage {
  chat_id: number | string;
  text: string;
  parse_mode?: 'Markdown' | 'HTML';
  disable_web_page_preview?: boolean;
  disable_notification?: boolean;
  reply_markup?: {
    inline_keyboard?: any[];
    keyboard?: any[];
    force_reply?: boolean;
  };
}

interface TelegramMessageResponse {
  ok: boolean;
  result: {
    message_id: number;
    chat: {
      id: number;
      type: string;
    };
    date: number;
    text: string;
  };
}

class TelegramClient {
  private config: TelegramConfig;
  private baseUrl = 'https://api.telegram.org/bot';

  constructor(config: TelegramConfig) {
    this.config = config;
  }

  private async request<T>(method: string, body: any): Promise<T> {
    const url = `${this.baseUrl}${this.config.botToken}/${method}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error('Telegram API error');
    }

    const result = await response.json() as
      | TelegramMessageResponse
      | { ok: false; description?: string };

    if (!result.ok) {
      const description =
        "description" in result ? result.description : "unknown error";
      throw new Error(`Telegram API error: ${description}`);
    }

    return result as T;
  }

  async sendMessage(message: TelegramMessage): Promise<TelegramMessageResponse> {
    return this.request<TelegramMessageResponse>('sendMessage', message);
  }

  async sendAlert(chatId: number | string, title: string, message: string, severity: 'info' | 'warning' | 'critical' | 'success'): Promise<TelegramMessageResponse> {
    const emojis = {
      info: 'ℹ️',
      warning: '⚠️',
      critical: '🔴',
      success: '✅',
    };

    return this.sendMessage({
      chat_id: chatId,
      text: `${emojis[severity]} *${title}*\n\n${message}`,
      parse_mode: 'Markdown',
    });
  }

  async sendWebhookFailureAlert(chatId: number | string, webhookName: string, failureCount: number): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'Webhook Failure',
      `Your webhook *${webhookName}* has failed *${failureCount}* times.\n\nPlease check your endpoint configuration.`,
      'critical'
    );
  }

  async sendApiDowntimeAlert(chatId: number | string, apiName: string, downtime: number): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'API Downtime',
      `Your monitored API *${apiName}* has been down for *${downtime}* minutes.`,
      'critical'
    );
  }

  async sendContractChangeAlert(chatId: number | string, apiName: string, changeType: string, details: string): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'API Contract Change',
      `API: *${apiName}*\nChange: *${changeType}*\n\n${details}`,
      'warning'
    );
  }

  async sendUsageAlert(chatId: number | string, usageType: string, percentage: number): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'Usage Alert',
      `You've used *${percentage}%* of your ${usageType} limit for this billing period.`,
      'warning'
    );
  }

  async sendWelcomeMessage(chatId: number | string, userName: string): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'Welcome to Capibridge!',
      `Hi *${userName}*, thanks for joining! Let's get started protecting your API integrations.`,
      'success'
    );
  }

  async sendPaymentSuccessAlert(chatId: number | string, amount: number, currency: string, plan: string): Promise<TelegramMessageResponse> {
    return this.sendAlert(
      chatId,
      'Payment Successful',
      `Payment of *${currency} ${(amount / 100).toFixed(2)}* received for *${plan}* plan.`,
      'success'
    );
  }

  async getMe() {
    return this.request('getMe', {});
  }
}

export { TelegramClient };
export type { TelegramConfig, TelegramMessage, TelegramMessageResponse };

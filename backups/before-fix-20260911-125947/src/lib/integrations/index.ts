import { GitHubClient } from "./github/client";
import { TelegramClient } from "./telegram/client";
import { DiscordClient } from "./discord/client";
import { SlackClient } from "./slack/client";
import { EmailClient } from "./email/client";
import { StripeClient } from "./stripe/client";
/**
 * Integrations Index
 * Central export for all integrations
 */

export { StripeClient } from './stripe/client';
export type { StripeConfig, StripeCustomer, StripeSubscription, StripePaymentIntent, StripeWebhookEvent } from './stripe/client';
export { StripeWebhookProcessor } from './stripe/webhook';

export { EmailClient } from './email/client';
export type { EmailConfig, EmailRecipient, EmailOptions, EmailResponse } from './email/client';

export { SlackClient } from './slack/client';
export type { SlackConfig, SlackMessage } from './slack/client';

export { DiscordClient } from './discord/client';
export type { DiscordEmbed, DiscordWebhookPayload } from './discord/client';

export { TelegramClient } from './telegram/client';
export type { TelegramConfig, TelegramMessage } from './telegram/client';

export { GitHubClient } from './github/client';
export type { GitHubConfig, GitHubIssue } from './github/client';

// Integration Factory
export function createIntegration(type: string, config: any) {
  switch (type) {
    case 'stripe':
      return new StripeClient(config);
    case 'email':
      return new EmailClient(config);
    case 'slack':
      return new SlackClient(config);
    case 'discord':
      return new DiscordClient(config.webhookUrl);
    case 'telegram':
      return new TelegramClient(config);
    case 'github':
      return new GitHubClient(config);
    default:
      throw new Error(`Unknown integration type: ${type}`);
  }
}


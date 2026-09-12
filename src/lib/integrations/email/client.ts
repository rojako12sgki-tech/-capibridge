/**
 * Email Service Integration (Resend)
 * Handles transactional emails
 */

interface EmailConfig {
  apiKey: string;
  from: string;
  replyTo?: string;
}

interface EmailRecipient {
  email: string;
  name?: string;
}

interface EmailAttachment {
  filename: string;
  content: string | Buffer;
  contentType?: string;
}

interface EmailOptions {
  to: EmailRecipient | EmailRecipient[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: EmailRecipient | EmailRecipient[];
  bcc?: EmailRecipient | EmailRecipient[];
  attachments?: EmailAttachment[];
  headers?: Record<string, string>;
  tags?: { name: string; value: string }[];
}

interface EmailResponse {
  id: string;
  from: string;
  to: string[];
  created_at: string;
}

class EmailClient {
  private config: EmailConfig;
  private baseUrl = 'https://api.resend.com';

  constructor(config: EmailConfig) {
    this.config = config;
  }

  private async request<T>(endpoint: string, options: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
    };

    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...options.headers },
    });

    if (!response.ok) {
      const error = await response.json() as { message?: string };
      throw new Error(error.message || 'Email API error');
    }

    return response.json();
  }

  async send(options: EmailOptions): Promise<EmailResponse> {
    const body: any = {
      from: options.from || this.config.from,
      to: Array.isArray(options.to)
        ? options.to.map(r => r.name ? `${r.name} <${r.email}>` : r.email)
        : [options.to.name ? `${options.to.name} <${options.to.email}>` : options.to.email],
      subject: options.subject,
      html: options.html,
    };

    if (options.text) body.text = options.text;
    if (options.replyTo || this.config.replyTo) {
      body.reply_to = options.replyTo || this.config.replyTo;
    }
    if (options.cc) {
      body.cc = Array.isArray(options.cc)
        ? options.cc.map(r => r.name ? `${r.name} <${r.email}>` : r.email)
        : [options.cc.name ? `${options.cc.name} <${options.cc.email}>` : options.cc.email];
    }
    if (options.bcc) {
      body.bcc = Array.isArray(options.bcc)
        ? options.bcc.map(r => r.name ? `${r.name} <${r.email}>` : r.email)
        : [options.bcc.name ? `${options.bcc.name} <${options.bcc.email}>` : options.bcc.email];
    }
    if (options.attachments) body.attachments = options.attachments;
    if (options.headers) body.headers = options.headers;
    if (options.tags) body.tags = options.tags;

    return this.request<EmailResponse>('/emails', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async sendWelcomeEmail(to: EmailRecipient): Promise<EmailResponse> {
    return this.send({
      to,
      subject: 'Welcome to Capibridge!',
      html: `
        <h1>Welcome to Capibridge!</h1>
        <p>Thanks for joining us. Let's get started protecting your API integrations.</p>
        <p>Best regards,<br>The Capibridge Team</p>
      `,
      text: 'Welcome to Capibridge! Thanks for joining us.',
      tags: [{ name: 'type', value: 'welcome' }],
    });
  }

  async sendVerificationEmail(to: EmailRecipient, verificationUrl: string): Promise<EmailResponse> {
    return this.send({
      to,
      subject: 'Verify your email - Capibridge',
      html: `
        <h1>Verify your email</h1>
        <p>Click the link below to verify your email address:</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px;">Verify Email</a>
        <p>Or copy this link: ${verificationUrl}</p>
      `,
      text: `Verify your email: ${verificationUrl}`,
      tags: [{ name: 'type', value: 'verification' }],
    });
  }

  async sendPasswordResetEmail(to: EmailRecipient, resetUrl: string): Promise<EmailResponse> {
    return this.send({
      to,
      subject: 'Reset your password - Capibridge',
      html: `
        <h1>Reset your password</h1>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px;">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
      `,
      text: `Reset your password: ${resetUrl}`,
      tags: [{ name: 'type', value: 'password-reset' }],
    });
  }

  async sendInvoiceEmail(to: EmailRecipient, invoiceUrl: string, amount: number, currency: string): Promise<EmailResponse> {
    return this.send({
      to,
      subject: `Invoice for ${currency} ${(amount / 100).toFixed(2)}`,
      html: `
        <h1>Your Invoice</h1>
        <p>Amount due: ${currency} ${(amount / 100).toFixed(2)}</p>
        <a href="${invoiceUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px;">View Invoice</a>
      `,
      text: `Invoice for ${currency} ${(amount / 100).toFixed(2)}: ${invoiceUrl}`,
      tags: [{ name: 'type', value: 'invoice' }],
    });
  }

  async sendWebhookFailureAlert(to: EmailRecipient, webhookName: string, failureCount: number): Promise<EmailResponse> {
    return this.send({
      to,
      subject: `Alert: ${webhookName} is failing`,
      html: `
        <h1>Webhook Failure Alert</h1>
        <p>Your webhook <strong>${webhookName}</strong> has failed ${failureCount} times.</p>
        <p>Please check your endpoint configuration.</p>
        <a href="https://app.capibridge.fyi/webhooks" style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px;">View Webhooks</a>
      `,
      text: `Webhook ${webhookName} has failed ${failureCount} times.`,
      tags: [{ name: 'type', value: 'alert' }, { name: 'severity', value: 'high' }],
    });
  }

  async sendApiDowntimeAlert(to: EmailRecipient, apiName: string, downtime: number): Promise<EmailResponse> {
    return this.send({
      to,
      subject: `Alert: ${apiName} is down`,
      html: `
        <h1>API Downtime Alert</h1>
        <p>Your monitored API <strong>${apiName}</strong> has been down for ${downtime} minutes.</p>
        <a href="https://app.capibridge.fyi/monitoring" style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px;">View Monitoring</a>
      `,
      text: `API ${apiName} has been down for ${downtime} minutes.`,
      tags: [{ name: 'type', value: 'alert' }, { name: 'severity', value: 'critical' }],
    });
  }
}

export { EmailClient };
export type { EmailConfig, EmailRecipient, EmailOptions, EmailAttachment, EmailResponse };

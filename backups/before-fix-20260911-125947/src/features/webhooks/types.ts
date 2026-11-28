export interface CreateWebhookEndpointInput {
  projectId: string;
  name: string;
  url: string;
  secret?: string;
  headers?: Record<string, string>;
  retryCount?: number;
  timeout?: number;
}

export interface CreateWebhookEventInput {
  projectId: string;
  endpointId?: string;
  source: string;
  eventType: string;
  payload: Record<string, unknown>;
  signature?: string;
}

export interface DeliverWebhookInput {
  eventId: string;
  endpointId: string;
  url: string;
  secret?: string;
  headers?: Record<string, string>;
  timeout?: number;
}

export interface ReplayWebhookInput {
  eventId: string;
  endpointId?: string;
}

export type WebhookStatus = "pending" | "processing" | "delivered" | "failed" | "replayed";

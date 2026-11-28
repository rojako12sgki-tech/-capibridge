export type NotificationType = "info" | "warning" | "error" | "success";

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, unknown>;
  expiresAt?: string;
}

export interface NotificationPreferencesInput {
  emailEnabled?: boolean;
  inAppEnabled?: boolean;
  webhookFailed?: boolean;
  webhookDelivered?: boolean;
  contractChanges?: boolean;
  systemAlerts?: boolean;
}

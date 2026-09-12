import type { Db } from "../../db/client";
import {
  createNotification,
  getNotificationsByUser,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
} from "../../db/repositories/notifications";
import {
  getNotificationPreferences,
  upsertNotificationPreferences
} from "../../db/repositories/notification-preferences";
import type {
  CreateNotificationInput,
  NotificationPreferencesInput
} from "./types";
import { generateId, nowIso } from "../../lib/utils";

// ==================== NOTIFICATIONS ====================

export async function createNotificationService(
  db: Db,
  input: CreateNotificationInput
): Promise<{ notificationId: string }> {
  const notificationId = generateId("ntf");

  await createNotification(db, {
    id: notificationId,
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link || null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    isRead: false,
    readAt: null,
    createdAt: nowIso(),
    expiresAt: input.expiresAt || null
  });

  return { notificationId };
}

export async function getNotificationsService(
  db: Db,
  userId: string,
  limit = 50,
  offset = 0
): Promise<any[]> {
  const notifications = await getNotificationsByUser(db, userId, limit, offset);
  return notifications.map(n => ({
    ...n,
    metadata: n.metadata ? JSON.parse(n.metadata) : null
  }));
}

export async function getUnreadCountService(
  db: Db,
  userId: string
): Promise<number> {
  return await getUnreadNotificationsCount(db, userId);
}

export async function markAsReadService(
  db: Db,
  notificationId: string
): Promise<void> {
  await markNotificationAsRead(db, notificationId);
}

export async function markAllAsReadService(
  db: Db,
  userId: string
): Promise<void> {
  await markAllNotificationsAsRead(db, userId);
}

export async function deleteNotificationService(
  db: Db,
  notificationId: string
): Promise<void> {
  await deleteNotification(db, notificationId);
}

// ==================== PREFERENCES ====================

export async function getPreferencesService(
  db: Db,
  userId: string
): Promise<any | null> {
  return await getNotificationPreferences(db, userId);
}

export async function updatePreferencesService(
  db: Db,
  userId: string,
  updates: NotificationPreferencesInput
): Promise<void> {
  await upsertNotificationPreferences(db, userId, updates);
}

// ==================== SYSTEM NOTIFICATIONS ====================

export async function notifyWebhookFailed(
  db: Db,
  userId: string,
  webhookName: string,
  errorMessage: string
): Promise<void> {
  await createNotificationService(db, {
    userId,
    type: "error",
    title: "Webhook Delivery Failed",
    message: `Failed to deliver webhook: ${webhookName}. Error: ${errorMessage}`,
    link: "/webhooks",
    metadata: { webhookName, errorMessage }
  });
}

export async function notifyContractChange(
  db: Db,
  userId: string,
  endpointName: string,
  changeType: string
): Promise<void> {
  await createNotificationService(db, {
    userId,
    type: "warning",
    title: "API Contract Change Detected",
    message: `Contract change detected for endpoint: ${endpointName}. Type: ${changeType}`,
    link: "/contract-watch",
    metadata: { endpointName, changeType }
  });
}

export async function notifySystemAlert(
  db: Db,
  userId: string,
  title: string,
  message: string
): Promise<void> {
  await createNotificationService(db, {
    userId,
    type: "warning",
    title,
    message,
    link: "/status"
  });
}

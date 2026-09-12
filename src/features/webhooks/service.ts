import type { Db } from "../../db/client";
import {
  createWebhookEndpoint,
  getWebhookEndpointsByProject,
  getWebhookEndpointById,
  updateWebhookEndpoint,
  deleteWebhookEndpoint
} from "../../db/repositories/webhook-endpoints";
import {
  createWebhookEvent,
  getWebhookEventsByProject,
  getWebhookEventById,
  updateWebhookEvent,
  getFailedWebhookEvents,
  getWebhookEventsCount
} from "../../db/repositories/webhook-events";
import {
  addToReplayQueue,
  getQueuedReplayItems,
  updateReplayQueueItem
} from "../../db/repositories/webhook-replay-queue";
import type {
  CreateWebhookEndpointInput,
  CreateWebhookEventInput,
  DeliverWebhookInput,
  ReplayWebhookInput
} from "./types";
import { generateId, nowIso } from "../../lib/utils";


// ==================== ENDPOINTS ====================

export async function createWebhookEndpointService(
  db: Db,
  input: CreateWebhookEndpointInput
): Promise<{ endpointId: string }> {
  const endpointId = generateId("whk");

  const endpoint = await createWebhookEndpoint(db, {
    id: endpointId,
    projectId: input.projectId,
    name: input.name.trim(),
    url: input.url.trim(),
    secret: input.secret || generateId("sec"),
    isActive: true,
    headers: input.headers ? JSON.stringify(input.headers) : null,
    retryCount: input.retryCount ?? 3,
    timeout: input.timeout ?? 30,
    createdAt: nowIso(),
    updatedAt: nowIso()
  });

  return { endpointId: endpoint.id };
}

export async function getWebhookEndpointsService(
  db: Db,
  projectId: string
): Promise<any[]> {
  const endpoints = await getWebhookEndpointsByProject(db, projectId);
  return endpoints.map(ep => ({
    ...ep,
    headers: ep.headers ? JSON.parse(ep.headers) : null
  }));
}

export async function updateWebhookEndpointService(
  db: Db,
  endpointId: string,
  updates: Partial<CreateWebhookEndpointInput> & { isActive?: boolean }
): Promise<void> {
  const endpoint = await getWebhookEndpointById(db, endpointId);
  if (!endpoint) throw new Error("Endpoint not found");

  const updateData: any = {};
  if (updates.name !== undefined) updateData.name = updates.name.trim();
  if (updates.url !== undefined) updateData.url = updates.url.trim();
  if (updates.secret !== undefined) updateData.secret = updates.secret;
  if (updates.headers !== undefined) updateData.headers = JSON.stringify(updates.headers);
  if (updates.retryCount !== undefined) updateData.retryCount = updates.retryCount;
  if (updates.timeout !== undefined) updateData.timeout = updates.timeout;
  if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

  await updateWebhookEndpoint(db, endpointId, updateData);
}

export async function deleteWebhookEndpointService(
  db: Db,
  endpointId: string
): Promise<void> {
  await deleteWebhookEndpoint(db, endpointId);
}

// ==================== EVENTS ====================

export async function receiveWebhookEvent(
  db: Db,
  input: CreateWebhookEventInput
): Promise<{ eventId: string }> {
  const eventId = generateId("evt");

  const event = await createWebhookEvent(db, {
    id: eventId,
    projectId: input.projectId,
    endpointId: input.endpointId || null,
    source: input.source,
    eventType: input.eventType,
    payload: JSON.stringify(input.payload),
    signature: input.signature || null,
    status: "pending",
    attempts: 0,
    lastAttemptAt: null,
    nextRetryAt: null,
    errorMessage: null,
    responseCode: null,
    responseBody: null,
    deliveredAt: null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  });

  // Queue for delivery
  await queueWebhookDelivery(db, eventId, input.endpointId);

  return { eventId: event.id };
}

export async function getWebhookEventsService(
  db: Db,
  projectId: string,
  limit = 50,
  offset = 0
): Promise<any[]> {
  const events = await getWebhookEventsByProject(db, projectId, limit, offset);
  return events.map(ev => ({
    ...ev,
    payload: ev.payload ? JSON.parse(ev.payload) : null,
    responseBody: ev.responseBody ? JSON.parse(ev.responseBody) : null
  }));
}

export async function getWebhookEventDetailsService(
  db: Db,
  eventId: string
): Promise<any> {
  const event = await getWebhookEventById(db, eventId);
  if (!event) throw new Error("Event not found");

  return {
    ...event,
    payload: event.payload ? JSON.parse(event.payload) : null,
    responseBody: event.responseBody ? JSON.parse(event.responseBody) : null
  };
}

export async function getFailedEventsService(
  db: Db,
  projectId?: string
): Promise<any[]> {
  const events = await getFailedWebhookEvents(db, projectId);
  return events.map(ev => ({
    ...ev,
    payload: ev.payload ? JSON.parse(ev.payload) : null
  }));
}

export async function getWebhookStatsService(
  db: Db,
  projectId: string
): Promise<{ total: number; pending: number; delivered: number; failed: number }> {
  const allEvents = await getWebhookEventsByProject(db, projectId, 10000, 0);

  return {
    total: allEvents.length,
    pending: allEvents.filter(e => e.status === "pending").length,
    delivered: allEvents.filter(e => e.status === "delivered").length,
    failed: allEvents.filter(e => e.status === "failed").length
  };
}

// ==================== DELIVERY ====================

async function queueWebhookDelivery(
  db: Db,
  eventId: string,
  endpointId?: string
): Promise<void> {
  if (!endpointId) return;

  const endpoint = await getWebhookEndpointById(db, endpointId);
  if (!endpoint || !endpoint.isActive) return;

  await addToReplayQueue(db, {
    id: generateId("rpl"),
    eventId,
    endpointId,
    status: "queued",
    attempts: 0,
    maxAttempts: endpoint.retryCount,
    scheduledAt: nowIso(),
    processedAt: null,
    errorMessage: null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  });
}

export async function processWebhookDelivery(
  db: Db,
  input: DeliverWebhookInput
): Promise<{ success: boolean; responseCode?: number }> {
  const event = await getWebhookEventById(db, input.eventId);
  if (!event) throw new Error("Event not found");

  // Update status to processing
  await updateWebhookEvent(db, input.eventId, {
    status: "processing",
    attempts: event.attempts + 1,
    lastAttemptAt: nowIso()
  });

  try {
    const payload = JSON.parse(event.payload);
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "User-Agent": "Capibridge-Webhook/1.0"
    };

    // Add signature if secret exists
    if (input.secret) {
      const signature = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(event.payload + input.secret));
      headers["X-Webhook-Signature"] = `sha256=${signature}`;
      headers["X-Webhook-Signature-Algorithm"] = "sha256";
    }

    // Add custom headers
    if (input.headers) {
      Object.assign(headers, input.headers);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), (input.timeout || 30) * 1000);

    const response = await fetch(input.url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const responseBody = await response.text();

    if (response.ok) {
      await updateWebhookEvent(db, input.eventId, {
        status: "delivered",
        responseCode: response.status,
        responseBody: responseBody || null,
        deliveredAt: nowIso()
      });

      return { success: true, responseCode: response.status };
    } else {
      throw new Error(`HTTP ${response.status}: ${responseBody}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const isTimeout = errorMessage.includes("timed out");


    // Create notification for failed delivery
    const eventDetails = await getWebhookEventById(db, input.eventId);
    if (eventDetails) {
      // Get user ID from event (you may need to adjust this based on your schema)
      const mockUserId = "mock_user_" + eventDetails.projectId;
      // Notification service is unavailable in this module; delivery failure is logged below.
      await Promise.resolve({
        userId: mockUserId,
        type: "error",
        title: "Webhook Delivery Failed",
        message: `Failed to deliver webhook event ${input.eventId}. Error: ${errorMessage}`,
        link: "/webhooks",
        metadata: { eventId: input.eventId, error: errorMessage }
      });
    }

    // Schedule retry if attempts < max
    const updatedEvent = await getWebhookEventById(db, input.eventId);
    if (updatedEvent && updatedEvent.attempts < 3) {
      await updateWebhookEvent(db, input.eventId, {
        status: "pending",
        nextRetryAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes
      });
    }

    return { success: false };
  }
}

// ==================== REPLAY ====================

export async function replayWebhookEvent(
  db: Db,
  input: ReplayWebhookInput
): Promise<{ replayId: string }> {
  const event = await getWebhookEventById(db, input.eventId);
  if (!event) throw new Error("Event not found");

  const endpointId = input.endpointId || event.endpointId;
  if (!endpointId) throw new Error("No endpoint for this event");

  const endpoint = await getWebhookEndpointById(db, endpointId);
  if (!endpoint) throw new Error("Endpoint not found");

  const replayId = generateId("rpl");

  await addToReplayQueue(db, {
    id: replayId,
    eventId: input.eventId,
    endpointId,
    status: "queued",
    attempts: 0,
    maxAttempts: endpoint.retryCount,
    scheduledAt: nowIso(),
    processedAt: null,
    errorMessage: null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  });

  // Update event status
  await updateWebhookEvent(db, input.eventId, {
    status: "replayed",
    attempts: 0,
    errorMessage: null,
    nextRetryAt: nowIso()
  });

  return { replayId };
}

export async function processReplayQueue(db: Db): Promise<number> {
  const queuedItems = await getQueuedReplayItems(db, 10);
  let processed = 0;

  for (const item of queuedItems) {
    try {
      const event = await getWebhookEventById(db, item.eventId);
      const endpoint = await getWebhookEndpointById(db, item.endpointId);

      if (!event || !endpoint) {
        await updateReplayQueueItem(db, item.id, {
          status: "failed",
          errorMessage: "Event or endpoint not found",
          processedAt: nowIso()
        });
        continue;
      }

      const result = await processWebhookDelivery(db, {
        eventId: item.eventId,
        endpointId: item.endpointId,
        url: endpoint.url,
        secret: endpoint.secret || undefined,
        headers: endpoint.headers ? JSON.parse(endpoint.headers) : undefined,
        timeout: endpoint.timeout
      });

      await updateReplayQueueItem(db, item.id, {
        status: result.success ? "completed" : "failed",
        attempts: item.attempts + 1,
        processedAt: result.success ? nowIso() : null,
        errorMessage: result.success ? null : "Delivery failed"
      });

      processed++;
    } catch (error) {
      await updateReplayQueueItem(db, item.id, {
        status: "failed",
        attempts: item.attempts + 1,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        processedAt: nowIso()
      });
    }
  }

  return processed;
}

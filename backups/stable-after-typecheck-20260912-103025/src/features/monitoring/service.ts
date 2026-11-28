import { apiIncidents } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { Db } from "../../db/client";
import {
  createApiEndpoint,
  getApiEndpointsByProject,
  getApiEndpointById,
  updateApiEndpoint,
  deleteApiEndpoint,
  updateEndpointStatus
} from "../../db/repositories/api-endpoints";
import {
  createApiCheck,
  getApiChecksByEndpoint,
  getApiChecksSuccessRate,
  getApiChecksAvgResponseTime
} from "../../db/repositories/api-checks";
import {
  createApiIncident,
  getApiIncidentsByEndpoint
} from "../../db/repositories/api-incidents";
import type { CreateApiEndpointInput, CheckEndpointResult } from "./types";
import { generateId, nowIso } from "../../lib/utils";

// ==================== ENDPOINTS ====================

export async function createApiEndpointService(
  db: Db,
  input: CreateApiEndpointInput
): Promise<{ endpointId: string }> {
  const endpointId = generateId("api");

  await createApiEndpoint(db, {
    id: endpointId,
    projectId: input.projectId,
    name: input.name.trim(),
    url: input.url.trim(),
    method: input.method || "GET",
    checkInterval: input.checkInterval || 300,
    timeout: input.timeout || 30,
    expectedStatusCode: input.expectedStatusCode || 200,
    isActive: true,
    headers: input.headers ? JSON.stringify(input.headers) : null,
    lastCheckedAt: null,
    lastStatus: "unknown",
    createdAt: nowIso(),
    updatedAt: nowIso()
  });

  return { endpointId };
}

export async function getApiEndpointsService(
  db: Db,
  projectId: string
): Promise<any[]> {
  const endpoints = await getApiEndpointsByProject(db, projectId);

  const endpointsWithStats = await Promise.all(
    endpoints.map(async (ep) => {
      const successRate = await getApiChecksSuccessRate(db, ep.id);
      const avgResponseTime = await getApiChecksAvgResponseTime(db, ep.id);

      return {
        ...ep,
        headers: ep.headers ? JSON.parse(ep.headers) : null,
        uptime: successRate,
        avgResponseTime
      };
    })
  );

  return endpointsWithStats;
}

export async function getApiEndpointDetailsService(
  db: Db,
  endpointId: string
): Promise<any> {
  const endpoint = await getApiEndpointById(db, endpointId);
  if (!endpoint) throw new Error("Endpoint not found");

  const checks = await getApiChecksByEndpoint(db, endpointId, 100);
  const incidents = await getApiIncidentsByEndpoint(db, endpointId, 50);
  const successRate = await getApiChecksSuccessRate(db, endpointId);
  const avgResponseTime = await getApiChecksAvgResponseTime(db, endpointId);

  return {
    ...endpoint,
    headers: endpoint.headers ? JSON.parse(endpoint.headers) : null,
    uptime: successRate,
    avgResponseTime,
    recentChecks: checks,
    recentIncidents: incidents
  };
}

export async function deleteApiEndpointService(
  db: Db,
  endpointId: string
): Promise<void> {
  await deleteApiEndpoint(db, endpointId);
}

// ==================== CHECKING ====================

export async function checkEndpoint(
  db: Db,
  endpointId: string
): Promise<CheckEndpointResult> {
  const endpoint = await getApiEndpointById(db, endpointId);
  if (!endpoint) throw new Error("Endpoint not found");

  const startTime = Date.now();
  let result: CheckEndpointResult;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), endpoint.timeout * 1000);

    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      headers: endpoint.headers ? JSON.parse(endpoint.headers) : {},
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const responseTime = Date.now() - startTime;
    const success = response.status === endpoint.expectedStatusCode;

    result = {
      success,
      statusCode: response.status,
      responseTime,
      errorMessage: success ? undefined : `Expected ${endpoint.expectedStatusCode}, got ${response.status}`
    };

    // Update endpoint status
    await updateEndpointStatus(
      db,
      endpointId,
      success ? "up" : "down",
      nowIso()
    );

    // Create check record
    await createApiCheck(db, {
      id: generateId("chk"),
      endpointId,
      statusCode: response.status,
      responseTime,
      success,
      errorMessage: result.errorMessage || null,
      responseBody: null,
      checkedAt: nowIso(),
      createdAt: nowIso()
    });

    // Create incident if failed
    if (!success) {
      await createApiIncident(db, {
        id: generateId("inc"),
        endpointId,
        type: "downtime",
        severity: "high",
        status: "open",
        startedAt: nowIso(),
        resolvedAt: null,
        duration: null,
        affectedChecks: 1,
        description: `Endpoint returned ${response.status} instead of ${endpoint.expectedStatusCode}`,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });
    }

  } catch (error) {
    const responseTime = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    result = {
      success: false,
      responseTime,
      errorMessage
    };

    // Update endpoint status
    await updateEndpointStatus(db, endpointId, "down", nowIso());

    // Create check record
    await createApiCheck(db, {
      id: generateId("chk"),
      endpointId,
      statusCode: null,
      responseTime,
      success: false,
      errorMessage,
      responseBody: null,
      checkedAt: nowIso(),
      createdAt: nowIso()
    });

    // Create incident
    await createApiIncident(db, {
      id: generateId("inc"),
      endpointId,
      type: errorMessage.includes("timed out") ? "slow_response" : "downtime",
      severity: "critical",
      status: "open",
      startedAt: nowIso(),
      resolvedAt: null,
      duration: null,
      affectedChecks: 1,
      description: errorMessage,
      createdAt: nowIso(),
      updatedAt: nowIso()
    });
  }

  return result;
}

// ==================== STATS ====================

export async function getMonitoringStatsService(
  db: Db,
  projectId: string
): Promise<{
  totalEndpoints: number;
  upEndpoints: number;
  downEndpoints: number;
  avgUptime: number;
  totalIncidents: number;
}> {
  const endpoints = await getApiEndpointsByProject(db, projectId);

  const upEndpoints = endpoints.filter(ep => ep.lastStatus === "up").length;
  const downEndpoints = endpoints.filter(ep => ep.lastStatus === "down").length;

  const uptimeRates = await Promise.all(
    endpoints.map(ep => getApiChecksSuccessRate(db, ep.id))
  );
  const avgUptime = uptimeRates.length > 0
    ? Math.round(uptimeRates.reduce((a, b) => a + b, 0) / uptimeRates.length)
    : 100;

  // Count active incidents
  const allIncidents = await db.select()
    .from(apiIncidents)
    .where(eq(apiIncidents.status, "open"));

  const projectIncidents = allIncidents.filter((inc: any) =>
    endpoints.some(ep => ep.id === inc.endpointId)
  ).length;

  return {
    totalEndpoints: endpoints.length,
    upEndpoints,
    downEndpoints,
    avgUptime,
    totalIncidents: projectIncidents
  };
}

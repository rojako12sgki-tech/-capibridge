import type { Db } from "../../db/client";
import {
  createApiContract,
  getApiContractsByProject,
  getApiContractById,
  updateApiContract
} from "../../db/repositories/api-contracts";
import {
  createContractVersion,
  getContractVersions,
  getCurrentVersion,
  setCurrentVersion
} from "../../db/repositories/contract-versions";
import {
  createContractChange,
  getContractChanges
} from "../../db/repositories/contract-changes";
import type { CreateApiContractInput, ContractChange, OpenAPIEndpoint } from "./types";
import { generateId, nowIso } from "../../lib/utils";
import { sha256Hex } from "../../lib/crypto";

// ==================== MATHEMATICAL SIMILARITY & HEALING ====================

/**
 * Calculates Levenshtein Distance between two strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1].toLowerCase() === b[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,     // deletion
          dp[i][j - 1] + 1,     // insertion
          dp[i - 1][j - 1] + 1  // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Normalized similarity index [0..1]
 */
export function calculateSimilarityIndex(a: string, b: string): number {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  const dist = levenshteinDistance(a, b);
  return 1 - dist / maxLen;
}

// ==================== CONTRACTS ====================

export async function createApiContractService(
  db: Db,
  input: CreateApiContractInput
): Promise<{ contractId: string }> {
  const contractId = generateId("ctr");

  await createApiContract(db, {
    id: contractId,
    projectId: input.projectId,
    name: input.name.trim(),
    url: input.url.trim(),
    specType: input.specType || "openapi",
    currentVersion: null,
    lastCheckedAt: null,
    isActive: true,
    createdAt: nowIso(),
    updatedAt: nowIso()
  });

  return { contractId };
}

export async function getApiContractsService(
  db: Db,
  projectId: string
): Promise<any[]> {
  const contracts = await getApiContractsByProject(db, projectId);

  const contractsVersions = await Promise.all(
    contracts.map(async (contract) => {
      const versions = await getContractVersions(db, contract.id);
      const changes = await getContractChanges(db, contract.id, 10);

      return {
        ...contract,
        versionsCount: versions.length,
        recentChanges: changes.slice(0, 5)
      };
    })
  );

  return contractsVersions;
}

export async function getContractDetailsService(
  db: Db,
  contractId: string
): Promise<any> {
  const contract = await getApiContractById(db, contractId);
  if (!contract) throw new Error("Contract not found");

  const versions = await getContractVersions(db, contractId);
  const changes = await getContractChanges(db, contractId, 100);
  const currentVersion = await getCurrentVersion(db, contractId);

  return {
    ...contract,
    versions,
    changes,
    currentVersion: currentVersion ? {
      ...currentVersion,
      spec: currentVersion.spec ? JSON.parse(currentVersion.spec) : null
    } : null
  };
}

export async function deleteApiContractService(
  db: Db,
  contractId: string
): Promise<void> {
  await updateApiContract(db, contractId, { isActive: false });
}

// ==================== FETCH & COMPARE ====================

export async function fetchOpenAPISpec(url: string): Promise<any> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to fetch spec: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export function extractEndpointsFromOpenAPI(spec: any): (OpenAPIEndpoint & { properties?: string[] })[] {
  const endpoints: (OpenAPIEndpoint & { properties?: string[] })[] = [];

  if (!spec || !spec.paths) return endpoints;

  for (const [path, methods] of Object.entries(spec.paths)) {
    if (typeof methods !== "object" || methods === null) continue;

    for (const [method, operation] of Object.entries(methods)) {
      if (!["get", "post", "put", "delete", "patch"].includes(method.toLowerCase())) continue;

      const op = operation as any;
      const props: string[] = [];

      // Extract request body property schema names if present
      const schema = op?.requestBody?.content?.["application/json"]?.schema;
      if (schema && schema.properties) {
        props.push(...Object.keys(schema.properties));
      }

      endpoints.push({
        path,
        method: method.toUpperCase(),
        operationId: op.operationId,
        deprecated: op.deprecated || false,
        properties: props
      });
    }
  }

  return endpoints;
}

export async function detectContractChanges(
  db: Db,
  contractId: string,
  newSpec: any
): Promise<ContractChange[]> {
  const currentVersion = await getCurrentVersion(db, contractId);

  if (!currentVersion) {
    return [];
  }

  let oldSpec: any;
  try {
    oldSpec = JSON.parse(currentVersion.spec);
  } catch {
    return [];
  }

  const changes: ContractChange[] = [];

  const oldEndpoints = extractEndpointsFromOpenAPI(oldSpec);
  const newEndpoints = extractEndpointsFromOpenAPI(newSpec);

  const oldEndpointMap = new Map<string, (OpenAPIEndpoint & { properties?: string[] })>();
  const newEndpointMap = new Map<string, (OpenAPIEndpoint & { properties?: string[] })>();

  oldEndpoints.forEach(ep => oldEndpointMap.set(`${ep.method}:${ep.path}`, ep));
  newEndpoints.forEach(ep => newEndpointMap.set(`${ep.method}:${ep.path}`, ep));

  // Detect removed endpoints (CRITICAL BREAKING)
  for (const [key, endpoint] of oldEndpointMap) {
    if (!newEndpointMap.has(key)) {
      changes.push({
        changeType: "removal",
        severity: "critical",
        path: endpoint.path,
        method: endpoint.method,
        description: `Endpoint ${endpoint.method} ${endpoint.path} was removed`
      });
    }
  }

  // Detect new endpoints (ADDITION)
  for (const [key, endpoint] of newEndpointMap) {
    if (!oldEndpointMap.has(key)) {
      changes.push({
        changeType: "addition",
        severity: "low",
        path: endpoint.path,
        method: endpoint.method,
        description: `Endpoint ${endpoint.method} ${endpoint.path} was added`
      });
    }
  }

  // Detect deprecations and field-level drift
  for (const [key, endpoint] of newEndpointMap) {
    const oldEndpoint = oldEndpointMap.get(key);
    if (!oldEndpoint) continue;

    if (endpoint.deprecated && !oldEndpoint.deprecated) {
      changes.push({
        changeType: "deprecation",
        severity: "high",
        path: endpoint.path,
        method: endpoint.method,
        description: `Endpoint ${endpoint.method} ${endpoint.path} was deprecated`
      });
    }

    // Mathematical Schema Drift & Auto-Healing Analysis
    const oldProps = oldEndpoint.properties || [];
    const newProps = endpoint.properties || [];

    for (const oldProp of oldProps) {
      if (!newProps.includes(oldProp)) {
        // Missing property: attempt fuzzy match against new properties
        let bestMatch = "";
        let highestSim = 0;

        for (const newProp of newProps) {
          const sim = calculateSimilarityIndex(oldProp, newProp);
          if (sim > highestSim) {
            highestSim = sim;
            bestMatch = newProp;
          }
        }

        if (highestSim >= 0.75) {
          changes.push({
            changeType: "breaking",
            severity: "medium",
            path: endpoint.path,
            method: endpoint.method,
            description: `Field drift detected: '${oldProp}' likely renamed to '${bestMatch}' (${Math.round(highestSim * 100)}% match, auto-heal suggested)`
          });
        } else {
          changes.push({
            changeType: "removal",
            severity: "high",
            path: endpoint.path,
            method: endpoint.method,
            description: `Required property '${oldProp}' was removed from request body`
          });
        }
      }
    }
  }

  return changes;
}

export async function checkContractForChanges(
  db: Db,
  contractId: string
): Promise<{ hasChanges: boolean; changesCount: number }> {
  const contract = await getApiContractById(db, contractId);
  if (!contract) throw new Error("Contract not found");

  try {
    const newSpec = await fetchOpenAPISpec(contract.url);
    const newSpecJson = JSON.stringify(newSpec);
    const newChecksum = await sha256Hex(newSpecJson);

    const currentVersion = await getCurrentVersion(db, contractId);

    if (currentVersion && currentVersion.checksum === newChecksum) {
      return { hasChanges: false, changesCount: 0 };
    }

    const changes = await detectContractChanges(db, contractId, newSpec);

    const versionId = generateId("ver");
    await createContractVersion(db, {
      id: versionId,
      contractId,
      version: contract.currentVersion || "1.0.0",
      spec: newSpecJson,
      checksum: newChecksum,
      isCurrent: true,
      createdAt: nowIso()
    });

    await setCurrentVersion(db, contractId, versionId);

    await updateApiContract(db, contractId, {
      currentVersion: "1.0.0",
      lastCheckedAt: nowIso()
    });

    for (const change of changes) {
      await createContractChange(db, {
        id: generateId("chg"),
        contractId,
        fromVersion: currentVersion?.version || "0.0.0",
        toVersion: "1.0.0",
        changeType: change.changeType,
        severity: change.severity,
        path: change.path,
        method: change.method || "ANY",
        description: change.description,
        detectedAt: nowIso(),
        createdAt: nowIso()
      });
    }

    return { hasChanges: changes.length > 0, changesCount: changes.length };
  } catch (error) {
    throw new Error(`Failed to check contract: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
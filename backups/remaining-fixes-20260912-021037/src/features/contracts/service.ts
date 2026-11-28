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
  // TODO: Delete related versions and changes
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

export function extractEndpointsFromOpenAPI(spec: any): OpenAPIEndpoint[] {
  const endpoints: OpenAPIEndpoint[] = [];
  
  if (!spec.paths) return endpoints;
  
  for (const [path, methods] of Object.entries(spec.paths)) {
    if (typeof methods !== "object") continue;
    
    for (const [method, operation] of Object.entries(methods)) {
      if (!["get", "post", "put", "delete", "patch"].includes(method.toLowerCase())) continue;
      
      const op = operation as any;
      endpoints.push({
        path,
        method: method.toUpperCase(),
        operationId: op.operationId,
        deprecated: op.deprecated || false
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
    // First version - no changes to detect
    return [];
  }

  const oldSpec = JSON.parse(currentVersion.spec);
  const changes: ContractChange[] = [];

  // Extract endpoints from both specs
  const oldEndpoints = extractEndpointsFromOpenAPI(oldSpec);
  const newEndpoints = extractEndpointsFromOpenAPI(newSpec);

  // Create maps for comparison
  const oldEndpointMap = new Map<string, OpenAPIEndpoint>();
  const newEndpointMap = new Map<string, OpenAPIEndpoint>();

  oldEndpoints.forEach(ep => oldEndpointMap.set(`${ep.method}:${ep.path}`, ep));
  newEndpoints.forEach(ep => newEndpointMap.set(`${ep.method}:${ep.path}`, ep));

  // Detect removed endpoints (BREAKING)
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

  // Detect deprecations (BREAKING)
  for (const [key, endpoint] of newEndpointMap) {
    const oldEndpoint = oldEndpointMap.get(key);
    if (oldEndpoint && endpoint.deprecated && !oldEndpoint.deprecated) {
      changes.push({
        changeType: "deprecation",
        severity: "high",
        path: endpoint.path,
        method: endpoint.method,
        description: `Endpoint ${endpoint.method} ${endpoint.path} was deprecated`
      });
    }
  }

  // Detect schema changes (simplified - check for required fields)
  // In production, you'd use a proper OpenAPI diff library
  
  return changes;
}

export async function checkContractForChanges(
  db: Db,
  contractId: string
): Promise<{ hasChanges: boolean; changesCount: number }> {
  const contract = await getApiContractById(db, contractId);
  if (!contract) throw new Error("Contract not found");

  try {
    // Fetch new spec
    const newSpec = await fetchOpenAPISpec(contract.url);
    const newSpecJson = JSON.stringify(newSpec);
    const newChecksum = await sha256Hex(newSpecJson);

    // Check if spec changed
    const currentVersion = await getCurrentVersion(db, contractId);
    
    if (currentVersion && currentVersion.checksum === newChecksum) {
      // No changes
      return { hasChanges: false, changesCount: 0 };
    }

    // Detect changes
    const changes = await detectContractChanges(db, contractId, newSpec);

    // Create new version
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

    // Set as current
    await setCurrentVersion(db, contractId, versionId);

    // Update contract
    await updateApiContract(db, contractId, {
      currentVersion: "1.0.0", // In production, calculate from versions
      lastCheckedAt: nowIso()
    });

    // Save changes
    for (const change of changes) {
      await createContractChange(db, {
        id: generateId("chg"),
        contractId,
        fromVersion: currentVersion?.version || "0.0.0",
        toVersion: "1.0.0",
        changeType: change.changeType,
        severity: change.severity,
        path: change.path,
        method: change.method || null,
        description: change.description,
        detectedAt: nowIso(),
        createdAt: nowIso()
      });
    }

    return { hasChanges: true, changesCount: changes.length };
  } catch (error) {
    console.error(`Failed to check contract ${contractId}:`, error);
    return { hasChanges: false, changesCount: 0 };
  }
}

// ==================== STATS ====================

export async function getContractStatsService(
  db: Db,
  projectId: string
): Promise<{
  totalContracts: number;
  totalChanges: number;
  breakingChanges: number;
  activeContracts: number;
}> {
  const contracts = await getApiContractsByProject(db, projectId);
  
  let totalChanges = 0;
  let breakingChanges = 0;

  for (const contract of contracts) {
    const changes = await getContractChanges(db, contract.id, 1000);
    totalChanges += changes.length;
    breakingChanges += changes.filter(c => c.changeType === "breaking" || c.changeType === "removal" || c.changeType === "deprecation").length;
  }

  return {
    totalContracts: contracts.length,
    totalChanges,
    breakingChanges,
    activeContracts: contracts.filter(c => c.isActive).length
  };
}

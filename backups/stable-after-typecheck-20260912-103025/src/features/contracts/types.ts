export interface CreateApiContractInput {
  projectId: string;
  name: string;
  url: string;
  specType?: "openapi" | "swagger" | "graphql" | "custom";
}

export interface ContractChange {
  changeType: "breaking" | "non_breaking" | "addition" | "deprecation" | "removal";
  severity: "low" | "medium" | "high" | "critical";
  path: string;
  method?: string;
  description: string;
}

export interface OpenAPIEndpoint {
  path: string;
  method: string;
  operationId?: string;
  deprecated?: boolean;
}

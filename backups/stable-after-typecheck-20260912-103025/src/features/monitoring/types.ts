export interface CreateApiEndpointInput {
  projectId: string;
  name: string;
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  checkInterval?: number;
  timeout?: number;
  expectedStatusCode?: number;
  headers?: Record<string, string>;
}

export interface CheckEndpointResult {
  success: boolean;
  statusCode?: number;
  responseTime: number;
  errorMessage?: string;
}

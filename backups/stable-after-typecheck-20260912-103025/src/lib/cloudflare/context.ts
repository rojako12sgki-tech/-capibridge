import type { ExecutionContext } from "@cloudflare/workers-types";

export interface CloudflareContext {
  env: any;
  ctx: ExecutionContext;
  request: Request;
}

export function createCloudflareContext(options: {
  env: any;
  ctx: ExecutionContext;
  request: Request;
}): CloudflareContext {
  return {
    env: options.env,
    ctx: options.ctx,
    request: options.request
  };
}

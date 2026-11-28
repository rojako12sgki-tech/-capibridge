export const PERMISSIONS = {
  WORKSPACE_READ: "workspace:read",
  WORKSPACE_WRITE: "workspace:write",
  WORKSPACE_ADMIN: "workspace:admin",
  PROJECT_READ: "project:read",
  PROJECT_WRITE: "project:write",
  PROJECT_ADMIN: "project:admin"
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

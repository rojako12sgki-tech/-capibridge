import type { WorkspaceMember } from "../../types/database";
import { PERMISSIONS, type Permission } from "./permissions";

export function hasPermission(
  member: WorkspaceMember | null,
  permission: Permission
): boolean {
  if (!member) return false;

  const { role } = member;

  if (role === "owner") return true;

  if (role === "admin") {
    if (permission === PERMISSIONS.WORKSPACE_ADMIN) return false;
    return true;
  }

  if (role === "member") {
    if (
      permission === PERMISSIONS.WORKSPACE_READ ||
      permission === PERMISSIONS.PROJECT_READ
    ) {
      return true;
    }
  }

  return false;
}

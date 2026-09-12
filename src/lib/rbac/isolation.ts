export function requireWorkspaceAccess(
  member: unknown,
  resourceWorkspaceId: string,
  userWorkspaceId: string
): void {
  if (!member) {
    throw new Error("Unauthorized");
  }
  if (resourceWorkspaceId !== userWorkspaceId) {
    throw new Error("Forbidden");
  }
}

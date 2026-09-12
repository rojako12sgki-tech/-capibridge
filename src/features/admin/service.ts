export interface AdminStats {
  totalUsers: number;
  totalWorkspaces: number;
  totalProjects: number;
}

export async function getAdminStats(): Promise<AdminStats> {
  return {
    totalUsers: 0,
    totalWorkspaces: 0,
    totalProjects: 0
  };
}

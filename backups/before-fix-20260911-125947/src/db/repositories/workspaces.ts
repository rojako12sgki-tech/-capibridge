import { eq, and } from "drizzle-orm";
import type { Db } from "../client";
import { workspaces, workspaceMembers } from "../schema";
import type { Workspace, WorkspaceMember } from "../../types/database";

export async function getWorkspaceById(db: Db, id: string): Promise<Workspace | null> {
  const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1);
  return ws ?? null;
}

export async function getWorkspaceBySlug(db: Db, slug: string): Promise<Workspace | null> {
  const [ws] = await db.select().from(workspaces).where(eq(workspaces.slug, slug)).limit(1);
  return ws ?? null;
}

export async function createWorkspace(db: Db, data: Omit<Workspace, "id" | "createdAt" | "updatedAt">): Promise<Workspace> {
  const now = new Date().toISOString();
  const [ws] = await db.insert(workspaces).values({ ...data, createdAt: now, updatedAt: now }).returning();
  return ws;
}

export async function createWorkspaceMember(db: Db, data: Omit<WorkspaceMember, "id" | "createdAt" | "updatedAt">): Promise<WorkspaceMember> {
  const now = new Date().toISOString();
  const [member] = await db.insert(workspaceMembers).values({ ...data, createdAt: now, updatedAt: now }).returning();
  return member;
}

export async function getWorkspaceMember(db: Db, workspaceId: string, userId: string): Promise<WorkspaceMember | null> {
  const [member] = await db.select().from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)))
    .limit(1);
  return member ?? null;
}

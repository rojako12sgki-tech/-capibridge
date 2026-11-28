import { eq, and } from "drizzle-orm";
import type { Db } from "../client";
import { projects } from "../schema";
import type { Project } from "../../types/database";

export async function getProjectById(db: Db, id: string): Promise<Project | null> {
  const [proj] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return proj ?? null;
}

export async function getProjectBySlug(db: Db, workspaceId: string, slug: string): Promise<Project | null> {
  const [proj] = await db.select().from(projects)
    .where(and(eq(projects.workspaceId, workspaceId), eq(projects.slug, slug)))
    .limit(1);
  return proj ?? null;
}

export async function createProject(db: Db, data: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
  const now = new Date().toISOString();
  const [proj] = await db.insert(projects).values({ ...data, createdAt: now, updatedAt: now }).returning();
  return proj;
}

export async function updateProject(db: Db, id: string, data: Partial<Project>): Promise<Project | null> {
  const now = new Date().toISOString();
  const [proj] = await db.update(projects).set({ ...data, updatedAt: now }).where(eq(projects.id, id)).returning();
  return proj ?? null;
}

import { eq } from "drizzle-orm";
import type { Db } from "../client";
import { sessions } from "../schema";
import type { Session } from "../../types/database";

export async function getSessionById(db: Db, id: string): Promise<Session | null> {
  const [sess] = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  return sess ?? null;
}

export async function getSessionByTokenHash(db: Db, tokenHash: string): Promise<Session | null> {
  const [sess] = await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash)).limit(1);
  return sess ?? null;
}

export async function createSession(db: Db, data: Omit<Session, "id" | "createdAt">): Promise<Session> {
  const now = new Date().toISOString();
  const [sess] = await db.insert(sessions).values({ ...data, createdAt: now }).returning();
  return sess;
}

export async function deleteSession(db: Db, id: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, id));
}

export async function deleteUserSessions(db: Db, userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

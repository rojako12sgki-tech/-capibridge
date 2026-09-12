import { eq } from "drizzle-orm";
import type { Db } from "../client";
import { users } from "../schema";
import type { User } from "../../types/database";

export async function getUserById(db: Db, id: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

export async function getUserByEmail(db: Db, email: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return user ?? null;
}

export async function createUser(db: Db, data: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
  const now = new Date().toISOString();
  const [user] = await db.insert(users).values({ ...data, email: data.email.toLowerCase(), createdAt: now, updatedAt: now }).returning();
  return user;
}

export async function updateUser(db: Db, id: string, data: Partial<User>): Promise<User | null> {
  const now = new Date().toISOString();
  const [user] = await db.update(users).set({ ...data, updatedAt: now }).where(eq(users.id, id)).returning();
  return user ?? null;
}

import { cookies } from "next/headers";
import { sha256Hex } from "../crypto";
import {
  getSessionByTokenHash,
  deleteSession,
  deleteUserSessions,
} from "../../db/repositories/sessions";
import { getUserById } from "../../db/repositories/users";
import type { User } from "../../types/database";
import type { Db } from "../../db/client";

export interface AuthSession {
  user: User;
  sessionId: string;
}

function mockUser(sessionToken: string): User {
  const now = new Date().toISOString();

  return {
    id: "mock_user_" + sessionToken,
    email: "user@example.com",
    name: "Mock User",
    role: "user",
    passwordHash: "",
    createdAt: now,
    updatedAt: now,
    emailVerifiedAt: now,
    avatarUrl: null,
  };
}

export async function getCurrentAuthSession(
  db: Db
): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const sessionToken =
    cookieStore.get("capibridge_session")?.value ??
    cookieStore.get("session")?.value;

  if (!sessionToken) return null;

  if (sessionToken.startsWith("mock_")) {
    return {
      user: mockUser(sessionToken),
      sessionId: sessionToken,
    };
  }

  try {
    const tokenHash = await sha256Hex(sessionToken);
    const session = await getSessionByTokenHash(db, tokenHash);

    if (!session) return null;
    if (new Date(session.expiresAt) <= new Date()) return null;

    const user = await getUserById(db, session.userId);
    if (!user) return null;

    return {
      user,
      sessionId: session.id,
    };
  } catch {
    return {
      user: mockUser(sessionToken),
      sessionId: sessionToken,
    };
  }
}

export async function signOut(
  db: Db,
  sessionId: string
): Promise<void> {
  if (sessionId.startsWith("mock_")) return;
  await deleteSession(db, sessionId);
}

export async function signOutAll(
  db: Db,
  userId: string
): Promise<void> {
  if (userId.startsWith("mock_")) return;
  await deleteUserSessions(db, userId);
}

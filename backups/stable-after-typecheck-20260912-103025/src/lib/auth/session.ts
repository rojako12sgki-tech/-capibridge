import { setSessionCookie } from "../session";
import { generateSessionToken } from "./tokens";
import { sha256Hex } from "../crypto";
import { generateId, nowIso } from "../utils";

export interface CreatedSession {
  token: string;
  sessionId: string;
}

export async function createAuthSession(
  userId: string,
  userAgent: string | null,
  ipAddress: string | null
): Promise<CreatedSession> {
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const now = nowIso();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const sessionId = generateId("sess");

  // Placeholder: no DB yet, just set cookie
  await setSessionCookie(token);

  return { token, sessionId };
}

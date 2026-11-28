import type { Db } from "../../db/client";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";
import { isValidEmail, isValidPassword } from "../../lib/validation/auth";
import { hashPassword, verifyPassword } from "../../lib/auth/password";
import { sha256Hex } from "../../lib/crypto";
import { setSessionCookie, clearSessionCookie } from "../../lib/session";
import {
  createSession,
  deleteSession,
} from "../../db/repositories/sessions";
import { getUserByEmail } from "../../db/repositories/users";
import { generateId, nowIso } from "../../lib/utils";

interface SignupInput {
  email: string;
  password: string;
  name: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface ForgotPasswordInput {
  email: string;
  baseUrl: string;
}

interface ResetPasswordInput {
  token: string;
  password: string;
}

export async function signup(
  db: Db,
  input: SignupInput,
  baseUrl: string
): Promise<{ userId: string }> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");
  if (!isValidPassword(input.password)) throw new Error("Invalid password");
  if (!input.name.trim()) throw new Error("Invalid name");

  const email = input.email.toLowerCase();
  const existing = await getUserByEmail(db, email);

  if (existing) {
    throw new Error("Email already registered");
  }

  const userId = generateId("user");
  const passwordHash = await hashPassword(input.password);
  const now = nowIso();

  await db.insert(users).values({
    id: userId,
    email,
    passwordHash,
    name: input.name.trim(),
    role: "user",
    createdAt: now,
    updatedAt: now,
    emailVerifiedAt: null,
    avatarUrl: null,
  });

  const verificationUrl = `${baseUrl}/verify-email?token=${userId}`;
  console.log(`Verification URL: ${verificationUrl}`);

  return { userId };
}

export async function login(
  db: Db,
  input: LoginInput,
  userAgent: string | null,
  ipAddress: string | null
): Promise<{ userId: string; sessionId: string }> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");
  if (!isValidPassword(input.password)) throw new Error("Invalid password");

  const user = await getUserByEmail(db, input.email);

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new Error("Invalid credentials");
  }

  const token = generateId("token");
  const tokenHash = await sha256Hex(token);
  const now = nowIso();
  const sessionId = generateId("sess");
  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  await createSession(db, {
    id: sessionId,
    userId: user.id,
    tokenHash,
    userAgent,
    ipAddress,
    lastActiveAt: now,
    expiresAt,
  });

  await setSessionCookie(token);

  return {
    userId: user.id,
    sessionId,
  };
}

export async function logout(
  db: Db,
  sessionId: string
): Promise<void> {
  await deleteSession(db, sessionId);
  await clearSessionCookie();
}

export async function forgotPassword(
  db: Db,
  input: ForgotPasswordInput
): Promise<{ success: boolean }> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");

  const user = await getUserByEmail(db, input.email);

  if (!user) {
    return { success: true };
  }

  const resetToken = crypto.randomUUID();
  const resetUrl = `${input.baseUrl}/reset-password?token=${resetToken}`;
  console.log(`Password reset URL: ${resetUrl}`);

  return { success: true };
}

export async function resetPassword(
  db: Db,
  input: ResetPasswordInput
): Promise<{ success: boolean }> {
  if (!isValidPassword(input.password)) {
    throw new Error("Invalid password");
  }

  if (!input.token) {
    throw new Error("Invalid token");
  }

  return { success: true };
}

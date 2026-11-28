import { and, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "../../db/client";
import { passwordResetTokens, users } from "../../db/schema";
import { isValidEmail, isValidPassword } from "../../lib/validation/auth";
import { hashPassword, verifyPassword } from "../../lib/auth/password";
import { sha256Hex } from "../../lib/crypto";
import {
  createSession,
  deleteSession,
  deleteUserSessions
} from "../../db/repositories/sessions";
import { getUserByEmail } from "../../db/repositories/users";
import { sendPasswordResetEmail } from "../../lib/email/resend";
import { generateId, nowIso } from "../../lib/utils";
import type { Env } from "../../types/env";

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

interface AuthResult {
  userId: string;
  sessionId: string;
  sessionToken: string;
}

async function createUserSession(
  db: Db,
  userId: string,
  userAgent: string | null = null,
  ipAddress: string | null = null
): Promise<{ sessionId: string; sessionToken: string }> {
  const sessionToken = generateId("token");
  const tokenHash = await sha256Hex(sessionToken);
  const now = nowIso();
  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const session = await createSession(db, {
    id: generateId("sess"),
    userId,
    tokenHash,
    userAgent,
    ipAddress,
    lastActiveAt: now,
    expiresAt
  });

  return {
    sessionId: session.id,
    sessionToken
  };
}

export async function signup(
  db: Db,
  input: SignupInput,
  baseUrl: string
): Promise<AuthResult> {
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
    name:     role: "user",
    createdAt: now,
    updatedAt: now,
    emailVerifiedAt: null,
    avatarUrl: null
  });

  const verificationUrl = `${baseUrl}/verify-email?token=${userId}`;
  console.log(`Verification URL: ${verificationUrl}`);

  const session = await createUserSession(db, userId);

  return {
    userId,
    sessionId: session.sessionId,
    sessionToken: session.sessionToken
  };
}

export async function login(
  db: Db,
  input: LoginInput,
  userAgent: string | null,
  ipAddress: string | null
): Promise<AuthResult> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");
  if (!isValidPassword(input.password)) throw new Error("Invalid password");

  const email = input.email.toLowerCase();
  const user = await getUserByEmail(db, email);

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new Error("Invalid credentials");
  }

  const session = await createUserSession(db, user.id, userAgent, ipAddress);

  return {
    userId: user.id,
    sessionId: session.sessionId,
    sessionToken: session.sessionToken
  };
}

export async function logout(
  db: Db,
  sessionId: string
): Promise<void> {
  await deleteSession(db, sessionId);
}

export async function forgotPassword(
  db: Db,
  env: Env,
  input: ForgotPasswordInput
): Promise<{ success: boolean }> {
  if (!isValidEmail(input.email)) {
    return { success: true };
  }

  const user = await getUserByEmail(db, input.email.toLowerCase());

  if (!user) {
    return { success: true };
  }

  const rawToken = crypto.randomUUID();
  const tokenHash = await sha256Hex(rawToken);
  const now = nowIso();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  await db.delete(passwordResetTokens).where(
    eq(passwordResetTokens.userId, user.id)
  );

  await db.insert(passwordResetTokens).values({
    id: generateId("reset"),
    userId: user.id,
    tokenHash,
    expiresAt,
    usedAt: null,
    createdAt: now
  });

  const resetUrl = `${input.baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

  try {
    await sendPasswordResetEmail(env, {
      to: user.email,
      resetUrl
    });
  } catch (error) {
    await db.delete(passwordResetTokens).where(
      eq(passwordResetTokens.tokenHash, tokenHash)
    );

    throw error;
  }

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
    throw new Error("Invalid or expired reset link");
  }

  const tokenHash = await sha256Hex(input.token);
  const now = nowIso();

  const [record] = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, now)
      )
    )
    .limit(1);

  if (!record) {
    throw new Error("Invalid or expired reset link");
  }

  const passwordHash = await hashPassword(input.password);

  await db
    .update(users)
    .set({
      passwordHash,
      updatedAt: now
    })
    .where(eq(users.id, record.userId));

  await db
    .update(passwordResetTokens)
    .set({ usedAt: now })
    .where(eq(passwordResetTokens.id, record.id));

  await deleteUserSessions(db, record.userId);

  return { success: true };
}
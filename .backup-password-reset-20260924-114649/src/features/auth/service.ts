import type { Db } from "../../db/client";
import { users } from "../../db/schema";
import { isValidEmail, isValidPassword } from "../../lib/validation/auth";
import { hashPassword, verifyPassword } from "../../lib/auth/password";
import { sha256Hex } from "../../lib/crypto";
import { createSession, deleteSession } from "../../db/repositories/sessions";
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
    expiresAt,
  });

  return {
    sessionId: session.id,
    sessionToken,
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
    name: input.name.trim(),
    role: "user",
    createdAt: now,
    updatedAt: now,
    emailVerifiedAt: null,
    avatarUrl: null,
  });

  const verificationUrl = `${baseUrl}/verify-email?token=${userId}`;
  console.log(`Verification URL: ${verificationUrl}`);

  const session = await createUserSession(db, userId);

  return {
    userId,
    sessionId: session.sessionId,
    sessionToken: session.sessionToken,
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
    sessionToken: session.sessionToken,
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
  input: ForgotPasswordInput
): Promise<{ success: boolean }> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");

  const user = await getUserByEmail(db, input.email.toLowerCase());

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
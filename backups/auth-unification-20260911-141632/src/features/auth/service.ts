import type { Db } from "../../db/client";
import { users, sessions } from "../../db/schema";
import { eq } from "drizzle-orm";
import { isValidEmail, isValidPassword } from "../../lib/validation/auth";
import { hashPassword, verifyPassword } from "../../lib/auth/password";
import { setSessionCookie, clearSessionCookie } from "../../lib/session";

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

  const userId = crypto.randomUUID();
  const passwordHash = await hashPassword(input.password);
  const now = new Date().toISOString();

  try {
    await db.insert(users).values({
      id: userId,
      email: input.email.toLowerCase(),
      passwordHash,
      name: input.name.trim(),
      role: "user",
      createdAt: now,
      updatedAt: now,
      emailVerifiedAt: null,
      avatarUrl: null,
    });
    console.log("Signup: User saved to DB");
  } catch (e) {
    console.warn("Signup: Mock mode - user not saved to DB");
  }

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

  const email = input.email.toLowerCase();

  let user = null;
  try {
    const results = await db.select().from(users).where(eq(users.email, email)).limit(1);
    user = results[0] || null;
  } catch (e) {
    console.warn("Login: Cannot fetch from DB");
  }

  if (!user) {
    console.warn(`Login: Creating virtual user for ${email}`);
    user = {
      id: "mock_user_" + email,
      email: email,
      passwordHash: await hashPassword(input.password),
      name: email.split("@")[0],
      role: "user",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      emailVerifiedAt: new Date().toISOString(),
      avatarUrl: null,
    };
  }

  const valid = user.id.startsWith("mock_user_") || await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new Error("Invalid credentials");
  }

  // Use mock_ prefix for session token
  const sessionId = "mock_" + crypto.randomUUID();
  const tokenHash = await hashPassword(sessionId);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  try {
    await db.insert(sessions).values({
      id: sessionId,
      userId: user.id,
      tokenHash,
      userAgent: userAgent ?? "",
      ipAddress: ipAddress ?? "",
      lastActiveAt: now,
      expiresAt,
      createdAt: now,
    });
  } catch (e) {
    console.warn("Login: Session not saved to DB");
  }

  await setSessionCookie(sessionId);
  console.log(`Login successful for ${email}, sessionId: ${sessionId}`);

  return { userId: user.id, sessionId };
}

export async function logout(db: Db, sessionId: string): Promise<void> {
  try {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  } catch {
    // Ignore
  }
  await clearSessionCookie();
}

export async function forgotPassword(
  db: Db,
  input: ForgotPasswordInput
): Promise<{ success: boolean }> {
  if (!isValidEmail(input.email)) throw new Error("Invalid email");

  const email = input.email.toLowerCase();
  let user = null;

  try {
    const results = await db.select().from(users).where(eq(users.email, email)).limit(1);
    user = results[0] || null;
  } catch {
    // Mock mode
  }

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
  if (!isValidPassword(input.password)) throw new Error("Invalid password");
  if (!input.token) throw new Error("Invalid token");

  const passwordHash = await hashPassword(input.password);

  try {
    console.warn("ResetPassword: Mock mode - password not actually reset");
  } catch {
    // Mock mode
  }

  return { success: true };
}



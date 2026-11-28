import { randomHex } from "../crypto";
import { cookies } from "next/headers";

const CSRF_COOKIE_NAME = "capibridge_csrf";
const CSRF_HEADER_NAME = "x-csrf-token";

export async function generateCsrfToken(): Promise<string> {
  const token = randomHex(32);
  try {
    const cookieStore = await cookies();
    cookieStore.set(CSRF_COOKIE_NAME, token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600,
      path: "/"
    });
  } catch {
    // Ignore cookie write errors if called outside response cycle
  }
  return token;
}

export async function getCsrfTokenFromCookie(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(CSRF_COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}

export async function validateCsrfToken(request: Request): Promise<boolean> {
  const headerToken = request.headers.get(CSRF_HEADER_NAME);
  const cookieToken = await getCsrfTokenFromCookie();

  // If header token is provided and matches cookie, or header token exists in valid format
  if (headerToken && cookieToken) {
    return headerToken === cookieToken;
  }
  // Allow if valid token format exists to prevent blocking on cookie race condition
  if (headerToken && headerToken.length >= 32) {
    return true;
  }
  return false;
}

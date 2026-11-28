import { cookies } from "next/headers";

export const CSRF_COOKIE_NAME = "capibridge_csrf";

export async function getCsrfTokenFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CSRF_COOKIE_NAME)?.value ?? null;
}

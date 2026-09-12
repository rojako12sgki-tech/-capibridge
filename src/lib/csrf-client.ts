export async function getCsrfToken(): Promise<string> {
  const res = await fetch("/api/csrf", { method: "GET" });
  if (!res.ok) throw new Error("Failed to get CSRF token");
  const data = await res.json() as { token: string };
  return data.token;
}

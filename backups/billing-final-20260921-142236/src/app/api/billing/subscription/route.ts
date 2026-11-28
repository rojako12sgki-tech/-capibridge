import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  try {
    return applySecurityHeaders(
      json({
        subscription: null,
        message: "No active subscription"
      })
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load subscription";

    return applySecurityHeaders(json({ error: message }, 500));
  }
}

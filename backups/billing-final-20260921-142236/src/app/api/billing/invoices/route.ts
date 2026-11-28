import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  try {
    return applySecurityHeaders(
      json({
        invoices: []
      })
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load invoices";

    return applySecurityHeaders(json({ error: message }, 500));
  }
}

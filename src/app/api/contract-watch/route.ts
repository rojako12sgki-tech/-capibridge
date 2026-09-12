import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      const mockChanges = [
        {
          id: "chg_1",
          apiName: "Stripe API",
          changeType: "Field Added",
          severity: "non-breaking",
          detectedAt: new Date().toISOString(),
          description: "New field 'metadata' added to payment events"
        }
      ];
      return applySecurityHeaders(json({ changes: mockChanges }));
    }
    return applySecurityHeaders(json({ changes: [] }));
  } catch (err: any) {
    return applySecurityHeaders(json({ changes: [] }));
  }
}

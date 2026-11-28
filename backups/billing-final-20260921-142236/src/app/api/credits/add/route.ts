import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(_request: NextRequest) {
  return applySecurityHeaders(
    json(
      {
        error: "Direct credit adjustments are disabled",
        message: "Credits can only be added by trusted server-side workflows."
      },
      403
    )
  );
}

type ContactBody = { name: string; email: string; company?: string; message: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ContactBody;
    const { name, email, company, message } = body;

    // In production, send email or save to database
    console.log("Contact form:", { name, email, company, message });

    return applySecurityHeaders(json({ success: true }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: "Failed to send message" }, 500));
  }
}

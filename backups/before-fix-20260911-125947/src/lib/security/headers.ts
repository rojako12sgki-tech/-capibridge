import { NextResponse } from "next/server";

export function applySecurityHeaders(response: NextResponse) {
  const headers = response.headers;
  
  // Security headers
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-XSS-Protection", "1; mode=block");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  
  // CORS headers (adjust as needed)
  headers.set("Access-Control-Allow-Origin", process.env.NEXTAUTH_URL || "*");
  headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  return response;
}

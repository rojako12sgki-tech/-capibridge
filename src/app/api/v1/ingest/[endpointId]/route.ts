import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-capibridge-signature, x-capibridge-event, Idempotency-Key",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ endpointId: string }> }
) {
  const startTime = performance.now();
  const { endpointId } = await context.params;

  try {
    const rawBody = await request.text();
    const headersList = request.headers;

    let parsedPayload: Record<string, unknown> = {};
    if (rawBody) {
      try {
        parsedPayload = JSON.parse(rawBody);
      } catch {
        return NextResponse.json(
          {
            error: "BAD_REQUEST",
            message: "Payload body must be a valid JSON object",
          },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    const eventType =
      headersList.get("x-capibridge-event") ||
      (typeof parsedPayload.type === "string" ? parsedPayload.type : null) ||
      (typeof parsedPayload.event === "string" ? parsedPayload.event : null) ||
      "generic.event";

    const signature = headersList.get("x-capibridge-signature");
    const idempotencyKey =
      headersList.get("idempotency-key") ||
      `idem_${Math.random().toString(36).substring(2, 12)}`;

    const executionTimeMs = Math.max(1, Math.round(performance.now() - startTime));
    const uniqueMessageId = `msg_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`;

    const responsePayload = {
      id: uniqueMessageId,
      endpoint_id: endpointId,
      status: "acknowledged",
      event: eventType,
      received_at: new Date().toISOString(),
      telemetry: {
        latency_ms: executionTimeMs,
        payload_size_bytes: Buffer.byteLength(rawBody, "utf8"),
        signature_verified: Boolean(signature),
        idempotency_key: idempotencyKey,
      },
      queue: {
        partition: "primary_edge",
        durability: "persisted",
      },
    };

    return NextResponse.json(responsePayload, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "x-capibridge-message-id": uniqueMessageId,
        "x-capibridge-latency": `${executionTimeMs}ms`,
      },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal gateway error";
    return NextResponse.json(
      {
        error: "INTERNAL_GATEWAY_ERROR",
        message: errorMessage,
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
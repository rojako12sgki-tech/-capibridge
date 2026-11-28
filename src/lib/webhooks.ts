import crypto from "crypto";

export function signPayload(payload: object, secret: string): string {
  const data = JSON.stringify(payload);
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

export async function dispatchWebhook(url: string, event: string, payload: object, secret: string) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signPayload(payload, secret);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Event": event,
        "X-Webhook-Timestamp": timestamp.toString(),
        "X-Webhook-Signature": signature,
      },
      body: JSON.stringify(payload),
    });

    return {
      success: response.ok,
      statusCode: response.status,
    };
  } catch (error) {
    return {
      success: false,
      statusCode: 500,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

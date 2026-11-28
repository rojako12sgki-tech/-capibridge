import crypto from "crypto";

export function generateApiKey(prefix = "sk_live") {
  const secretBytes = crypto.randomBytes(24).toString("hex");
  const rawKey = `${prefix}_${secretBytes}`;
  const keyHash = hashApiKey(rawKey);
  const displayPrefix = `${prefix}_${secretBytes.slice(0, 4)}...${secretBytes.slice(-4)}`;

  return { rawKey, keyHash, displayPrefix };
}

export function hashApiKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

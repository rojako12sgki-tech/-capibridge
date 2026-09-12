import { sha256Hex, randomHex } from "../crypto";

const SALT_LENGTH = 16;
const HASH_ITERATIONS = 100_000;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomHex(SALT_LENGTH);
  const base = `${salt}:${password}`;

  let hash = base;
  for (let i = 0; i < HASH_ITERATIONS; i++) {
    hash = await sha256Hex(hash);
  }

  return `${salt}:${hash}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;

  const base = `${salt}:${password}`;
  let computed = base;
  for (let i = 0; i < HASH_ITERATIONS; i++) {
    computed = await sha256Hex(computed);
  }

  return computed === hash;
}

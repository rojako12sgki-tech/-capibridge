import { randomHex } from "../crypto";

export function generateSessionToken(): string {
  return randomHex(32);
}

export function generateVerificationToken(): string {
  return randomHex(24);
}

export function generateResetToken(): string {
  return randomHex(24);
}

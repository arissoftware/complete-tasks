import { createHash, randomBytes } from "node:crypto";

const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1_000;

export function createSession(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getSessionExpiry(now = Date.now()): Date {
  return new Date(now + SESSION_LIFETIME_MS);
}

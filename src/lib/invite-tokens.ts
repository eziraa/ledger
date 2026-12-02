import "server-only";

import { randomBytes, createHash } from "node:crypto";

/**
 * Invite/reset tokens: a high-entropy random value is returned to the caller
 * exactly once; only its SHA-256 hash is ever persisted, so a database leak
 * never exposes a usable token (the same reasoning as a password reset
 * token in any auth system). SHA-256 (not bcrypt) is correct here — the
 * token itself already has 256 bits of entropy, so it doesn't need a slow
 * hash to resist guessing, and we need fast exact-match lookup by hash.
 */
export function generateInviteToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString("hex");
  return { raw, hash: hashInviteToken(raw) };
}

export function hashInviteToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export const INVITE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

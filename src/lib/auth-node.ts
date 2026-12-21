import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";

/**
 * Constant-time string comparison using SHA-256 digests + crypto.timingSafeEqual
 * so neither content nor length is leaked via timing side channels.
 */
export function safeCompareStrings(input: string, expected: string): boolean {
  const inputHash = crypto.createHash("sha256").update(input, "utf8").digest();
  const expectedHash = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export function verifyAdminPassword(password: string): { ok: boolean; error?: string } {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length === 0) {
    return { ok: false, error: "ADMIN_PASSWORD n'est pas configuré sur le serveur." };
  }
  const ok = safeCompareStrings(password, expected);
  return { ok };
}

export async function isAuthenticatedRequest(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

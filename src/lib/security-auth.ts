import crypto from "node:crypto";

/**
 * Generates a cryptographically secure 6-digit OTP code for Admin two-step verification.
 */
export function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

/**
 * Generates a 256-bit random token for email verification links.
 */
export function generateEmailVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Hashes an OTP with SHA-256 so plaintext codes are never persisted in PostgreSQL.
 */
export function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(code.trim()).digest("hex");
}

/**
 * Constant-time comparison between a candidate OTP and its stored SHA-256 hash.
 */
export function verifyOtpHash(candidate: string, expectedHash: string): boolean {
  const candidateHash = hashOtp(candidate);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Checks whether a session token's version matches the user's current DB sessionVersion.
 * Incrementing `User.sessionVersion` logs the user out from every device immediately.
 */
export function isSessionVersionValid(
  tokenVersion: number | undefined,
  dbVersion: number
): boolean {
  return (tokenVersion ?? 1) === dbVersion;
}

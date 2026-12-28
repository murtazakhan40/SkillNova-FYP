import crypto from "node:crypto";

const BACKUP_MAGIC = Buffer.from("SNBK1", "ascii"); // 5 bytes
const IV_LENGTH = 12; // 96-bit IV recommended for AES-256-GCM
const AUTH_TAG_LENGTH = 16; // 128-bit authentication tag

/**
 * Parses a 256-bit encryption key from the environment.
 * Accepts a 64-character hex string (exact 32 bytes) or a strong passphrase (>= 32 chars)
 * derived via SHA-256. Refuses missing or weak keys.
 */
export function parseBackupEncryptionKey(rawKey?: string): Buffer {
  const value = (rawKey ?? "").trim();
  if (!value) {
    throw new Error(
      "BACKUP_ENCRYPTION_KEY is missing. Set a 64-char hex key in your environment (.env) before running backups."
    );
  }
  if (/^[0-9a-fA-F]{64}$/.test(value)) {
    return Buffer.from(value, "hex");
  }
  if (value.length < 32) {
    throw new Error(
      "BACKUP_ENCRYPTION_KEY is too short. Use at least 32 characters (recommended: 64 hex chars from crypto.randomBytes(32).toString('hex'))."
    );
  }
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

/**
 * Encrypts a UTF-8 backup payload with AES-256-GCM.
 * Binary format: MAGIC (5B) | IV (12B) | AUTH_TAG (16B) | CIPHERTEXT
 */
export function encryptBackupPayload(plaintext: string, key: Buffer): Buffer {
  if (key.length !== 32) {
    throw new Error("Encryption key must be exactly 32 bytes (256 bits).");
  }
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([BACKUP_MAGIC, iv, authTag, ciphertext]);
}

/**
 * Decrypts and authenticates an encrypted backup blob created by encryptBackupPayload.
 * Throws if the header is invalid, the key is wrong, or even 1 byte was modified.
 */
export function decryptBackupPayload(blob: Buffer, key: Buffer): string {
  if (key.length !== 32) {
    throw new Error("Decryption key must be exactly 32 bytes (256 bits).");
  }
  const minLength = BACKUP_MAGIC.length + IV_LENGTH + AUTH_TAG_LENGTH;
  if (blob.length < minLength) {
    throw new Error("Invalid backup file: file is truncated or corrupted.");
  }

  const magic = blob.subarray(0, BACKUP_MAGIC.length);
  if (!magic.equals(BACKUP_MAGIC)) {
    throw new Error("Invalid backup file: unrecognized format header.");
  }

  const ivStart = BACKUP_MAGIC.length;
  const tagStart = ivStart + IV_LENGTH;
  const dataStart = tagStart + AUTH_TAG_LENGTH;

  const iv = blob.subarray(ivStart, tagStart);
  const authTag = blob.subarray(tagStart, dataStart);
  const ciphertext = blob.subarray(dataStart);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString("utf8");
}

/**
 * Generates a safe, sortable UTC backup filename with no user-controlled input.
 */
export function buildBackupFilename(date: Date = new Date()): string {
  const stamp = date.toISOString().replace(/[:.]/g, "-");
  return `skillnova-backup-${stamp}.snbk`;
}

/**
 * Computes a SHA-256 hex checksum for verifying decrypted JSON integrity.
 */
export function computeSha256(content: string): string {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex");
}

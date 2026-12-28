import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildBackupFilename,
  computeSha256,
  decryptBackupPayload,
  encryptBackupPayload,
  parseBackupEncryptionKey,
} from "../../src/lib/db-backup-crypto";

describe("encrypted database backup helpers", () => {
  it("encrypts and decrypts payloads accurately with a 64-hex key", () => {
    const hexKey = crypto.randomBytes(32).toString("hex");
    const key = parseBackupEncryptionKey(hexKey);
    const sample = JSON.stringify({ table: "User", rows: [{ id: "u1" }] });

    const encrypted = encryptBackupPayload(sample, key);
    expect(encrypted.toString("utf8")).not.toContain("User");

    const decrypted = decryptBackupPayload(encrypted, key);
    expect(decrypted).toBe(sample);
    expect(computeSha256(decrypted)).toBe(computeSha256(sample));
  });

  it("rejects decryption with the wrong key", () => {
    const keyA = parseBackupEncryptionKey(crypto.randomBytes(32).toString("hex"));
    const keyB = parseBackupEncryptionKey(crypto.randomBytes(32).toString("hex"));
    const encrypted = encryptBackupPayload("sensitive-data", keyA);

    expect(() => decryptBackupPayload(encrypted, keyB)).toThrow();
  });

  it("rejects tampered encrypted backup files", () => {
    const key = parseBackupEncryptionKey(crypto.randomBytes(32).toString("hex"));
    const encrypted = Buffer.from(encryptBackupPayload("secret-payload", key));
    encrypted[encrypted.length - 1] ^= 0xff; // Flip one bit

    expect(() => decryptBackupPayload(encrypted, key)).toThrow();
  });

  it("refuses missing or weak encryption keys", () => {
    expect(() => parseBackupEncryptionKey(undefined)).toThrow(/missing/i);
    expect(() => parseBackupEncryptionKey("short")).toThrow(/too short/i);
  });

  it("builds safe timestamped backup filenames", () => {
    const name = buildBackupFilename(new Date("2026-12-29T02:05:00.123Z"));
    expect(name).toBe("skillnova-backup-2026-12-29T02-05-00-123Z.snbk");
    expect(name).not.toContain("..");
    expect(name).not.toContain("/");
  });
});

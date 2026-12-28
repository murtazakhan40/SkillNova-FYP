import fs from "node:fs";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import {
  computeSha256,
  decryptBackupPayload,
  parseBackupEncryptionKey,
} from "../src/lib/db-backup-crypto";

interface BackupPayload {
  formatVersion: number;
  createdAt: string;
  tableCount: number;
  totalRows: number;
  dataSha256: string;
  counts: Record<string, number>;
  data: Record<string, unknown[]>;
}

function loadEnvIfPresent() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function resolveBackupFile(argFile?: string): string {
  const backupDir = path.resolve(process.cwd(), "private_backups");
  if (argFile) {
    const resolved = path.resolve(process.cwd(), argFile);
    if (!resolved.startsWith(backupDir + path.sep) && !resolved.endsWith(".snbk")) {
      throw new Error("Backup file must be a .snbk file inside private_backups/.");
    }
    return resolved;
  }
  if (!fs.existsSync(backupDir)) {
    throw new Error("No private_backups/ directory found.");
  }
  const files = fs
    .readdirSync(backupDir)
    .filter((f) => f.startsWith("skillnova-backup-") && f.endsWith(".snbk"))
    .sort()
    .reverse();
  if (files.length === 0) {
    throw new Error("No encrypted backup files (.snbk) found in private_backups/.");
  }
  return path.join(backupDir, files[0]);
}

async function main() {
  loadEnvIfPresent();

  const args = process.argv.slice(2);
  const fileArg = args.find((a) => a.startsWith("--file="))?.slice("--file=".length);
  const verifyOnly = args.includes("--verify-only");
  const testRestore = args.includes("--test-restore");

  const encryptionKey = parseBackupEncryptionKey(process.env.BACKUP_ENCRYPTION_KEY);
  const backupPath = resolveBackupFile(fileArg);

  const encryptedBlob = fs.readFileSync(backupPath);
  const decryptedJson = decryptBackupPayload(encryptedBlob, encryptionKey);
  const parsed = JSON.parse(decryptedJson) as BackupPayload;

  // Verify SHA-256 data integrity hash
  const actualHash = computeSha256(JSON.stringify(parsed.data));
  if (actualHash !== parsed.dataSha256) {
    throw new Error("Backup integrity check FAILED: SHA-256 mismatch!");
  }

  const tableNames = Object.keys(parsed.data).sort();
  let countedRows = 0;
  for (const table of tableNames) {
    if (!/^[a-zA-Z0-9_]+$/.test(table)) {
      throw new Error(`Unsafe table name in backup: ${table}`);
    }
    const rows = parsed.data[table];
    if (!Array.isArray(rows) || rows.length !== parsed.counts[table]) {
      throw new Error(`Row count mismatch in manifest for table: ${table}`);
    }
    countedRows += rows.length;
  }

  if (countedRows !== parsed.totalRows || tableNames.length !== parsed.tableCount) {
    throw new Error("Backup manifest totals do not match decrypted payload.");
  }

  console.log("=================================================================");
  console.log("      SkillNova Encrypted Backup Decryption & Verification       ");
  console.log("=================================================================");
  console.log(` Backup file : ${path.relative(process.cwd(), backupPath)}`);
  console.log(` Created at  : ${parsed.createdAt}`);
  console.log(` Tables      : ${parsed.tableCount}`);
  console.log(` Total rows  : ${parsed.totalRows}`);
  console.log(` Integrity   : VERIFIED (AES-256-GCM + SHA-256 match)`);

  if (verifyOnly && !testRestore) {
    console.log(" Mode        : verify-only (no database changes made)");
    console.log("=================================================================");
    return;
  }

  if (!testRestore) {
    console.log(" Mode        : dry-run (pass --verify-only or --test-restore)");
    console.log(" Note        : Live database restore is guarded to prevent accidental overwrite.");
    console.log("=================================================================");
    return;
  }

  // Safe real PostgreSQL restore test inside an isolated temporary schema
  const tempSchema = `sn_restore_test_${Date.now()}`;
  const db = new PrismaClient();
  let restoredTotal = 0;
  const mismatchedTables: string[] = [];

  try {
    await db.$executeRaw(
      Prisma.sql`CREATE SCHEMA ${Prisma.raw(`"${tempSchema}"`)}`
    );

    for (const table of tableNames) {
      const rows = parsed.data[table];
      // Clone exact table structure (no foreign key locks) into the temp schema
      await db.$executeRaw(
        Prisma.sql`CREATE TABLE ${Prisma.raw(
          `"${tempSchema}"."${table}"`
        )} (LIKE "public".${Prisma.raw(`"${table}"`)} INCLUDING DEFAULTS)`
      );

      if (rows.length > 0) {
        const jsonStr = JSON.stringify(rows);
        await db.$executeRaw(
          Prisma.sql`INSERT INTO ${Prisma.raw(
            `"${tempSchema}"."${table}"`
          )} SELECT * FROM jsonb_populate_recordset(NULL::${Prisma.raw(
            `"${tempSchema}"."${table}"`
          )}, ${jsonStr}::jsonb)`
        );
      }

      const countRows = await db.$queryRaw<{ cnt: bigint }[]>(
        Prisma.sql`SELECT COUNT(*)::bigint AS cnt FROM ${Prisma.raw(
          `"${tempSchema}"."${table}"`
        )}`
      );
      const restoredCount = Number(countRows[0]?.cnt ?? 0);
      restoredTotal += restoredCount;
      if (restoredCount !== rows.length) {
        mismatchedTables.push(`${table} (expected ${rows.length}, got ${restoredCount})`);
      }
    }

    if (mismatchedTables.length > 0) {
      throw new Error(`Restore count mismatch: ${mismatchedTables.join(", ")}`);
    }

    console.log(` Mode        : REAL PostgreSQL restore test (isolated temp schema)`);
    console.log(` Temp schema : ${tempSchema} (cleaned up immediately after test)`);
    console.log(` Restored    : ${tableNames.length} tables, ${restoredTotal} rows (100% match)`);
    console.log(` Live DB     : UNTOUCHED (zero rows altered in public schema)`);
    console.log("=================================================================");
  } finally {
    // Always remove temporary test schema so the database stays spotless
    await db
      .$executeRaw(
        Prisma.sql`DROP SCHEMA IF EXISTS ${Prisma.raw(`"${tempSchema}"`)} CASCADE`
      )
      .catch(() => undefined);
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error("[RESTORE FAILED]", err instanceof Error ? err.message : String(err));
  process.exit(1);
});

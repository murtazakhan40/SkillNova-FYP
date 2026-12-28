import fs from "node:fs";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import {
  buildBackupFilename,
  computeSha256,
  encryptBackupPayload,
  parseBackupEncryptionKey,
} from "../src/lib/db-backup-crypto";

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

function toSafeJson(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    typeof v === "bigint" ? v.toString() : v
  );
}

async function main() {
  loadEnvIfPresent();

  const encryptionKey = parseBackupEncryptionKey(process.env.BACKUP_ENCRYPTION_KEY);
  const retentionCount = Math.max(
    1,
    parseInt(process.env.BACKUP_RETENTION_COUNT || "14", 10) || 14
  );

  const backupDir = path.join(process.cwd(), "private_backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const db = new PrismaClient();
  try {
    const tables = await db.$queryRaw<{ tablename: string }[]>(Prisma.sql`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename <> '_prisma_migrations'
      ORDER BY tablename ASC
    `);

    const data: Record<string, unknown[]> = {};
    const counts: Record<string, number> = {};
    let totalRows = 0;

    for (const { tablename } of tables) {
      if (!/^[a-zA-Z0-9_]+$/.test(tablename)) {
        throw new Error(`Unsafe table name skipped: ${tablename}`);
      }
      const rows = await db.$queryRaw<{ row_data: unknown }[]>(
        Prisma.sql`SELECT to_jsonb(t) AS row_data FROM "public".${Prisma.raw(
          `"${tablename}"`
        )} t`
      );
      data[tablename] = rows.map((r) => r.row_data);
      counts[tablename] = rows.length;
      totalRows += rows.length;
    }

    const dataJson = toSafeJson(data);
    const dataSha256 = computeSha256(dataJson);

    const payload = toSafeJson({
      formatVersion: 1,
      createdAt: new Date().toISOString(),
      tableCount: tables.length,
      totalRows,
      dataSha256,
      counts,
      data,
    });

    const encrypted = encryptBackupPayload(payload, encryptionKey);
    const filename = buildBackupFilename();
    const outPath = path.join(backupDir, filename);

    fs.writeFileSync(outPath, encrypted, { mode: 0o600 });

    // Retention cleanup: keep newest N encrypted backups
    const existing = fs
      .readdirSync(backupDir)
      .filter((f) => f.startsWith("skillnova-backup-") && f.endsWith(".snbk"))
      .sort()
      .reverse();

    let pruned = 0;
    for (const oldFile of existing.slice(retentionCount)) {
      fs.unlinkSync(path.join(backupDir, oldFile));
      pruned += 1;
    }

    console.log("=================================================================");
    console.log("         SkillNova Encrypted Database Backup Complete            ");
    console.log("=================================================================");
    console.log(` File      : private_backups/${filename}`);
    console.log(` Encryption: AES-256-GCM (authenticated)`);
    console.log(` Tables    : ${tables.length}`);
    console.log(` Total rows: ${totalRows}`);
    console.log(` File size : ${encrypted.length} bytes`);
    console.log(` Data hash : ${dataSha256}`);
    if (pruned > 0) {
      console.log(` Pruned    : ${pruned} old backup(s) beyond retention (${retentionCount})`);
    }
    console.log(" Note      : No personal data or credentials were printed.");
    console.log("=================================================================");
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error("[BACKUP FAILED]", err instanceof Error ? err.message : String(err));
  process.exit(1);
});

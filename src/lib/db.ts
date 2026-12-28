import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

// In dev mode, rebuild the cached client if schema changes added new models across hot reloads
const cachedClient = globalForPrisma.prisma;
const hasLatestModels =
  cachedClient &&
  typeof (cachedClient as unknown as { educationBoard?: unknown }).educationBoard !== "undefined" &&
  typeof (cachedClient as unknown as { emailVerificationToken?: unknown }).emailVerificationToken !== "undefined" &&
  typeof (cachedClient as unknown as { adminTwoStepCode?: unknown }).adminTwoStepCode !== "undefined";

export const db =
  hasLatestModels && cachedClient ? cachedClient : createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

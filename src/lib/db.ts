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
  typeof (cachedClient as unknown as { adminTwoStepCode?: unknown }).adminTwoStepCode !== "undefined" &&
  typeof (cachedClient as unknown as { pictureLesson?: unknown }).pictureLesson !== "undefined" &&
  typeof (cachedClient as unknown as { primaryActivity?: unknown }).primaryActivity !== "undefined" &&
  typeof (cachedClient as unknown as { readingPassage?: unknown }).readingPassage !== "undefined" &&
  typeof (cachedClient as unknown as { mathPracticeProblem?: unknown }).mathPracticeProblem !== "undefined" &&
  typeof (cachedClient as unknown as { revisionTestQuestion?: unknown }).revisionTestQuestion !== "undefined" &&
  typeof (cachedClient as unknown as { schoolProjectSubmission?: unknown }).schoolProjectSubmission !== "undefined" &&
  typeof (cachedClient as unknown as { chapterQuestion?: unknown }).chapterQuestion !== "undefined" &&
  typeof (cachedClient as unknown as { pastPaper?: unknown }).pastPaper !== "undefined" &&
  typeof (cachedClient as unknown as { academyProfile?: unknown }).academyProfile !== "undefined";

export const db =
  hasLatestModels && cachedClient ? cachedClient : createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

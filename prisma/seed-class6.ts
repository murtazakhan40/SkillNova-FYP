import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CLASS6_NEW_SUBJECTS = [
  {
    code: "C6_HISTORY",
    name: "History",
    description: "Ancient civilizations, early empires, and historical timelines for Class 6.",
    isCompulsory: true,
    order: 5,
  },
  {
    code: "C6_GEOGRAPHY",
    name: "Geography",
    description: "Maps, landforms, climate, continents, and natural resources for Class 6.",
    isCompulsory: true,
    order: 6,
  },
  {
    code: "C6_ARABIC",
    name: "Arabic",
    description: "Optional language: basic Arabic reading, vocabulary, and everyday phrases for Class 6.",
    isCompulsory: false,
    order: 9,
  },
  {
    code: "C6_PASHTO",
    name: "Pashto",
    description: "Optional regional language: Pashto alphabet, reading, and short essays for Class 6.",
    isCompulsory: false,
    order: 10,
  },
];

async function main() {
  console.log("Seeding Class 6 History, Geography, Arabic (optional), and Pashto (optional)...");

  const class6 = await prisma.schoolClass.findUnique({ where: { grade: 6 } });
  if (!class6) {
    throw new Error("Class 6 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  for (const s of CLASS6_NEW_SUBJECTS) {
    await prisma.schoolSubject.upsert({
      where: { code: s.code },
      update: {
        name: s.name,
        description: s.description,
        isCompulsory: s.isCompulsory,
        isActive: true,
        order: s.order,
      },
      create: {
        code: s.code,
        name: s.name,
        description: s.description,
        classId: class6.id,
        isCompulsory: s.isCompulsory,
        isActive: true,
        order: s.order,
      },
    });
  }

  console.log("Seed complete: Class 6 now includes History, Geography, Arabic (optional), and Pashto (optional).");
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 6:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

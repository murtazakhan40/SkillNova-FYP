import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CLASS7_NEW_SUBJECTS = [
  {
    code: "C7_HISTORY",
    name: "History",
    description: "Medieval civilizations, empires, and regional history for Class 7.",
    isCompulsory: true,
    order: 5,
  },
  {
    code: "C7_GEOGRAPHY",
    name: "Geography",
    description: "Maps, weather, agriculture, and resources of Pakistan and the world for Class 7.",
    isCompulsory: true,
    order: 6,
  },
  {
    code: "C7_ARABIC",
    name: "Arabic",
    description: "Optional language: Arabic grammar basics, reading, and translation for Class 7.",
    isCompulsory: false,
    order: 9,
  },
  {
    code: "C7_PASHTO",
    name: "Pashto",
    description: "Optional regional language: Pashto grammar, poetry, and composition for Class 7.",
    isCompulsory: false,
    order: 10,
  },
];

async function main() {
  console.log("Seeding Class 7 History, Geography, Arabic (optional), and Pashto (optional)...");

  const class7 = await prisma.schoolClass.findUnique({ where: { grade: 7 } });
  if (!class7) {
    throw new Error("Class 7 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  for (const s of CLASS7_NEW_SUBJECTS) {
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
        classId: class7.id,
        isCompulsory: s.isCompulsory,
        isActive: true,
        order: s.order,
      },
    });
  }

  console.log("Seed complete: Class 7 now matches Class 6 (8 core + Arabic/Pashto optional).");
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 7:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

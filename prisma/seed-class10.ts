import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Class 10 Arts electives & permission-verified original model papers...");

  const class10 = await prisma.schoolClass.findUnique({ where: { grade: 10 } });
  const artsGroup = await prisma.studyGroup.findUnique({ where: { code: "MATRIC_ARTS" } });
  if (!class10 || !artsGroup) {
    throw new Error("Class 10 or MATRIC_ARTS not found. Run prisma/seed-school.ts first.");
  }

  // Ensure Arts has admin-managed electives matching Class 9
  const extraArts = [
    {
      code: "C10_ART_ISLAMIC_HISTORY",
      name: "Islamic History",
      description: "Optional Arts elective managed by Admin for Class 10.",
      order: 12,
    },
    {
      code: "C10_ART_EDUCATION",
      name: "Education",
      description: "Optional Arts elective managed by Admin for Class 10.",
      order: 13,
    },
  ];
  for (const s of extraArts) {
    await prisma.schoolSubject.upsert({
      where: { code: s.code },
      update: { name: s.name, description: s.description, isActive: true, groupId: artsGroup.id, order: s.order },
      create: {
        code: s.code,
        name: s.name,
        description: s.description,
        classId: class10.id,
        groupId: artsGroup.id,
        isCompulsory: false,
        isActive: true,
        order: s.order,
      },
    });
  }

  const subjects = await prisma.schoolSubject.findMany({ where: { classId: class10.id } });
  const math = subjects.find((s) => s.name === "Mathematics") || subjects[0];
  const physics = subjects.find((s) => s.name === "Physics") || subjects[0];
  const english = subjects.find((s) => s.name === "English") || subjects[0];

  // Clear any non-duplicate sample inserts via findFirst check (zero deletes)
  const samples = [
    {
      subjectId: math.id,
      boardName: "SMWA Original (Board Pattern)",
      year: 2026,
      title: "Class 10 Mathematics Original Model Paper",
      fileUrl: "/school-education/class-10#paper-guidelines",
      fileName: "Class10-Math-Original-Model-Paper-2026.pdf",
      permissionSource: "Shaheed Muhammad Wazir Academy Original Content (Owned)",
    },
    {
      subjectId: physics.id,
      boardName: "SMWA Original (Board Pattern)",
      year: 2026,
      title: "Class 10 Physics Original Model Paper",
      fileUrl: "/school-education/class-10#paper-guidelines",
      fileName: "Class10-Physics-Original-Model-Paper-2026.pdf",
      permissionSource: "Shaheed Muhammad Wazir Academy Original Content (Owned)",
    },
    {
      subjectId: english.id,
      boardName: "SMWA Original (Board Pattern)",
      year: 2026,
      title: "Class 10 English Original Model Paper",
      fileUrl: "/school-education/class-10#paper-guidelines",
      fileName: "Class10-English-Original-Model-Paper-2026.pdf",
      permissionSource: "Shaheed Muhammad Wazir Academy Original Content (Owned)",
    },
  ];

  let added = 0;
  for (const p of samples) {
    const exists = await prisma.pastPaper.findFirst({
      where: { classGrade: 10, title: p.title, year: p.year },
    });
    if (!exists) {
      await prisma.pastPaper.create({
        data: {
          ...p,
          classGrade: 10,
          permissionConfirmed: true,
          isActive: true,
        },
      });
      added += 1;
    }
  }

  console.log(`Seed complete: Class 10 ready (${added} new original permission-verified model paper(s)).`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 10:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

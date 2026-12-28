import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedSchoolEducation() {
  console.log("Seeding Pakistani School Education (Class 1-12)...");

  // 1. Examination Boards
  const boards = [
    { name: "Federal Board (FBISE)", code: "FBISE", province: "Federal", order: 1 },
    { name: "BISE Peshawar", code: "BISE_PEW", province: "Khyber Pakhtunkhwa", order: 2 },
    { name: "BISE Lahore", code: "BISE_LHR", province: "Punjab", order: 3 },
    { name: "BISE Rawalpindi", code: "BISE_RWP", province: "Punjab", order: 4 },
    { name: "BSEK / BIEK Karachi", code: "BISE_KHI", province: "Sindh", order: 5 },
    { name: "BISE Quetta", code: "BISE_QTA", province: "Balochistan", order: 6 },
  ];

  for (const b of boards) {
    await prisma.educationBoard.upsert({
      where: { code: b.code },
      update: {},
      create: b,
    });
  }

  // 2. Classes 1 to 12 across Primary, Middle, Matric, and Intermediate
  const classes = [
    { grade: 1, name: "Class 1", level: "PRIMARY", order: 1 },
    { grade: 2, name: "Class 2", level: "PRIMARY", order: 2 },
    { grade: 3, name: "Class 3", level: "PRIMARY", order: 3 },
    { grade: 4, name: "Class 4", level: "PRIMARY", order: 4 },
    { grade: 5, name: "Class 5", level: "PRIMARY", order: 5 },
    { grade: 6, name: "Class 6", level: "MIDDLE", order: 6 },
    { grade: 7, name: "Class 7", level: "MIDDLE", order: 7 },
    { grade: 8, name: "Class 8", level: "MIDDLE", order: 8 },
    { grade: 9, name: "Class 9 (Matric Part-I)", level: "MATRIC", order: 9 },
    { grade: 10, name: "Class 10 (Matric Part-II)", level: "MATRIC", order: 10 },
    { grade: 11, name: "Class 11 (1st Year)", level: "INTERMEDIATE", order: 11 },
    { grade: 12, name: "Class 12 (2nd Year)", level: "INTERMEDIATE", order: 12 },
  ];

  const classMap = new Map<number, string>();
  for (const c of classes) {
    const saved = await prisma.schoolClass.upsert({
      where: { grade: c.grade },
      update: {},
      create: c,
    });
    classMap.set(c.grade, saved.id);
  }

  // 3. Study Groups (Matric & Intermediate)
  const groups = [
    {
      name: "Science",
      code: "MATRIC_SCIENCE",
      level: "MATRIC",
      description: "Physics, Chemistry, Mathematics, and Biology or Computer Science.",
      order: 1,
    },
    {
      name: "Arts",
      code: "MATRIC_ARTS",
      level: "MATRIC",
      description: "General Science, Civics, Economics, Islamic History, and Humanities.",
      order: 2,
    },
    {
      name: "Pre-Medical",
      code: "INTER_PRE_MED",
      level: "INTERMEDIATE",
      description: "Biology, Physics, and Chemistry for medical and health sciences pathways.",
      order: 1,
    },
    {
      name: "Pre-Engineering",
      code: "INTER_PRE_ENG",
      level: "INTERMEDIATE",
      description: "Mathematics, Physics, and Chemistry for engineering pathways.",
      order: 2,
    },
    {
      name: "ICS",
      code: "INTER_ICS",
      level: "INTERMEDIATE",
      description: "Computer Science, Mathematics, and Physics / Statistics / Economics.",
      order: 3,
    },
    {
      name: "I.Com",
      code: "INTER_ICOM",
      level: "INTERMEDIATE",
      description: "Accounting, Economics, Principles of Commerce, and Business Mathematics.",
      order: 4,
    },
    {
      name: "FA",
      code: "INTER_FA",
      level: "INTERMEDIATE",
      description: "Faculty of Arts covering Humanities, Social Sciences, and Languages.",
      order: 5,
    },
  ];

  const groupMap = new Map<string, string>();
  for (const g of groups) {
    const saved = await prisma.studyGroup.upsert({
      where: { code: g.code },
      update: {},
      create: g,
    });
    groupMap.set(g.code, saved.id);
  }

  // 4. Core Subjects (idempotent by unique code)
  const subjects: Array<{
    grade: number;
    name: string;
    code: string;
    isCompulsory: boolean;
    groupCode?: string;
    order: number;
  }> = [];

  // Primary (1-5)
  for (let g = 1; g <= 5; g++) {
    ["English", "Urdu", "Mathematics", "General Knowledge", "Islamiat"].forEach((s, i) => {
      subjects.push({
        grade: g,
        name: s,
        code: `C${g}_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
        isCompulsory: true,
        order: i + 1,
      });
    });
  }

  // Middle (6-8)
  for (let g = 6; g <= 8; g++) {
    ["English", "Urdu", "Mathematics", "General Science", "Computer Education", "Islamiat", "History & Geography"].forEach(
      (s, i) => {
        subjects.push({
          grade: g,
          name: s,
          code: `C${g}_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
          isCompulsory: true,
          order: i + 1,
        });
      }
    );
  }

  // Matric (9-10)
  for (let g = 9; g <= 10; g++) {
    // Compulsory
    ["English", "Urdu", "Islamiat", "Pakistan Studies"].forEach((s, i) => {
      subjects.push({
        grade: g,
        name: s,
        code: `C${g}_COMP_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
        isCompulsory: true,
        order: i + 1,
      });
    });
    // Science group
    ["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science"].forEach((s, i) => {
      subjects.push({
        grade: g,
        name: s,
        code: `C${g}_SCI_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
        isCompulsory: false,
        groupCode: "MATRIC_SCIENCE",
        order: 10 + i,
      });
    });
    // Arts group
    ["General Science", "General Mathematics", "Civics", "Economics"].forEach((s, i) => {
      subjects.push({
        grade: g,
        name: s,
        code: `C${g}_ART_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
        isCompulsory: false,
        groupCode: "MATRIC_ARTS",
        order: 20 + i,
      });
    });
  }

  // Intermediate (11-12)
  const interMap: Record<string, string[]> = {
    INTER_PRE_MED: ["Biology", "Physics", "Chemistry"],
    INTER_PRE_ENG: ["Mathematics", "Physics", "Chemistry"],
    INTER_ICS: ["Computer Science", "Mathematics", "Physics"],
    INTER_ICOM: ["Accounting", "Economics", "Business Mathematics", "Principles of Commerce"],
    INTER_FA: ["Civics", "Sociology", "Education", "Psychology"],
  };

  for (let g = 11; g <= 12; g++) {
    // Compulsory
    const comp = g === 11 ? ["English", "Urdu", "Islamiat"] : ["English", "Urdu", "Pakistan Studies"];
    comp.forEach((s, i) => {
      subjects.push({
        grade: g,
        name: s,
        code: `C${g}_COMP_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
        isCompulsory: true,
        order: i + 1,
      });
    });
    Object.entries(interMap).forEach(([groupCode, list]) => {
      list.forEach((s, i) => {
        subjects.push({
          grade: g,
          name: s,
          code: `C${g}_${groupCode}_${s.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`,
          isCompulsory: false,
          groupCode,
          order: 10 + i,
        });
      });
    });
  }

  for (const sub of subjects) {
    const classId = classMap.get(sub.grade);
    if (!classId) continue;
    await prisma.schoolSubject.upsert({
      where: { code: sub.code },
      update: {},
      create: {
        name: sub.name,
        code: sub.code,
        isCompulsory: sub.isCompulsory,
        order: sub.order,
        classId,
        groupId: sub.groupCode ? groupMap.get(sub.groupCode) || null : null,
      },
    });
  }

  console.log("Seed complete:", {
    boards: await prisma.educationBoard.count(),
    classes: await prisma.schoolClass.count(),
    groups: await prisma.studyGroup.count(),
    subjects: await prisma.schoolSubject.count(),
  });
}

seedSchoolEducation()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

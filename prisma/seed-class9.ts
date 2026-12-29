import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedChapterQ {
  subjectCode: string;
  slug: string;
  chapterNumber: number;
  chapterTitle: string;
  type: "MCQ" | "SHORT";
  question: string;
  options?: string[];
  correctIndex?: number;
  modelAnswer: string;
  marks: number;
  language?: "en-US" | "ur-PK";
  order: number;
}

const QUESTIONS: SeedChapterQ[] = [
  // Mathematics (Science)
  {
    subjectCode: "C9_SCI_MATHEMATICS",
    slug: "c9-math-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Matrices and Determinants",
    type: "MCQ",
    question: "A matrix having the same number of rows and columns is called a:",
    options: ["Row matrix", "Column matrix", "Square matrix", "Null matrix"],
    correctIndex: 2,
    modelAnswer: "A matrix of order m × m (equal rows and columns) is a square matrix.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_SCI_MATHEMATICS",
    slug: "c9-math-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Matrices and Determinants",
    type: "SHORT",
    question: "Define a singular matrix with one condition.",
    modelAnswer: "A square matrix A is called singular if its determinant is equal to zero, i.e., |A| = 0. Therefore, a singular matrix has no multiplicative inverse.",
    marks: 2,
    order: 2,
  },
  // Physics (Science)
  {
    subjectCode: "C9_SCI_PHYSICS",
    slug: "c9-phy-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Physical Quantities and Measurement",
    type: "MCQ",
    question: "Which of the following is a base SI unit?",
    options: ["Newton", "Joule", "Kilogram", "Pascal"],
    correctIndex: 2,
    modelAnswer: "Kilogram (kg) is one of the seven base SI units (for mass).",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_SCI_PHYSICS",
    slug: "c9-phy-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Physical Quantities and Measurement",
    type: "SHORT",
    question: "Differentiate between base quantities and derived quantities.",
    modelAnswer: "Base quantities (e.g., length, mass, time) are the fundamental quantities from which other quantities are expressed. Derived quantities (e.g., speed, force, area) are formed by combining base quantities.",
    marks: 2,
    order: 2,
  },
  // Chemistry (Science)
  {
    subjectCode: "C9_SCI_CHEMISTRY",
    slug: "c9-chem-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Fundamentals of Chemistry",
    type: "MCQ",
    question: "The atomic number (Z) of an element represents its number of:",
    options: ["Neutrons", "Protons", "Nucleons", "Isotopes"],
    correctIndex: 1,
    modelAnswer: "Atomic number Z equals the number of protons in the nucleus of an atom.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_SCI_CHEMISTRY",
    slug: "c9-chem-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Fundamentals of Chemistry",
    type: "SHORT",
    question: "Define empirical formula and give one example.",
    modelAnswer: "An empirical formula shows the simplest whole-number ratio of atoms present in a compound. For example, the empirical formula of glucose (C6H12O6) is CH2O.",
    marks: 2,
    order: 2,
  },
  // Biology (Science Elective)
  {
    subjectCode: "C9_SCI_BIOLOGY",
    slug: "c9-bio-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Introduction to Biology",
    type: "MCQ",
    question: "The study of internal structure of living organisms is called:",
    options: ["Morphology", "Anatomy", "Ecology", "Histology"],
    correctIndex: 1,
    modelAnswer: "Anatomy is the branch of biology dealing with internal structures.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_SCI_BIOLOGY",
    slug: "c9-bio-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Introduction to Biology",
    type: "SHORT",
    question: "What is the difference between botany and zoology?",
    modelAnswer: "Botany is the scientific study of plants, whereas zoology is the scientific study of animals.",
    marks: 2,
    order: 2,
  },
  // Computer Science (Science Elective)
  {
    subjectCode: "C9_SCI_COMPUTER_SCIENCE",
    slug: "c9-cs-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Problem Solving",
    type: "MCQ",
    question: "Which flowchart symbol is used to represent a decision (Yes/No)?",
    options: ["Rectangle", "Oval", "Diamond", "Parallelogram"],
    correctIndex: 2,
    modelAnswer: "A diamond symbol represents a decision or condition in a flowchart.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_SCI_COMPUTER_SCIENCE",
    slug: "c9-cs-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Problem Solving",
    type: "SHORT",
    question: "What is an algorithm?",
    modelAnswer: "An algorithm is a finite, step-by-step sequence of clear instructions designed to solve a specific problem before writing computer code.",
    marks: 2,
    order: 2,
  },
  // English (Compulsory)
  {
    subjectCode: "C9_COMP_ENGLISH",
    slug: "c9-eng-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "The Saviour of Mankind",
    type: "MCQ",
    question: "Which figure of speech compares two things using 'like' or 'as'?",
    options: ["Metaphor", "Simile", "Personification", "Alliteration"],
    correctIndex: 1,
    modelAnswer: "A simile directly compares two different things using 'like' or 'as'.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_COMP_ENGLISH",
    slug: "c9-eng-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "The Saviour of Mankind",
    type: "SHORT",
    question: "What is the main message of Chapter 1 in brief?",
    modelAnswer: "Chapter 1 highlights compassion, honesty, justice, and how Prophet Muhammad (peace be upon him) guided humanity from ignorance to light and moral excellence.",
    marks: 2,
    order: 2,
  },
  // Urdu (Compulsory)
  {
    subjectCode: "C9_COMP_URDU",
    slug: "c9-urd-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "ہجرتِ نبوی ﷺ",
    type: "MCQ",
    question: "سبق «ہجرتِ نبوی ﷺ» کے مصنف کون ہیں؟",
    options: ["مولانا الطاف حسین حالی", "مولانا شبلی نعمانی", "سرسید احمد خان", "ڈپٹی نذیر احمد"],
    correctIndex: 1,
    modelAnswer: "سبق «ہجرتِ نبوی ﷺ» مولانا شبلی نعمانی کی معروف کتاب سیرت النبی ﷺ سے لیا گیا ہے۔",
    marks: 1,
    language: "ur-PK",
    order: 1,
  },
  {
    subjectCode: "C9_COMP_URDU",
    slug: "c9-urd-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "ہجرتِ نبوی ﷺ",
    type: "SHORT",
    question: "ہجرتِ نبوی ﷺ کا بنیادی مقصد مختصر بیان کیجیے۔",
    modelAnswer: "مکہ مکرمہ میں مسلمانوں پر بڑھتے ہوئے مظالم کے بعد اللہ تعالیٰ کے حکم سے مدینہ منورہ کی طرف ہجرت کی گئی تاکہ امن و امان کے ساتھ اسلامی معاشرے کی بنیاد رکھی جا سکے۔",
    marks: 2,
    language: "ur-PK",
    order: 2,
  },
  // Pakistan Studies (Compulsory)
  {
    subjectCode: "C9_COMP_PAKISTAN_STUDIES",
    slug: "c9-pst-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Ideological Basis of Pakistan",
    type: "MCQ",
    question: "The Lahore Resolution was passed on:",
    options: ["14 August 1947", "23 March 1940", "11 September 1948", "25 December 1876"],
    correctIndex: 1,
    modelAnswer: "The Lahore (Pakistan) Resolution was passed on 23 March 1940 at Minto Park, Lahore.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_COMP_PAKISTAN_STUDIES",
    slug: "c9-pst-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Ideological Basis of Pakistan",
    type: "SHORT",
    question: "Briefly explain the Two-Nation Theory.",
    modelAnswer: "The Two-Nation Theory states that Muslims and Hindus of the Subcontinent were two distinct nations with different religions, cultures, laws, and social traditions, and therefore deserved separate homelands.",
    marks: 2,
    order: 2,
  },
  // Islamiat (Compulsory)
  {
    subjectCode: "C9_COMP_ISLAMIAT",
    slug: "c9-isl-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Quran & Hadith Basics",
    type: "MCQ",
    question: "How many Surahs are contained in the Holy Quran?",
    options: ["99", "110", "114", "124"],
    correctIndex: 2,
    modelAnswer: "The Holy Quran contains 114 Surahs.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_COMP_ISLAMIAT",
    slug: "c9-isl-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Quran & Hadith Basics",
    type: "SHORT",
    question: "Define 'Sunnah' in Islamic terminology.",
    modelAnswer: "Sunnah refers to the sayings, actions, and silent approvals of Prophet Muhammad (peace be upon him), which serve as the second primary source of Islamic guidance after the Holy Quran.",
    marks: 2,
    order: 2,
  },
  // Arts Elective — Civics
  {
    subjectCode: "C9_ART_CIVICS",
    slug: "c9-civ-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Introduction to Civics",
    type: "MCQ",
    question: "Civics is mainly the study of:",
    options: ["Chemical reactions", "Rights and duties of citizens", "Planetary orbits", "Human anatomy"],
    correctIndex: 1,
    modelAnswer: "Civics studies citizenship, government, and the rights and duties of citizens.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_ART_CIVICS",
    slug: "c9-civ-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Introduction to Civics",
    type: "SHORT",
    question: "Write two fundamental duties of a responsible citizen.",
    modelAnswer: "1) Obeying the constitution and laws of the country. 2) Respecting the rights, property, and safety of fellow citizens.",
    marks: 2,
    order: 2,
  },
  // Arts Elective — Economics
  {
    subjectCode: "C9_ART_ECONOMICS",
    slug: "c9-eco-ch1-mcq1",
    chapterNumber: 1,
    chapterTitle: "Nature of Economics",
    type: "MCQ",
    question: "When resources are limited and wants are unlimited, this problem is called:",
    options: ["Surplus", "Scarcity", "Inflation", "Export"],
    correctIndex: 1,
    modelAnswer: "Scarcity is the basic economic problem of limited resources versus unlimited wants.",
    marks: 1,
    order: 1,
  },
  {
    subjectCode: "C9_ART_ECONOMICS",
    slug: "c9-eco-ch1-short1",
    chapterNumber: 1,
    chapterTitle: "Nature of Economics",
    type: "SHORT",
    question: "Differentiate between goods and services.",
    modelAnswer: "Goods are tangible physical items we can touch (e.g., books, food), while services are intangible actions performed for others (e.g., teaching, healthcare).",
    marks: 2,
    order: 2,
  },
];

async function main() {
  console.log("Seeding Class 9 Arts electives + Chapter-wise MCQs & Short Questions...");

  const class9 = await prisma.schoolClass.findUnique({ where: { grade: 9 } });
  const artsGroup = await prisma.studyGroup.findUnique({ where: { code: "MATRIC_ARTS" } });
  if (!class9 || !artsGroup) {
    throw new Error("Class 9 or MATRIC_ARTS group not found. Run prisma/seed-school.ts first.");
  }

  // Add 2 extra admin-managed Arts electives cleanly
  const extraArts = [
    {
      code: "C9_ART_ISLAMIC_HISTORY",
      name: "Islamic History",
      description: "Optional Arts elective managed by Admin: Early Islamic civilization and governance.",
      order: 12,
    },
    {
      code: "C9_ART_EDUCATION",
      name: "Education",
      description: "Optional Arts elective managed by Admin: Foundations of learning and teaching.",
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
        classId: class9.id,
        groupId: artsGroup.id,
        isCompulsory: false,
        isActive: true,
        order: s.order,
      },
    });
  }

  const subjects = await prisma.schoolSubject.findMany({ where: { classId: class9.id } });
  const byCode = new Map(subjects.map((s) => [s.code, s]));

  let count = 0;
  for (const q of QUESTIONS) {
    const subject = byCode.get(q.subjectCode);
    if (!subject) {
      console.warn(`Skipping missing subject code: ${q.subjectCode}`);
      continue;
    }

    await prisma.chapterQuestion.upsert({
      where: { slug: q.slug },
      update: {
        subjectId: subject.id,
        chapterNumber: q.chapterNumber,
        chapterTitle: q.chapterTitle,
        type: q.type,
        question: q.question,
        optionsJson: q.options ? JSON.stringify(q.options) : null,
        correctIndex: q.correctIndex ?? null,
        modelAnswer: q.modelAnswer,
        marks: q.marks,
        language: q.language || "en-US",
        order: q.order,
        isActive: true,
      },
      create: {
        slug: q.slug,
        subjectId: subject.id,
        chapterNumber: q.chapterNumber,
        chapterTitle: q.chapterTitle,
        type: q.type,
        question: q.question,
        optionsJson: q.options ? JSON.stringify(q.options) : null,
        correctIndex: q.correctIndex ?? null,
        modelAnswer: q.modelAnswer,
        marks: q.marks,
        language: q.language || "en-US",
        order: q.order,
        isActive: true,
      },
    });
    count += 1;
  }

  console.log(`Seed complete: Class 9 now has Science/Arts electives and ${count} chapter-wise MCQs & short questions.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 9:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CLASS8_NEW_SUBJECTS = [
  {
    code: "C8_HISTORY",
    name: "History",
    description: "Subcontinent history, Pakistan Movement foundations, and modern world timelines for Class 8.",
    isCompulsory: true,
    order: 5,
  },
  {
    code: "C8_GEOGRAPHY",
    name: "Geography",
    description: "Oceans, climate, population, industry, and maps for Class 8.",
    isCompulsory: true,
    order: 6,
  },
  {
    code: "C8_ARABIC",
    name: "Arabic",
    description: "Optional language: Arabic comprehension, grammar, and translation for Class 8.",
    isCompulsory: false,
    order: 9,
  },
  {
    code: "C8_PASHTO",
    name: "Pashto",
    description: "Optional regional language: Pashto literature, grammar, and essays for Class 8.",
    isCompulsory: false,
    order: 10,
  },
];

interface SeedMockQ {
  subjectName: string;
  slug: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  language?: "en-US" | "ur-PK" | "ar-SA";
  order: number;
}

const MOCK_QUESTIONS: SeedMockQ[] = [
  // English (3)
  {
    subjectName: "English",
    slug: "c8-mock-eng-1",
    topic: "Active & Passive Voice",
    question: "Choose the passive voice of: 'She writes a letter.'",
    options: [
      "A letter is written by her.",
      "A letter was written by her.",
      "A letter writes by her.",
      "She is written a letter.",
    ],
    correctIndex: 0,
    explanation: "Present simple active becomes 'is/are + past participle' in passive voice.",
    order: 1,
  },
  {
    subjectName: "English",
    slug: "c8-mock-eng-2",
    topic: "Prepositions",
    question: "Fill in the blank: 'He has been studying ___ three hours.'",
    options: ["since", "for", "from", "by"],
    correctIndex: 1,
    explanation: "We use 'for' with a duration of time (three hours).",
    order: 2,
  },
  {
    subjectName: "English",
    slug: "c8-mock-eng-3",
    topic: "Vocabulary",
    question: "What is the antonym (opposite) of 'ancient'?",
    options: ["old", "modern", "historic", "rare"],
    correctIndex: 1,
    explanation: "'Modern' is the opposite of 'ancient'.",
    order: 3,
  },
  // Urdu (3)
  {
    subjectName: "Urdu",
    slug: "c8-mock-urd-1",
    topic: "قواعد",
    question: "«وہ کتاب جو میں نے خریدی» میں لفظ «جو» کیا ہے؟",
    options: ["اسم موصول", "حرفِ جار", "فعلِ حال", "صفت"],
    correctIndex: 0,
    explanation: "لفظ «جو» دو جملوں کو جوڑتا ہے اور اسے اسمِ موصول کہتے ہیں۔",
    language: "ur-PK",
    order: 1,
  },
  {
    subjectName: "Urdu",
    slug: "c8-mock-urd-2",
    topic: "محاورات",
    question: "محاورہ «آنکھیں بچھانا» کا کیا مطلب ہے؟",
    options: ["غصہ کرنا", "بہت عزت اور استقبال کرنا", "سو جانا", "حیران ہونا"],
    correctIndex: 1,
    explanation: "«آنکھیں بچھانا» کا مطلب بڑی محبت اور عزت سے استقبال کرنا ہے۔",
    language: "ur-PK",
    order: 2,
  },
  {
    subjectName: "Urdu",
    slug: "c8-mock-urd-3",
    topic: "واحد جمع",
    question: "لفظ «عالم» (علم والا) کی جمع کیا ہے؟",
    options: ["عالمین", "علماء", "علوم", "اعلام"],
    correctIndex: 1,
    explanation: "علم والے شخص یعنی «عالم» کی جمع «علماء» ہے اور «علم» کی جمع «علوم» ہے۔",
    language: "ur-PK",
    order: 3,
  },
  // Mathematics (3)
  {
    subjectName: "Mathematics",
    slug: "c8-mock-math-1",
    topic: "Algebra",
    question: "Solve for x: 3x + 5 = 20",
    options: ["x = 3", "x = 5", "x = 7", "x = 15"],
    correctIndex: 1,
    explanation: "Subtract 5: 3x = 15. Divide by 3: x = 5.",
    order: 1,
  },
  {
    subjectName: "Mathematics",
    slug: "c8-mock-math-2",
    topic: "Square Roots",
    question: "What is √144 ?",
    options: ["10", "11", "12", "14"],
    correctIndex: 2,
    explanation: "12 × 12 = 144, so √144 = 12.",
    order: 2,
  },
  {
    subjectName: "Mathematics",
    slug: "c8-mock-math-3",
    topic: "Geometry",
    question: "The sum of interior angles of a triangle is always:",
    options: ["90°", "180°", "270°", "360°"],
    correctIndex: 1,
    explanation: "Every triangle's three interior angles add up to 180°.",
    order: 3,
  },
  // General Science (3)
  {
    subjectName: "General Science",
    slug: "c8-mock-sci-1",
    topic: "Human Organ Systems",
    question: "Which part of the brain controls balance and coordination?",
    options: ["Cerebrum", "Cerebellum", "Medulla", "Spinal cord"],
    correctIndex: 1,
    explanation: "The cerebellum coordinates movement and balance.",
    order: 1,
  },
  {
    subjectName: "General Science",
    slug: "c8-mock-sci-2",
    topic: "Acids & Bases",
    question: "What color does blue litmus paper turn in an acid?",
    options: ["Stays blue", "Red", "Green", "Yellow"],
    correctIndex: 1,
    explanation: "Acids turn blue litmus paper red.",
    order: 2,
  },
  {
    subjectName: "General Science",
    slug: "c8-mock-sci-3",
    topic: "Force & Pressure",
    question: "What is the SI unit of pressure?",
    options: ["Newton", "Joule", "Pascal", "Watt"],
    correctIndex: 2,
    explanation: "Pressure = Force / Area, measured in Pascals (N/m²).",
    order: 3,
  },
  // History (3)
  {
    subjectName: "History",
    slug: "c8-mock-his-1",
    topic: "British Rule",
    question: "In which year did the War of Independence take place in the Subcontinent?",
    options: ["1757", "1857", "1906", "1940"],
    correctIndex: 1,
    explanation: "The War of Independence occurred in 1857.",
    order: 1,
  },
  {
    subjectName: "History",
    slug: "c8-mock-his-2",
    topic: "Educational Movements",
    question: "Who founded the MAO College at Aligarh?",
    options: ["Allama Iqbal", "Sir Syed Ahmad Khan", "Quaid-e-Azam", "Maulana Jauhar"],
    correctIndex: 1,
    explanation: "Sir Syed Ahmad Khan founded MAO College in 1875.",
    order: 2,
  },
  {
    subjectName: "History",
    slug: "c8-mock-his-3",
    topic: "Pakistan Movement",
    question: "Where was the All-India Muslim League founded in 1906?",
    options: ["Lahore", "Karachi", "Dhaka", "Aligarh"],
    correctIndex: 2,
    explanation: "The All-India Muslim League was founded in Dhaka in December 1906.",
    order: 3,
  },
  // Geography (3)
  {
    subjectName: "Geography",
    slug: "c8-mock-geo-1",
    topic: "Oceans & Seas",
    question: "Which is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    correctIndex: 2,
    explanation: "The Pacific Ocean covers about one-third of Earth's surface.",
    order: 1,
  },
  {
    subjectName: "Geography",
    slug: "c8-mock-geo-2",
    topic: "Maps & Coordinates",
    question: "Which imaginary line divides the Earth into Northern and Southern Hemispheres?",
    options: ["Prime Meridian", "Equator", "Tropic of Cancer", "Arctic Circle"],
    correctIndex: 1,
    explanation: "The Equator (0° latitude) divides Earth into North and South.",
    order: 2,
  },
  {
    subjectName: "Geography",
    slug: "c8-mock-geo-3",
    topic: "Environment",
    question: "Which gas makes up the largest percentage of Earth's atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"],
    correctIndex: 1,
    explanation: "Nitrogen makes up about 78% of Earth's atmosphere.",
    order: 3,
  },
  // Islamiat (3)
  {
    subjectName: "Islamiat",
    slug: "c8-mock-isl-1",
    topic: "Seerah",
    question: "What was the name of the treaty signed between Muslims and Quraysh in 6 AH?",
    options: ["Treaty of Hudaybiyyah", "Charter of Madinah", "Conquest of Makkah", "Battle of Badr"],
    correctIndex: 0,
    explanation: "The Treaty of Hudaybiyyah was signed in 6 AH.",
    order: 1,
  },
  {
    subjectName: "Islamiat",
    slug: "c8-mock-isl-2",
    topic: "Islamic History",
    question: "Who was the first Caliph of Islam?",
    options: ["Hazrat Umar (RA)", "Hazrat Abu Bakr (RA)", "Hazrat Usman (RA)", "Hazrat Ali (RA)"],
    correctIndex: 1,
    explanation: "Hazrat Abu Bakr Siddique (RA) was the first Caliph.",
    order: 2,
  },
  {
    subjectName: "Islamiat",
    slug: "c8-mock-isl-3",
    topic: "Ethics",
    question: "What does 'Amaanah' mean in Islam?",
    options: ["Pride", "Trustworthiness / Keeping trusts", "Anger", "Laziness"],
    correctIndex: 1,
    explanation: "Amaanah means honoring trusts and responsibilities honestly.",
    order: 3,
  },
  // Computer Education (3)
  {
    subjectName: "Computer Education",
    slug: "c8-mock-cs-1",
    topic: "Networking",
    question: "What does 'LAN' stand for in computer networking?",
    options: ["Large Area Network", "Local Area Network", "Link Access Node", "Logical Array Name"],
    correctIndex: 1,
    explanation: "LAN stands for Local Area Network (e.g., a school lab or office).",
    order: 1,
  },
  {
    subjectName: "Computer Education",
    slug: "c8-mock-cs-2",
    topic: "Hardware",
    question: "Which memory is volatile (loses data when power turns off)?",
    options: ["ROM", "Hard Disk", "RAM", "SSD"],
    correctIndex: 2,
    explanation: "RAM is temporary working memory that clears when powered off.",
    order: 2,
  },
  {
    subjectName: "Computer Education",
    slug: "c8-mock-cs-3",
    topic: "Spreadsheets",
    question: "Every formula in a spreadsheet (like Excel) starts with which symbol?",
    options: ["#", "@", "=", "$"],
    correctIndex: 2,
    explanation: "Spreadsheet formulas always start with an equals sign (=).",
    order: 3,
  },
];

async function main() {
  console.log("Seeding Class 8 subjects + 24 Timed Mock Exam Questions...");

  const class8 = await prisma.schoolClass.findUnique({ where: { grade: 8 } });
  if (!class8) {
    throw new Error("Class 8 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  for (const s of CLASS8_NEW_SUBJECTS) {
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
        classId: class8.id,
        isCompulsory: s.isCompulsory,
        isActive: true,
        order: s.order,
      },
    });
  }

  const subjects = await prisma.schoolSubject.findMany({
    where: { classId: class8.id, isActive: true },
  });
  const byName = new Map(subjects.map((s) => [s.name, s]));

  let count = 0;
  for (const q of MOCK_QUESTIONS) {
    const subject = byName.get(q.subjectName);
    if (!subject) {
      console.warn(`Skipping missing Class 8 subject: ${q.subjectName}`);
      continue;
    }

    const optionsJson = JSON.stringify(q.options);
    await prisma.revisionTestQuestion.upsert({
      where: { slug: q.slug },
      update: {
        topic: q.topic,
        question: q.question,
        optionsJson,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        language: q.language || "en-US",
        order: q.order,
        isActive: true,
        subjectId: subject.id,
      },
      create: {
        slug: q.slug,
        topic: q.topic,
        question: q.question,
        optionsJson,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        language: q.language || "en-US",
        order: q.order,
        isActive: true,
        subjectId: subject.id,
      },
    });
    count += 1;
  }

  console.log(`Seed complete: Class 8 now matches Class 6 and has ${count} mock exam questions.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 8:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

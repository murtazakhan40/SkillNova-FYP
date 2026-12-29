import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const EXTRA_CLASS5_SUBJECTS = [
  {
    code: "C5_GENERAL_SCIENCE",
    name: "General Science",
    description: "Classification of living things, electricity, light, soil, and space for Class 5.",
    order: 4,
  },
  {
    code: "C5_SOCIAL_STUDIES",
    name: "Social Studies",
    description: "Geography, history of Pakistan, citizenship, and global cultures for Class 5.",
    order: 5,
  },
  {
    code: "C5_NAZRA_QURAN",
    name: "Nazra Quran",
    description: "Complete Nazra recitation fluency and basic Tajweed practice for Class 5.",
    order: 7,
  },
];

interface SeedQuestion {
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

const QUESTIONS: SeedQuestion[] = [
  // English (4)
  {
    subjectName: "English",
    slug: "c5-eng-grammar-noun",
    topic: "Parts of Speech",
    question: "Which word in 'The brave girl helped her friend' is an adjective?",
    options: ["girl", "brave", "helped", "friend"],
    correctIndex: 1,
    explanation: "'Brave' describes the noun 'girl', so it is an adjective.",
    order: 1,
  },
  {
    subjectName: "English",
    slug: "c5-eng-grammar-tense",
    topic: "Tenses",
    question: "Choose the past tense form of the verb 'write':",
    options: ["writed", "wrote", "writing", "writes"],
    correctIndex: 1,
    explanation: "'Write' is an irregular verb; its past tense is 'wrote'.",
    order: 2,
  },
  {
    subjectName: "English",
    slug: "c5-eng-vocab-synonym",
    topic: "Vocabulary",
    question: "Which word is a synonym (similar meaning) of 'happy'?",
    options: ["angry", "joyful", "tired", "quiet"],
    correctIndex: 1,
    explanation: "'Joyful' means full of happiness.",
    order: 3,
  },
  {
    subjectName: "English",
    slug: "c5-eng-punct-question",
    topic: "Vocabulary",
    question: "Which punctuation mark ends a question sentence?",
    options: ["Full stop (.)", "Comma (,)", "Question mark (?)", "Apostrophe (')"],
    correctIndex: 2,
    explanation: "Every direct question ends with a question mark (?).",
    order: 4,
  },

  // Urdu (4)
  {
    subjectName: "Urdu",
    slug: "c5-urd-grammar-ism",
    topic: "قواعد (Grammar)",
    question: "مندرجہ ذیل میں سے کون سا لفظ «اسم» (کسی چیز کا نام) ہے؟",
    options: ["دوڑنا", "کتاب", "تیز", "اور"],
    correctIndex: 1,
    explanation: "«کتاب» ایک چیز کا نام ہے اس لیے یہ اسم ہے۔",
    language: "ur-PK",
    order: 1,
  },
  {
    subjectName: "Urdu",
    slug: "c5-urd-grammar-verb",
    topic: "قواعد (Grammar)",
    question: "«احمد خط لکھتا ہے» میں فعل (کام) کون سا ہے؟",
    options: ["احمد", "خط", "لکھتا ہے", "کوئی نہیں"],
    correctIndex: 2,
    explanation: "«لکھتا ہے» کام کو ظاہر کرتا ہے اس لیے یہ فعل ہے۔",
    language: "ur-PK",
    order: 2,
  },
  {
    subjectName: "Urdu",
    slug: "c5-urd-vocab-plural",
    topic: "واحد جمع",
    question: "لفظ «درخت» کی درست جمع کیا ہے؟",
    options: ["درختیں", "درختوں", "درخت (جمع بھی درخت)", "درختان"],
    correctIndex: 3,
    explanation: "فارسی طرز پر درخت کی جمع «درختان» اور استعمال میں «درختوں» بھی رائج ہے، نصابی طور پر درختان درست انتخاب ہے۔",
    language: "ur-PK",
    order: 3,
  },
  {
    subjectName: "Urdu",
    slug: "c5-urd-vocab-opposite",
    topic: "الٹ الفاظ",
    question: "لفظ «روشنی» کا متضاد (الٹ) کون سا ہے؟",
    options: ["چمک", "اندھیرا", "سورج", "صبح"],
    correctIndex: 1,
    explanation: "روشنی کا الٹ لفظ «اندھیرا» ہوتا ہے۔",
    language: "ur-PK",
    order: 4,
  },

  // Mathematics (4)
  {
    subjectName: "Mathematics",
    slug: "c5-math-fractions-add",
    topic: "Fractions",
    question: "What is 1/2 + 1/4 ?",
    options: ["2/6", "3/4", "2/4", "1/3"],
    correctIndex: 1,
    explanation: "Convert 1/2 to 2/4. Then 2/4 + 1/4 = 3/4.",
    order: 1,
  },
  {
    subjectName: "Mathematics",
    slug: "c5-math-decimals-add",
    topic: "Decimals",
    question: "What is 2.5 + 1.3 ?",
    options: ["3.7", "3.8", "3.9", "4.8"],
    correctIndex: 1,
    explanation: "Add tenths (0.5 + 0.3 = 0.8) and ones (2 + 1 = 3) to get 3.8.",
    order: 2,
  },
  {
    subjectName: "Mathematics",
    slug: "c5-math-percent-basic",
    topic: "Percentages",
    question: "What is 50% of 80?",
    options: ["20", "30", "40", "50"],
    correctIndex: 2,
    explanation: "50% means half, and half of 80 is 40.",
    order: 3,
  },
  {
    subjectName: "Mathematics",
    slug: "c5-math-area-rect",
    topic: "Geometry",
    question: "What is the area of a rectangle with length 9 cm and width 4 cm?",
    options: ["13 cm²", "26 cm²", "36 cm²", "18 cm²"],
    correctIndex: 2,
    explanation: "Area = length × width = 9 × 4 = 36 cm².",
    order: 4,
  },

  // General Science (4)
  {
    subjectName: "General Science",
    slug: "c5-sci-class-vertebrate",
    topic: "Living Things",
    question: "Which group of animals has a backbone (vertebrates)?",
    options: ["Insects", "Worms", "Fish", "Snails"],
    correctIndex: 2,
    explanation: "Fish have a backbone inside their bodies, making them vertebrates.",
    order: 1,
  },
  {
    subjectName: "General Science",
    slug: "c5-sci-electricity-conductor",
    topic: "Electricity",
    question: "Which material allows electricity to pass through it easily (conductor)?",
    options: ["Rubber", "Copper wire", "Plastic", "Dry wood"],
    correctIndex: 1,
    explanation: "Metals like copper are good conductors of electricity.",
    order: 2,
  },
  {
    subjectName: "General Science",
    slug: "c5-sci-light-source",
    topic: "Light & Energy",
    question: "What is the main natural source of light and heat for Earth?",
    options: ["The Moon", "The Sun", "Street lamps", "Mirrors"],
    correctIndex: 1,
    explanation: "The Sun produces its own light and warms the Earth.",
    order: 3,
  },
  {
    subjectName: "General Science",
    slug: "c5-sci-space-planet",
    topic: "Solar System",
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Earth", "Mars", "Jupiter"],
    correctIndex: 2,
    explanation: "Mars looks reddish because of iron oxide (rust) on its surface.",
    order: 4,
  },

  // Social Studies (4)
  {
    subjectName: "Social Studies",
    slug: "c5-sst-geo-mountain",
    topic: "Pakistan Geography",
    question: "Which is the highest mountain peak in Pakistan?",
    options: ["Nanga Parbat", "K2", "Tirich Mir", "Mount Everest"],
    correctIndex: 1,
    explanation: "K2 (8,611 m) is the highest peak in Pakistan and second highest in the world.",
    order: 1,
  },
  {
    subjectName: "Social Studies",
    slug: "c5-sst-geo-river",
    topic: "Pakistan Geography",
    question: "Which is the longest river flowing through Pakistan?",
    options: ["River Ravi", "River Jhelum", "River Indus", "River Chenab"],
    correctIndex: 2,
    explanation: "The Indus River flows from the north to the Arabian Sea.",
    order: 2,
  },
  {
    subjectName: "Social Studies",
    slug: "c5-sst-hist-founder",
    topic: "History",
    question: "Who is the founder of Pakistan (Quaid-e-Azam)?",
    options: ["Allama Iqbal", "Muhammad Ali Jinnah", "Liaquat Ali Khan", "Sir Syed Ahmad Khan"],
    correctIndex: 1,
    explanation: "Quaid-e-Azam Muhammad Ali Jinnah led the movement for Pakistan.",
    order: 3,
  },
  {
    subjectName: "Social Studies",
    slug: "c5-sst-citizenship-duty",
    topic: "Citizenship",
    question: "What is an important duty of a good citizen?",
    options: ["Littering in parks", "Following laws and respecting others", "Breaking traffic rules", "Wasting water"],
    correctIndex: 1,
    explanation: "Good citizens obey laws, keep public places clean, and respect everyone.",
    order: 4,
  },

  // Islamiat (4)
  {
    subjectName: "Islamiat",
    slug: "c5-isl-seerah-city",
    topic: "Seerah",
    question: "In which city was Prophet Muhammad (peace be upon him) born?",
    options: ["Madinah", "Makkah", "Taif", "Jerusalem"],
    correctIndex: 1,
    explanation: "The Prophet (peace be upon him) was born in Makkah.",
    order: 1,
  },
  {
    subjectName: "Islamiat",
    slug: "c5-isl-worship-ramadan",
    topic: "Worship & Pillars",
    question: "In which Islamic month is fasting (Sawm) obligatory?",
    options: ["Muharram", "Safar", "Ramadan", "Shawwal"],
    correctIndex: 2,
    explanation: "Muslims fast from dawn to sunset during the month of Ramadan.",
    order: 2,
  },
  {
    subjectName: "Islamiat",
    slug: "c5-isl-ethics-trust",
    topic: "Islamic Ethics",
    question: "Why was the Prophet (peace be upon him) called Al-Amin?",
    options: ["Because he was wealthy", "Because he was trustworthy and honest", "Because he was a traveler", "Because he was a poet"],
    correctIndex: 1,
    explanation: "Al-Amin means 'The Trustworthy'.",
    order: 3,
  },
  {
    subjectName: "Islamiat",
    slug: "c5-isl-worship-zakah",
    topic: "Worship & Pillars",
    question: "What is the main purpose of Zakah in Islam?",
    options: ["Building tall towers", "Helping poor and needy people", "Buying luxury items", "Traveling for fun"],
    correctIndex: 1,
    explanation: "Zakah purifies wealth and supports those in need.",
    order: 4,
  },

  // Nazra Quran (4)
  {
    subjectName: "Nazra Quran",
    slug: "c5-nazra-tajweed-harakat",
    topic: "Tajweed Basics",
    question: "Which short vowel mark (harkat) is placed BELOW an Arabic letter for an 'ee' sound?",
    options: ["Fatha (Zabar)", "Kasra (Zair)", "Damma (Pesh)", "Sukoon (Jazam)"],
    correctIndex: 1,
    explanation: "Kasra (Zair) sits below the letter and makes a short 'i / ee' sound.",
    language: "ar-SA",
    order: 1,
  },
  {
    subjectName: "Nazra Quran",
    slug: "c5-nazra-tajweed-damma",
    topic: "Tajweed Basics",
    question: "Which mark gives a letter a short 'u / oo' sound?",
    options: ["Fatha (Zabar)", "Kasra (Zair)", "Damma (Pesh)", "Shaddah (Tashdeed)"],
    correctIndex: 2,
    explanation: "Damma (Pesh) sits above the letter and gives a short 'u' sound.",
    language: "ar-SA",
    order: 2,
  },
  {
    subjectName: "Nazra Quran",
    slug: "c5-nazra-surah-count",
    topic: "Quran Facts",
    question: "How many Surahs (chapters) are in the Holy Quran?",
    options: ["30", "99", "114", "124"],
    correctIndex: 2,
    explanation: "The Holy Quran contains 114 Surahs and 30 Juz (Paras).",
    order: 3,
  },
  {
    subjectName: "Nazra Quran",
    slug: "c5-nazra-surah-opening",
    topic: "Quran Facts",
    question: "Which Surah is the very first Surah of the Holy Quran?",
    options: ["Surah Al-Baqarah", "Surah Al-Fatihah", "Surah Yaseen", "Surah An-Nas"],
    correctIndex: 1,
    explanation: "Surah Al-Fatihah ('The Opening') is the first Surah.",
    order: 4,
  },
];

async function main() {
  console.log("Seeding Class 5 subjects + 28 Full-Syllabus Revision Questions...");

  const class5 = await prisma.schoolClass.findUnique({ where: { grade: 5 } });
  if (!class5) {
    throw new Error("Class 5 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  for (const s of EXTRA_CLASS5_SUBJECTS) {
    await prisma.schoolSubject.upsert({
      where: { code: s.code },
      update: { name: s.name, description: s.description, isActive: true, isCompulsory: true, order: s.order },
      create: {
        code: s.code,
        name: s.name,
        description: s.description,
        classId: class5.id,
        isCompulsory: true,
        isActive: true,
        order: s.order,
      },
    });
  }

  const subjects = await prisma.schoolSubject.findMany({
    where: { classId: class5.id, isActive: true },
  });
  const byName = new Map(subjects.map((s) => [s.name, s]));

  let count = 0;
  for (const q of QUESTIONS) {
    const subject = byName.get(q.subjectName);
    if (!subject) {
      console.warn(`Skipping missing Class 5 subject: ${q.subjectName}`);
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

  console.log(`Seed complete: Class 5 now has all 7 requested subjects and ${count} revision test questions.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 5:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

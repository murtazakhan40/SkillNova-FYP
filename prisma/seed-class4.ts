import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const EXTRA_CLASS4_SUBJECTS = [
  {
    code: "C4_GENERAL_SCIENCE",
    name: "General Science",
    description: "Living things, matter, energy, forces, and the solar system for Class 4.",
    order: 4,
  },
  {
    code: "C4_SOCIAL_STUDIES",
    name: "Social Studies",
    description: "History, geography, citizenship, and culture of Pakistan for Class 4.",
    order: 5,
  },
  {
    code: "C4_NAZRA_QURAN",
    name: "Nazra Quran",
    description: "Fluent Quran recitation with basic Tajweed rules for Class 4.",
    order: 7,
  },
];

const MATH_PROBLEMS = [
  {
    slug: "c4-math-add-carrying",
    topic: "Addition",
    title: "Add 3-Digit Numbers (with Carrying)",
    question: "What is 348 + 235 ?",
    answer: "583",
    answerHint: "Start from the ones column and carry the 1 to the tens column.",
    difficulty: "Easy",
    order: 1,
    steps: [
      { title: "Step 1: Add the ones", detail: "8 plus 5 equals 13. Write down 3 and carry 1 to the tens.", equation: "8 + 5 = 13 (write 3, carry 1)" },
      { title: "Step 2: Add the tens", detail: "4 plus 3 plus the carried 1 equals 8.", equation: "4 + 3 + 1 = 8" },
      { title: "Step 3: Add the hundreds", detail: "3 plus 2 equals 5.", equation: "3 + 2 = 5" },
      { title: "Final Answer", detail: "Put the digits together: 5 hundreds, 8 tens, 3 ones.", equation: "348 + 235 = 583" },
    ],
  },
  {
    slug: "c4-math-sub-borrowing",
    topic: "Subtraction",
    title: "Subtract 3-Digit Numbers (with Borrowing)",
    question: "What is 724 − 386 ?",
    answer: "338",
    answerHint: "Borrow 1 ten so 4 becomes 14, then borrow 1 hundred for the tens column.",
    difficulty: "Medium",
    order: 2,
    steps: [
      { title: "Step 1: Subtract the ones", detail: "We cannot subtract 6 from 4, so borrow 1 ten from 2 (2 becomes 1, 4 becomes 14).", equation: "14 − 6 = 8" },
      { title: "Step 2: Subtract the tens", detail: "We cannot subtract 8 from 1, so borrow 1 hundred from 7 (7 becomes 6, 1 becomes 11).", equation: "11 − 8 = 3" },
      { title: "Step 3: Subtract the hundreds", detail: "Now subtract 3 from 6.", equation: "6 − 3 = 3" },
      { title: "Final Answer", detail: "Combine the digits from left to right.", equation: "724 − 386 = 338" },
    ],
  },
  {
    slug: "c4-math-multiply-2by1",
    topic: "Multiplication",
    title: "Multiply 2-Digit by 1-Digit",
    question: "What is 24 × 6 ?",
    answer: "144",
    answerHint: "Split 24 into 20 + 4, multiply each part by 6, then add.",
    difficulty: "Easy",
    order: 3,
    steps: [
      { title: "Step 1: Split 24 into tens and ones", detail: "Break 24 into easier numbers.", equation: "24 = 20 + 4" },
      { title: "Step 2: Multiply each part by 6", detail: "Multiply the tens and ones separately.", equation: "20 × 6 = 120   |   4 × 6 = 24" },
      { title: "Step 3: Add both products", detail: "Add 120 and 24 together.", equation: "120 + 24 = 144" },
    ],
  },
  {
    slug: "c4-math-division-basic",
    topic: "Division",
    title: "Long Division Step-by-Step",
    question: "What is 96 ÷ 4 ?",
    answer: "24",
    answerHint: "First divide 9 tens by 4, bring down the 6 ones, then divide 16 by 4.",
    difficulty: "Medium",
    order: 4,
    steps: [
      { title: "Step 1: Divide the tens", detail: "How many 4s fit into 9? Two 4s make 8, with remainder 1.", equation: "9 ÷ 4 = 2 (remainder 1)" },
      { title: "Step 2: Bring down the 6", detail: "Put the 6 next to remainder 1 to make 16.", equation: "10 + 6 = 16" },
      { title: "Step 3: Divide 16 by 4", detail: "Four 4s make exactly 16.", equation: "16 ÷ 4 = 4" },
      { title: "Final Answer", detail: "Put 2 tens and 4 ones together.", equation: "96 ÷ 4 = 24" },
    ],
  },
  {
    slug: "c4-math-fractions-like",
    topic: "Fractions",
    title: "Add Like Fractions",
    question: "What is 1/4 + 2/4 ? (Write like 3/4)",
    answer: "3/4",
    answerHint: "When denominators match, add only the top numbers (numerators).",
    difficulty: "Easy",
    order: 5,
    steps: [
      { title: "Step 1: Check the bottom numbers", detail: "Both fractions have the same denominator (4).", equation: "Denominator = 4" },
      { title: "Step 2: Add the top numbers", detail: "Add 1 plus 2.", equation: "1 + 2 = 3" },
      { title: "Step 3: Keep the same denominator", detail: "Place 3 over 4.", equation: "1/4 + 2/4 = 3/4" },
    ],
  },
  {
    slug: "c4-math-geometry-perimeter",
    topic: "Geometry",
    title: "Perimeter of a Rectangle",
    question: "A rectangle has length 8 cm and width 5 cm. What is its perimeter (in cm)?",
    answer: "26",
    answerHint: "Perimeter = 2 × (length + width).",
    difficulty: "Medium",
    order: 6,
    steps: [
      { title: "Step 1: Add length and width", detail: "Add the two different sides.", equation: "8 + 5 = 13 cm" },
      { title: "Step 2: Double the sum", detail: "A rectangle has 2 lengths and 2 widths, so multiply by 2.", equation: "2 × 13 = 26 cm" },
    ],
  },
  {
    slug: "c4-math-word-library",
    topic: "Word Problems",
    title: "Books in the School Library",
    question: "A library shelf has 125 English books and 89 Urdu books. How many books are there in total?",
    answer: "214",
    answerHint: "Total means add both numbers together.",
    difficulty: "Easy",
    order: 7,
    steps: [
      { title: "Step 1: Find what we know", detail: "English books = 125, Urdu books = 89.", equation: "125 + 89" },
      { title: "Step 2: Add the ones", detail: "5 + 9 = 14 (write 4, carry 1).", equation: "5 + 9 = 14" },
      { title: "Step 3: Add tens and hundreds", detail: "2 + 8 + 1 = 11 (write 1, carry 1), then 1 + 1 = 2.", equation: "125 + 89 = 214 books" },
    ],
  },
  {
    slug: "c4-math-word-pencils",
    topic: "Word Problems",
    title: "Sharing Pencils Equally",
    question: "A teacher shares 84 pencils equally among 7 students. How many pencils does each student get?",
    answer: "12",
    answerHint: "Sharing equally means divide 84 by 7.",
    difficulty: "Medium",
    order: 8,
    steps: [
      { title: "Step 1: Choose the operation", detail: "Equal sharing means division.", equation: "84 ÷ 7" },
      { title: "Step 2: Split 84 into multiples of 7", detail: "70 is 10 × 7, and 14 is 2 × 7.", equation: "84 = 70 + 14" },
      { title: "Step 3: Divide and add", detail: "10 + 2 equals 12 pencils for each student.", equation: "84 ÷ 7 = 12" },
    ],
  },
];

async function main() {
  console.log("Seeding Class 4 missing subjects + 8 Step-by-Step Math Practice Problems...");

  const class4 = await prisma.schoolClass.findUnique({ where: { grade: 4 } });
  if (!class4) {
    throw new Error("Class 4 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  for (const s of EXTRA_CLASS4_SUBJECTS) {
    await prisma.schoolSubject.upsert({
      where: { code: s.code },
      update: { name: s.name, description: s.description, isActive: true, isCompulsory: true, order: s.order },
      create: {
        code: s.code,
        name: s.name,
        description: s.description,
        classId: class4.id,
        isCompulsory: true,
        isActive: true,
        order: s.order,
      },
    });
  }

  const mathSubject = await prisma.schoolSubject.findFirst({
    where: { classId: class4.id, name: "Mathematics", isActive: true },
  });
  if (!mathSubject) {
    throw new Error("Class 4 Mathematics subject not found.");
  }

  let count = 0;
  for (const p of MATH_PROBLEMS) {
    const stepsJson = JSON.stringify(p.steps);
    await prisma.mathPracticeProblem.upsert({
      where: { slug: p.slug },
      update: {
        topic: p.topic,
        title: p.title,
        question: p.question,
        stepsJson,
        answer: p.answer,
        answerHint: p.answerHint,
        difficulty: p.difficulty,
        order: p.order,
        isActive: true,
        subjectId: mathSubject.id,
      },
      create: {
        slug: p.slug,
        topic: p.topic,
        title: p.title,
        question: p.question,
        stepsJson,
        answer: p.answer,
        answerHint: p.answerHint,
        difficulty: p.difficulty,
        order: p.order,
        isActive: true,
        subjectId: mathSubject.id,
      },
    });
    count += 1;
  }

  console.log(`Seed complete: Class 4 now has all 7 requested subjects and ${count} step-by-step math problems.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 4:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedActivity {
  slug: string;
  type: "MATCHING" | "TAP_ANSWER";
  title: string;
  prompt: string;
  language: "en-US" | "ur-PK" | "ar-SA";
  order: number;
  payload: Record<string, unknown>;
}

const ACTIVITIES_BY_SUBJECT: Record<string, SeedActivity[]> = {
  English: [
    {
      slug: "c2-eng-match-words",
      type: "MATCHING",
      title: "Match Words & Pictures",
      prompt: "Tap a word on the left, then tap its matching picture on the right!",
      language: "en-US",
      order: 1,
      payload: {
        pairs: [
          { id: "book", left: "Book", right: "📘 Book you read" },
          { id: "sun", left: "Sun", right: "☀️ Shines in the day" },
          { id: "tree", left: "Tree", right: "🌳 Gives us shade" },
          { id: "fish", left: "Fish", right: "🐟 Swims in water" },
        ],
      },
    },
    {
      slug: "c2-eng-tap-vowel",
      type: "TAP_ANSWER",
      title: "Find the Vowel",
      prompt: "Which letter is a vowel?",
      language: "en-US",
      order: 2,
      payload: {
        emoji: "🔤",
        question: "Tap the letter that is a VOWEL (A, E, I, O, U):",
        options: ["B", "E", "T", "M"],
        correctIndex: 1,
        hint: "The five vowels are A, E, I, O, and U.",
      },
    },
    {
      slug: "c2-eng-tap-plural",
      type: "TAP_ANSWER",
      title: "One & Many (Plural)",
      prompt: "Tap the plural of 'cat'.",
      language: "en-US",
      order: 3,
      payload: {
        emoji: "🐱",
        question: "What is the plural of one 'cat'?",
        options: ["cates", "cats", "catz", "cat"],
        correctIndex: 1,
        hint: "We usually add 's' at the end to make it more than one.",
      },
    },
  ],
  Urdu: [
    {
      slug: "c2-urd-match-words",
      type: "MATCHING",
      title: "الفاظ کو تصاویر سے ملائیں",
      prompt: "بائیں جانب لفظ پر ٹیپ کریں اور دائیں جانب اس کی درست تصویر چنیں!",
      language: "ur-PK",
      order: 1,
      payload: {
        pairs: [
          { id: "chand", left: "چاند", right: "🌙 رات کو چمکتا ہے" },
          { id: "phool", left: "پھول", right: "🌸 خوشبو دیتا ہے" },
          { id: "kitab", left: "کتاب", right: "📚 ہم پڑھتے ہیں" },
          { id: "pani", left: "پانی", right: "💧 ہم پیتے ہیں" },
        ],
      },
    },
    {
      slug: "c2-urd-tap-opposite",
      type: "TAP_ANSWER",
      title: "الٹ الفاظ (Opposites)",
      prompt: "دن کا الٹ لفظ کون سا ہے؟",
      language: "ur-PK",
      order: 2,
      payload: {
        emoji: "🌙",
        question: "لفظ «دن» کا الٹ کیا ہے؟",
        options: ["صبح", "رات", "دھوپ", "گرمی"],
        correctIndex: 1,
        hint: "جب سورج ڈوب جاتا ہے تو کیا ہوتا ہے؟",
      },
    },
    {
      slug: "c2-urd-tap-letter",
      type: "TAP_ANSWER",
      title: "درست پہلا حرف چنیں",
      prompt: "«ستارہ» کس حرف سے شروع ہوتا ہے؟",
      language: "ur-PK",
      order: 3,
      payload: {
        emoji: "⭐",
        question: "لفظ «ستارہ» کا پہلا حرف کون سا ہے؟",
        options: ["ش", "س", "ص", "ز"],
        correctIndex: 1,
        hint: "س کے کوئی نقطے نہیں ہوتے۔",
      },
    },
  ],
  Mathematics: [
    {
      slug: "c2-math-match-addition",
      type: "MATCHING",
      title: "Match Addition Sums",
      prompt: "Tap each sum on the left and match it with its answer on the right!",
      language: "en-US",
      order: 1,
      payload: {
        pairs: [
          { id: "sum5", left: "2 + 3", right: "5" },
          { id: "sum8", left: "4 + 4", right: "8" },
          { id: "sum10", left: "6 + 4", right: "10" },
          { id: "sum9", left: "7 + 2", right: "9" },
        ],
      },
    },
    {
      slug: "c2-math-tap-even",
      type: "TAP_ANSWER",
      title: "Find the Even Number",
      prompt: "Tap the even number.",
      language: "en-US",
      order: 2,
      payload: {
        emoji: "🔢",
        question: "Which of these is an EVEN number?",
        options: ["3", "5", "8", "9"],
        correctIndex: 2,
        hint: "Even numbers can be shared into 2 equal groups (2, 4, 6, 8, 10).",
      },
    },
    {
      slug: "c2-math-tap-subtract",
      type: "TAP_ANSWER",
      title: "Quick Subtraction",
      prompt: "Solve 10 - 4.",
      language: "en-US",
      order: 3,
      payload: {
        emoji: "➖",
        question: "What is 10 − 4 ?",
        options: ["5", "6", "7", "4"],
        correctIndex: 1,
        hint: "Start at 10 and count backwards 4 steps.",
      },
    },
  ],
  "General Knowledge": [
    {
      slug: "c2-gk-match-homes",
      type: "MATCHING",
      title: "Match Animals & Homes",
      prompt: "Match each animal with where it lives!",
      language: "en-US",
      order: 1,
      payload: {
        pairs: [
          { id: "bird", left: "🐦 Bird", right: "Nest" },
          { id: "bee", left: "🐝 Bee", right: "Hive" },
          { id: "fish", left: "🐟 Fish", right: "Water / Pond" },
          { id: "lion", left: "🦁 Lion", right: "Den" },
        ],
      },
    },
    {
      slug: "c2-gk-tap-capital",
      type: "TAP_ANSWER",
      title: "Capital of Pakistan",
      prompt: "Tap the capital city of Pakistan.",
      language: "en-US",
      order: 2,
      payload: {
        emoji: "🇵🇰",
        question: "What is the capital city of Pakistan?",
        options: ["Lahore", "Karachi", "Islamabad", "Peshawar"],
        correctIndex: 2,
        hint: "It is a green city near the Margalla Hills.",
      },
    },
    {
      slug: "c2-gk-tap-season",
      type: "TAP_ANSWER",
      title: "Seasons of the Year",
      prompt: "Tap the coldest season.",
      language: "en-US",
      order: 3,
      payload: {
        emoji: "❄️",
        question: "In which season do we wear warm jackets and sweaters?",
        options: ["Summer", "Winter", "Spring", "Autumn"],
        correctIndex: 1,
        hint: "This season brings cold days and sometimes snow.",
      },
    },
  ],
  Islamiat: [
    {
      slug: "c2-isl-match-phrases",
      type: "MATCHING",
      title: "Match Islamic Phrases",
      prompt: "Match each blessed phrase with its meaning!",
      language: "en-US",
      order: 1,
      payload: {
        pairs: [
          { id: "bismillah", left: "Bismillah", right: "In the name of Allah" },
          { id: "alhamd", left: "Alhamdulillah", right: "All praise be to Allah" },
          { id: "salam", left: "Assalamu Alaikum", right: "Peace be upon you" },
          { id: "inshallah", left: "InshaAllah", right: "If Allah wills" },
        ],
      },
    },
    {
      slug: "c2-isl-tap-pillar",
      type: "TAP_ANSWER",
      title: "Daily Prayers (Salah)",
      prompt: "Tap how many daily prayers are obligatory.",
      language: "en-US",
      order: 2,
      payload: {
        emoji: "🕌",
        question: "How many obligatory prayers (Salah) do Muslims offer each day?",
        options: ["3", "4", "5", "6"],
        correctIndex: 2,
        hint: "Fajr, Zuhr, Asr, Maghrib, and Isha.",
      },
    },
    {
      slug: "c2-isl-tap-honesty",
      type: "TAP_ANSWER",
      title: "Good Character",
      prompt: "What does Islam teach us to always speak?",
      language: "en-US",
      order: 3,
      payload: {
        emoji: "💚",
        question: "A good Muslim always speaks the...",
        options: ["Truth", "Lie", "Angry words", "Rude words"],
        correctIndex: 0,
        hint: "Prophet Muhammad (peace be upon him) was called As-Sadiq.",
      },
    },
  ],
  "Nazra Quran": [
    {
      slug: "c2-nazra-match-surahs",
      type: "MATCHING",
      title: "Match Surah & First Verse",
      prompt: "Match each short Surah with its opening verse!",
      language: "ar-SA",
      order: 1,
      payload: {
        pairs: [
          { id: "fatihah", left: "Surah Al-Fatihah", right: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" },
          { id: "ikhlas", left: "Surah Al-Ikhlas", right: "قُلْ هُوَ اللَّهُ أَحَدٌ" },
          { id: "falaq", left: "Surah Al-Falaq", right: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ" },
          { id: "nas", left: "Surah An-Nas", right: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ" },
        ],
      },
    },
    {
      slug: "c2-nazra-tap-dots",
      type: "TAP_ANSWER",
      title: "Count the Dots (Nuqta)",
      prompt: "Which Arabic letter has THREE dots on top?",
      language: "ar-SA",
      order: 2,
      payload: {
        emoji: "📖",
        question: "Which Arabic letter has 3 dots on top?",
        options: ["ب", "ت", "ث", "ن"],
        correctIndex: 2,
        hint: "Baa has 1 below, Taa has 2 on top, Thaa has 3 on top.",
      },
    },
    {
      slug: "c2-nazra-tap-oneness",
      type: "TAP_ANSWER",
      title: "Surah About Oneness of Allah",
      prompt: "Tap the Surah that begins with Qul Huwa Allahu Ahad.",
      language: "ar-SA",
      order: 3,
      payload: {
        emoji: "✨",
        question: "Which Surah begins with «قُلْ هُوَ اللَّهُ أَحَدٌ»?",
        options: ["Al-Fatihah", "Al-Ikhlas", "Al-Kawthar", "Al-Asr"],
        correctIndex: 1,
        hint: "It has 4 short verses about Allah being One.",
      },
    },
  ],
};

async function main() {
  console.log("Seeding Class 2 Nazra Quran + 18 Interactive Activities...");

  const class2 = await prisma.schoolClass.findUnique({ where: { grade: 2 } });
  if (!class2) {
    throw new Error("Class 2 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  // Ensure Class 2 has Nazra Quran just like Class 1 (safe upsert, zero deletes)
  await prisma.schoolSubject.upsert({
    where: { code: "C2_NAZRA_QURAN" },
    update: { name: "Nazra Quran", isActive: true, isCompulsory: true, order: 6 },
    create: {
      name: "Nazra Quran",
      code: "C2_NAZRA_QURAN",
      description: "Qaida revision and short Surah recitation for Class 2.",
      classId: class2.id,
      isCompulsory: true,
      isActive: true,
      order: 6,
    },
  });

  const subjects = await prisma.schoolSubject.findMany({
    where: { classId: class2.id, isActive: true },
  });
  const byName = new Map(subjects.map((s) => [s.name, s]));

  let count = 0;
  for (const [subjectName, activities] of Object.entries(ACTIVITIES_BY_SUBJECT)) {
    const subject = byName.get(subjectName);
    if (!subject) {
      console.warn(`Skipping missing Class 2 subject: ${subjectName}`);
      continue;
    }

    for (const act of activities) {
      const payloadJson = JSON.stringify(act.payload);
      await prisma.primaryActivity.upsert({
        where: { slug: act.slug },
        update: {
          type: act.type,
          title: act.title,
          prompt: act.prompt,
          language: act.language,
          payloadJson,
          order: act.order,
          isActive: true,
          subjectId: subject.id,
        },
        create: {
          slug: act.slug,
          type: act.type,
          title: act.title,
          prompt: act.prompt,
          language: act.language,
          payloadJson,
          order: act.order,
          isActive: true,
          subjectId: subject.id,
        },
      });
      count += 1;
    }
  }

  console.log(`Seed complete: Class 2 now has 6 subjects and ${count} interactive activities.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 2 activities:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

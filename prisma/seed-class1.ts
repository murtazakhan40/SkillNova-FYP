import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedLesson {
  slug: string;
  title: string;
  titleNative?: string;
  description: string;
  visualEmoji: string;
  audioText: string;
  language: "en-US" | "ur-PK" | "ar-SA";
  cardTheme: "blue" | "orange" | "emerald" | "purple" | "amber" | "teal";
  order: number;
}

const LESSONS_BY_SUBJECT: Record<string, SeedLesson[]> = {
  English: [
    {
      slug: "c1-eng-apple",
      title: "A is for Apple",
      titleNative: "A a",
      description: "Apple is a red, sweet fruit. Say A, a, Apple!",
      visualEmoji: "🍎",
      audioText: "A is for Apple. A, a, Apple. An apple is a sweet red fruit.",
      language: "en-US",
      cardTheme: "orange",
      order: 1,
    },
    {
      slug: "c1-eng-ball",
      title: "B is for Ball",
      titleNative: "B b",
      description: "We play football and catch with a round ball. Say B, b, Ball!",
      visualEmoji: "⚽",
      audioText: "B is for Ball. B, b, Ball. A ball is round and fun to play with.",
      language: "en-US",
      cardTheme: "blue",
      order: 2,
    },
    {
      slug: "c1-eng-cat",
      title: "C is for Cat",
      titleNative: "C c",
      description: "A cat is a soft pet that says meow. Say C, c, Cat!",
      visualEmoji: "🐱",
      audioText: "C is for Cat. C, c, Cat. A little cat says meow.",
      language: "en-US",
      cardTheme: "amber",
      order: 3,
    },
    {
      slug: "c1-eng-duck",
      title: "D is for Duck",
      titleNative: "D d",
      description: "A yellow duck swims in the pond and says quack. Say D, d, Duck!",
      visualEmoji: "🦆",
      audioText: "D is for Duck. D, d, Duck. The duck swims happily in the water.",
      language: "en-US",
      cardTheme: "teal",
      order: 4,
    },
  ],
  Urdu: [
    {
      slug: "c1-urd-alif-anaar",
      title: "Alif se Anaar",
      titleNative: "ا سے انار",
      description: "انار ایک میٹھا اور لال پھل ہے۔",
      visualEmoji: "🍎",
      audioText: "الف سے انار۔ انار ایک میٹھا پھل ہے۔",
      language: "ur-PK",
      cardTheme: "emerald",
      order: 1,
    },
    {
      slug: "c1-urd-bay-bakri",
      title: "Bay se Bakri",
      titleNative: "ب سے بکری",
      description: "بکری گھاس کھاتی ہے اور ہمیں دودھ دیتی ہے۔",
      visualEmoji: "🐐",
      audioText: "ب سے بکری۔ بکری ایک پیارا جانور ہے۔",
      language: "ur-PK",
      cardTheme: "amber",
      order: 2,
    },
    {
      slug: "c1-urd-pay-patta",
      title: "Pay se Patta",
      titleNative: "پ سے پتہ",
      description: "درخت کا پتہ سبز رنگ کا ہوتا ہے۔",
      visualEmoji: "🍃",
      audioText: "پ سے پتہ۔ پتہ ہرے رنگ کا ہوتا ہے۔",
      language: "ur-PK",
      cardTheme: "teal",
      order: 3,
    },
    {
      slug: "c1-urd-tay-titli",
      title: "Tay se Titli",
      titleNative: "ت سے تتلی",
      description: "تتلی رنگ برنگی ہوتی ہے اور پھولوں پر بیٹھتی ہے۔",
      visualEmoji: "🦋",
      audioText: "ت سے تتلی۔ تتلی بہت خوبصورت ہوتی ہے۔",
      language: "ur-PK",
      cardTheme: "purple",
      order: 4,
    },
  ],
  Mathematics: [
    {
      slug: "c1-math-one",
      title: "Number 1 — One Star",
      titleNative: "1 • ایک",
      description: "Count one bright star in the sky. One means a single thing.",
      visualEmoji: "⭐",
      audioText: "Number one. One bright star. Count with me: one!",
      language: "en-US",
      cardTheme: "amber",
      order: 1,
    },
    {
      slug: "c1-math-two",
      title: "Number 2 — Two Mangoes",
      titleNative: "2 • دو",
      description: "Count two sweet mangoes. One, two!",
      visualEmoji: "🥭🥭",
      audioText: "Number two. Two sweet mangoes. Count with me: one, two!",
      language: "en-US",
      cardTheme: "orange",
      order: 2,
    },
    {
      slug: "c1-math-three",
      title: "Number 3 — Three Pencils",
      titleNative: "3 • تین",
      description: "Count three colorful pencils. One, two, three!",
      visualEmoji: "✏️✏️✏️",
      audioText: "Number three. Three pencils. Count with me: one, two, three!",
      language: "en-US",
      cardTheme: "blue",
      order: 3,
    },
    {
      slug: "c1-math-circle",
      title: "Shapes — Circle",
      titleNative: "دائرہ",
      description: "A circle is completely round with zero corners, just like the sun and a clock.",
      visualEmoji: "🟠",
      audioText: "This shape is a circle. A circle is round with no corners, like the sun.",
      language: "en-US",
      cardTheme: "purple",
      order: 4,
    },
  ],
  "General Knowledge": [
    {
      slug: "c1-gk-senses",
      title: "My Eyes & Ears",
      titleNative: "آنکھیں اور کان",
      description: "We see the world with our eyes and listen to sounds with our ears.",
      visualEmoji: "👀",
      audioText: "We have two eyes to see and two ears to hear sounds around us.",
      language: "en-US",
      cardTheme: "blue",
      order: 1,
    },
    {
      slug: "c1-gk-fruits",
      title: "Healthy Fruits",
      titleNative: "صحت مند پھل",
      description: "Apples, bananas, and oranges help us grow strong and healthy.",
      visualEmoji: "🍇",
      audioText: "Fruits like apples, bananas, and oranges give us energy and keep us healthy.",
      language: "en-US",
      cardTheme: "emerald",
      order: 2,
    },
    {
      slug: "c1-gk-pakistan",
      title: "Our Country Pakistan",
      titleNative: "ہمارا پیارا پاکستان",
      description: "Pakistan is our homeland. Its flag is green and white with a crescent and star.",
      visualEmoji: "🇵🇰",
      audioText: "Our country is Pakistan. The flag of Pakistan is green and white with a crescent and a star.",
      language: "en-US",
      cardTheme: "teal",
      order: 3,
    },
    {
      slug: "c1-gk-habits",
      title: "Good Morning Habits",
      titleNative: "اچھی عادات",
      description: "Brush your teeth, wash your hands, eat breakfast, and greet your parents with a smile.",
      visualEmoji: "🪥",
      audioText: "Good morning habits: brush your teeth, wash your hands, eat breakfast, and smile at your parents.",
      language: "en-US",
      cardTheme: "orange",
      order: 4,
    },
  ],
  Islamiat: [
    {
      slug: "c1-isl-bismillah",
      title: "Say Bismillah",
      titleNative: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      description: "Before eating, studying, or starting any good work, we say Bismillah.",
      visualEmoji: "🤲",
      audioText: "Bismillah hir Rahman nir Raheem. In the name of Allah, the Most Gracious, the Most Merciful.",
      language: "ar-SA",
      cardTheme: "emerald",
      order: 1,
    },
    {
      slug: "c1-isl-salam",
      title: "Greeting with Salam",
      titleNative: "السَّلَامُ عَلَيْكُمْ",
      description: "When we meet Muslims, we smile and say Assalamu Alaikum — peace be upon you.",
      visualEmoji: "🌟",
      audioText: "Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Peace be upon you.",
      language: "ar-SA",
      cardTheme: "teal",
      order: 2,
    },
    {
      slug: "c1-isl-alhamdulillah",
      title: "Saying Alhamdulillah",
      titleNative: "الْحَمْدُ لِلَّهِ",
      description: "We thank Allah for food, family, health, and learning by saying Alhamdulillah.",
      visualEmoji: "💚",
      audioText: "Alhamdulillah. All praise and thanks be to Allah.",
      language: "ar-SA",
      cardTheme: "emerald",
      order: 3,
    },
    {
      slug: "c1-isl-parents",
      title: "Respecting Parents",
      titleNative: "والدین کا ادب",
      description: "Always speak kindly to your mother and father, listen to them, and pray for them.",
      visualEmoji: "👨‍👩‍👧",
      audioText: "Islam teaches us to love, obey, and speak kindly to our parents every day.",
      language: "en-US",
      cardTheme: "amber",
      order: 4,
    },
  ],
  "Nazra Quran": [
    {
      slug: "c1-nazra-alif-baa",
      title: "Huroof: Alif & Baa",
      titleNative: "ا  ب",
      description: "Look closely at the shapes of Alif (straight line) and Baa (boat with one dot below).",
      visualEmoji: "📖",
      audioText: "أَلِفْ ... بَاءْ",
      language: "ar-SA",
      cardTheme: "teal",
      order: 1,
    },
    {
      slug: "c1-nazra-taa-thaa",
      title: "Huroof: Taa & Thaa",
      titleNative: "ت  ث",
      description: "Taa has two dots on top, and Thaa has three dots on top.",
      visualEmoji: "🌙",
      audioText: "تَاءْ ... ثَاءْ",
      language: "ar-SA",
      cardTheme: "emerald",
      order: 2,
    },
    {
      slug: "c1-nazra-fatihah",
      title: "Surah Al-Fatihah (Opening)",
      titleNative: "سُورَةُ الْفَاتِحَة",
      description: "Read the opening verses of Surah Al-Fatihah slowly and clearly with your teacher.",
      visualEmoji: "🕌",
      audioText: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ۔ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      language: "ar-SA",
      cardTheme: "amber",
      order: 3,
    },
    {
      slug: "c1-nazra-ikhlas",
      title: "Surah Al-Ikhlas",
      titleNative: "سُورَةُ الْإِخْلَاص",
      description: "Practice reciting Surah Al-Ikhlas verse by verse with clear pronunciation.",
      visualEmoji: "✨",
      audioText: "قُلْ هُوَ اللَّهُ أَحَدٌ۔ اللَّهُ الصَّمَدُ",
      language: "ar-SA",
      cardTheme: "teal",
      order: 4,
    },
  ],
};

async function main() {
  console.log("Seeding Class 1 Nazra Quran + 24 Picture-Based Audio Lessons...");

  const class1 = await prisma.schoolClass.findUnique({
    where: { grade: 1 },
  });
  if (!class1) {
    throw new Error("Class 1 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  // Ensure Nazra Quran exists in Class 1 (safe upsert, zero deletes)
  await prisma.schoolSubject.upsert({
    where: { code: "C1_NAZRA_QURAN" },
    update: {
      name: "Nazra Quran",
      isActive: true,
      isCompulsory: true,
      order: 6,
    },
    create: {
      name: "Nazra Quran",
      code: "C1_NAZRA_QURAN",
      description: "Arabic alphabet (Qaida) and short Surah recitation with audio for Class 1.",
      classId: class1.id,
      isCompulsory: true,
      isActive: true,
      order: 6,
    },
  });

  const subjects = await prisma.schoolSubject.findMany({
    where: { classId: class1.id, isActive: true },
  });
  const byName = new Map(subjects.map((s) => [s.name, s]));

  let seededCount = 0;
  for (const [subjectName, lessons] of Object.entries(LESSONS_BY_SUBJECT)) {
    const subject = byName.get(subjectName);
    if (!subject) {
      console.warn(`Skipping missing subject: ${subjectName}`);
      continue;
    }

    for (const lesson of lessons) {
      await prisma.pictureLesson.upsert({
        where: { slug: lesson.slug },
        update: {
          title: lesson.title,
          titleNative: lesson.titleNative ?? null,
          description: lesson.description,
          visualEmoji: lesson.visualEmoji,
          audioText: lesson.audioText,
          language: lesson.language,
          cardTheme: lesson.cardTheme,
          order: lesson.order,
          isActive: true,
          subjectId: subject.id,
        },
        create: {
          slug: lesson.slug,
          title: lesson.title,
          titleNative: lesson.titleNative ?? null,
          description: lesson.description,
          visualEmoji: lesson.visualEmoji,
          audioText: lesson.audioText,
          language: lesson.language,
          cardTheme: lesson.cardTheme,
          order: lesson.order,
          isActive: true,
          subjectId: subject.id,
        },
      });
      seededCount += 1;
    }
  }

  console.log(`Seed complete: Class 1 now has 6 subjects and ${seededCount} picture-based audio lessons.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 1 picture lessons:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

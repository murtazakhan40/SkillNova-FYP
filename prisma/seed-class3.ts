import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedPassage {
  slug: string;
  title: string;
  passageText: string;
  wordList: { word: string; meaning: string; pronunciation?: string }[];
  language: "en-US" | "ur-PK" | "ar-SA";
  difficulty: "Easy" | "Medium";
  emoji: string;
  order: number;
}

const PASSAGES_BY_SUBJECT: Record<string, SeedPassage[]> = {
  English: [
    {
      slug: "c3-eng-walk-in-park",
      title: "A Walk in the Park",
      passageText:
        "Every Saturday morning, Sara and her brother walk to the green park near their home. Tall trees give cool shade while colorful butterflies fly over bright flowers. They greet their neighbors with a smile and share fresh fruit on a wooden bench.",
      wordList: [
        { word: "morning", meaning: "The early part of the day", pronunciation: "MOR-ning" },
        { word: "shade", meaning: "A cool place protected from sunlight", pronunciation: "shayd" },
        { word: "butterflies", meaning: "Insects with bright colored wings", pronunciation: "BUT-er-flyz" },
        { word: "neighbors", meaning: "People who live close to your home", pronunciation: "NAY-burz" },
      ],
      language: "en-US",
      difficulty: "Easy",
      emoji: "🌳",
      order: 1,
    },
    {
      slug: "c3-eng-helping-home",
      title: "Helping at Home",
      passageText:
        "Good children always help their family. After school, Ali puts his backpack away neatly, washes his hands, and sets the table for lunch. When everyone works together, chores finish quickly and the whole home stays peaceful and happy.",
      wordList: [
        { word: "neatly", meaning: "In a clean and tidy way", pronunciation: "NEET-lee" },
        { word: "chores", meaning: "Small daily jobs around the house", pronunciation: "chawrz" },
        { word: "together", meaning: "With each other as a team", pronunciation: "tuh-GETH-er" },
        { word: "peaceful", meaning: "Calm, quiet, and friendly", pronunciation: "PEES-ful" },
      ],
      language: "en-US",
      difficulty: "Easy",
      emoji: "🏠",
      order: 2,
    },
  ],
  Urdu: [
    {
      slug: "c3-urd-hamara-watan",
      title: "ہمارا پیارا وطن",
      passageText:
        "پاکستان ہمارا پیارا وطن ہے۔ اس کے شمال میں اونچے پہاڑ، سرسبز وادیاں اور خوبصورت دریا ہیں۔ ہمارے پرچم کے دو رنگ ہیں: سبز اور سفید۔ ہمیں اپنے وطن کی صفائی اور ترقی کے لیے محنت کرنی چاہیے۔",
      wordList: [
        { word: "وطن", meaning: "اپنا ملک (Homeland)" },
        { word: "سرسبز", meaning: "ہرا بھرا (Lush green)" },
        { word: "وادیاں", meaning: "پہاڑوں کے درمیان کھلی جگہیں (Valleys)" },
        { word: "محنت", meaning: "لگن سے کام کرنا (Hard work)" },
      ],
      language: "ur-PK",
      difficulty: "Easy",
      emoji: "🇵🇰",
      order: 1,
    },
    {
      slug: "c3-urd-waqt-ki-pabandi",
      title: "وقت کی پابندی",
      passageText:
        "وقت ایک قیمتی نعمت ہے۔ جو بچے صبح سویرے جاگتے ہیں، نماز پڑھتے ہیں اور وقت پر اسکول پہنچتے ہیں، وہ ہمیشہ کامیاب ہوتے ہیں۔ گزرا ہوا وقت دوبارہ واپس نہیں آتا۔",
      wordList: [
        { word: "پابندی", meaning: "وقت کا خیال رکھنا (Punctuality)" },
        { word: "قیمتی", meaning: "بہت زیادہ اہمیت والی (Precious)" },
        { word: "نعمت", meaning: "اللہ کا عطا کردہ تحفہ (Blessing)" },
        { word: "کامیاب", meaning: "اچھی منزل پانے والا (Successful)" },
      ],
      language: "ur-PK",
      difficulty: "Medium",
      emoji: "⏰",
      order: 2,
    },
  ],
  Mathematics: [
    {
      slug: "c3-math-sharing-cookies",
      title: "Sharing Cookies Equally",
      passageText:
        "Amna baked twelve fresh cookies for her four friends. To share them fairly, she gave one cookie to each friend until none were left. Twelve divided into four equal groups gives three cookies to every friend.",
      wordList: [
        { word: "twelve", meaning: "The number 12", pronunciation: "twelv" },
        { word: "fairly", meaning: "Giving the same amount to everyone", pronunciation: "FAIR-lee" },
        { word: "divided", meaning: "Split into equal parts (÷)", pronunciation: "dih-VY-ded" },
        { word: "equal", meaning: "Exactly the same amount (=)", pronunciation: "EE-kwul" },
      ],
      language: "en-US",
      difficulty: "Easy",
      emoji: "🍪",
      order: 1,
    },
    {
      slug: "c3-math-measuring-length",
      title: "Measuring Our Classroom",
      passageText:
        "We use a ruler to measure short objects in centimeters, like a pencil or a notebook. For longer lengths, like a classroom desk or a door, we use meters. One full meter equals one hundred centimeters.",
      wordList: [
        { word: "measure", meaning: "To find out how long or tall something is", pronunciation: "MEZH-er" },
        { word: "centimeter", meaning: "A small unit of length (cm)", pronunciation: "SEN-tih-mee-ter" },
        { word: "meter", meaning: "A larger unit of length (100 cm)", pronunciation: "MEE-ter" },
        { word: "length", meaning: "Distance from one end to the other", pronunciation: "length" },
      ],
      language: "en-US",
      difficulty: "Medium",
      emoji: "📏",
      order: 2,
    },
  ],
  "General Knowledge": [
    {
      slug: "c3-gk-how-plants-grow",
      title: "How Plants Grow",
      passageText:
        "A tiny seed needs soil, water, fresh air, and warm sunlight to grow into a green plant. First, small roots push down into the soil to drink water. Then a soft stem rises upward and opens bright green leaves to make food.",
      wordList: [
        { word: "seed", meaning: "The tiny part that grows into a new plant", pronunciation: "seed" },
        { word: "roots", meaning: "Underground parts that drink water", pronunciation: "roots" },
        { word: "sunlight", meaning: "Warm light from the sun", pronunciation: "SUN-lyt" },
        { word: "stem", meaning: "The main stalk that holds leaves up", pronunciation: "stem" },
      ],
      language: "en-US",
      difficulty: "Easy",
      emoji: "🌱",
      order: 1,
    },
    {
      slug: "c3-gk-water-cycle",
      title: "The Water Cycle",
      passageText:
        "The sun warms water in rivers and oceans, turning it into invisible vapor that floats upward. High in the cool sky, the vapor turns into tiny drops and forms white clouds. When the clouds become heavy, fresh rain falls back to the earth.",
      wordList: [
        { word: "vapor", meaning: "Water turned into invisible gas", pronunciation: "VAY-per" },
        { word: "clouds", meaning: "Groups of tiny water drops in the sky", pronunciation: "klowdz" },
        { word: "oceans", meaning: "Very large bodies of salt water", pronunciation: "OH-shunz" },
        { word: "heavy", meaning: "Having a lot of weight", pronunciation: "HEV-ee" },
      ],
      language: "en-US",
      difficulty: "Medium",
      emoji: "🌧️",
      order: 2,
    },
  ],
  Islamiat: [
    {
      slug: "c3-isl-kindness-neighbors",
      title: "Kindness to Neighbors",
      passageText:
        "Islam teaches us to treat our neighbors with kindness and respect. We should greet them warmly, keep the street clean, and never disturb them with loud noise. Sharing a smile or a plate of food brings love and barakah to the whole community.",
      wordList: [
        { word: "respect", meaning: "Showing care and good manners", pronunciation: "ree-SPEKT" },
        { word: "disturb", meaning: "To bother or trouble someone", pronunciation: "dis-TURB" },
        { word: "community", meaning: "People living together in one area", pronunciation: "kuh-MYOO-nuh-tee" },
        { word: "barakah", meaning: "Blessing and goodness from Allah", pronunciation: "BAH-rah-kah" },
      ],
      language: "en-US",
      difficulty: "Easy",
      emoji: "🤝",
      order: 1,
    },
    {
      slug: "c3-isl-five-pillars",
      title: "Five Pillars of Islam",
      passageText:
        "Islam is built upon five strong pillars: Shahadah (faith in Allah and His Messenger), Salah (five daily prayers), Zakah (helping the poor), Sawm (fasting in Ramadan), and Hajj (pilgrimage to Makkah once in a lifetime if able).",
      wordList: [
        { word: "Shahadah", meaning: "Declaration of faith in one Allah" },
        { word: "Salah", meaning: "Five daily obligatory prayers" },
        { word: "Zakah", meaning: "Charity given to those in need" },
        { word: "Sawm", meaning: "Fasting during the month of Ramadan" },
        { word: "Hajj", meaning: "Sacred pilgrimage to Makkah" },
      ],
      language: "en-US",
      difficulty: "Medium",
      emoji: "🕌",
      order: 2,
    },
  ],
  "Nazra Quran": [
    {
      slug: "c3-nazra-surah-asr",
      title: "Surah Al-Asr (Time)",
      passageText:
        "وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ",
      wordList: [
        { word: "وَالْعَصْرِ", meaning: "By time (قسم ہے زمانے کی)" },
        { word: "خُسْرٍ", meaning: "Loss (نقصان میں)" },
        { word: "الصَّالِحَاتِ", meaning: "Good deeds (نیک عمل)" },
        { word: "بِالْحَقِّ", meaning: "The truth (سچائی کی تلقین)" },
        { word: "بِالصَّبْرِ", meaning: "Patience (صبر کی تلقین)" },
      ],
      language: "ar-SA",
      difficulty: "Medium",
      emoji: "📖",
      order: 1,
    },
    {
      slug: "c3-nazra-surah-kawthar",
      title: "Surah Al-Kawthar",
      passageText:
        "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ",
      wordList: [
        { word: "أَعْطَيْنَاكَ", meaning: "We have granted you (ہم نے آپ کو عطا کیا)" },
        { word: "الْكَوْثَرَ", meaning: "Abundant goodness (خیرِ کثیر / کوثر)" },
        { word: "فَصَلِّ", meaning: "So pray (پس نماز پڑھیے)" },
        { word: "لِرَبِّكَ", meaning: "To your Lord (اپنے رب کے لیے)" },
      ],
      language: "ar-SA",
      difficulty: "Easy",
      emoji: "✨",
      order: 2,
    },
  ],
};

async function main() {
  console.log("Seeding Class 3 Nazra Quran + 12 Reading Passages with Word Lists...");

  const class3 = await prisma.schoolClass.findUnique({ where: { grade: 3 } });
  if (!class3) {
    throw new Error("Class 3 not found in SchoolClass. Run prisma/seed-school.ts first.");
  }

  await prisma.schoolSubject.upsert({
    where: { code: "C3_NAZRA_QURAN" },
    update: { name: "Nazra Quran", isActive: true, isCompulsory: true, order: 6 },
    create: {
      name: "Nazra Quran",
      code: "C3_NAZRA_QURAN",
      description: "Nazra recitation of short Surahs with Arabic word meanings for Class 3.",
      classId: class3.id,
      isCompulsory: true,
      isActive: true,
      order: 6,
    },
  });

  const subjects = await prisma.schoolSubject.findMany({
    where: { classId: class3.id, isActive: true },
  });
  const byName = new Map(subjects.map((s) => [s.name, s]));

  let passageCount = 0;
  let wordCount = 0;
  for (const [subjectName, passages] of Object.entries(PASSAGES_BY_SUBJECT)) {
    const subject = byName.get(subjectName);
    if (!subject) {
      console.warn(`Skipping missing Class 3 subject: ${subjectName}`);
      continue;
    }

    for (const p of passages) {
      const wordListJson = JSON.stringify(p.wordList);
      await prisma.readingPassage.upsert({
        where: { slug: p.slug },
        update: {
          title: p.title,
          passageText: p.passageText,
          wordListJson,
          language: p.language,
          difficulty: p.difficulty,
          emoji: p.emoji,
          order: p.order,
          isActive: true,
          subjectId: subject.id,
        },
        create: {
          slug: p.slug,
          title: p.title,
          passageText: p.passageText,
          wordListJson,
          language: p.language,
          difficulty: p.difficulty,
          emoji: p.emoji,
          order: p.order,
          isActive: true,
          subjectId: subject.id,
        },
      });
      passageCount += 1;
      wordCount += p.wordList.length;
    }
  }

  console.log(`Seed complete: Class 3 now has 6 subjects, ${passageCount} reading passages, and ${wordCount} vocabulary words.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed Class 3 reading passages:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

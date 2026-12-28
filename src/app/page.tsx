import React from "react";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/course/CourseCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ChooseYourClassSection } from "@/components/home/ChooseYourClassSection";
import { HeroHeadline } from "@/components/animations/HeroHeadline";
import { HeroParticles } from "@/components/animations/HeroParticles";
import { CountUp } from "@/components/animations/CountUp";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Code,
  Brain,
  Cloud,
  Palette,
  ShieldCheck,
  Award,
  GraduationCap,
  Terminal,
  Zap,
  Video,
  PlayCircle,
  Wrench,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Laptop,
  Mail,
  Phone,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { quickDemoLogin } from "@/app/actions/auth";

export default async function HomePage() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://skillnovaacademy.com";

  // Efficient selective projections for fast, least-privilege server rendering (100% real DB data)
  const [
    totalPublishedCourses,
    onlineCount,
    recordedCount,
    practicalCount,
    totalStudents,
    featuredCourses,
    categories,
    teachers,
    schoolBoards,
    schoolClasses,
  ] = await Promise.all([
    db.course.count({ where: { published: true } }),
    db.course.count({ where: { published: true, learningType: "ONLINE" } }),
    db.course.count({ where: { published: true, learningType: "RECORDED" } }),
    db.course.count({ where: { published: true, learningType: "PRACTICAL" } }),
    db.user.count({ where: { role: "STUDENT" } }),
    db.course.findMany({
      where: { published: true },
      select: {
        id: true,
        title: true,
        slug: true,
        subtitle: true,
        price: true,
        level: true,
        learningType: true,
        thumbnail: true,
        category: { select: { name: true, slug: true } },
        instructor: { select: { name: true, avatar: true } },
        sections: {
          select: { lessons: { select: { id: true } } },
        },
        reviews: { select: { rating: true } },
      },
      take: 6,
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({
      include: {
        _count: {
          select: { courses: true },
        },
      },
    }),
    db.user.findMany({
      where: { role: "TRAINER", trainerApprovalStatus: "APPROVED" },
      select: {
        id: true,
        name: true,
        avatar: true,
        headline: true,
        bio: true,
        _count: {
          select: { coursesTaught: true },
        },
      },
      take: 4,
      orderBy: { createdAt: "asc" },
    }),
    db.educationBoard.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    db.schoolClass.findMany({
      where: { isActive: true },
      select: {
        id: true,
        grade: true,
        name: true,
        level: true,
        subjects: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            isCompulsory: true,
            boardId: true,
            studyGroup: { select: { name: true } },
          },
          orderBy: [{ order: "asc" }, { name: "asc" }],
        },
      },
      orderBy: [{ grade: "asc" }],
    }),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${appUrl}/#organization`,
        name: "SkillNova Academy",
        url: appUrl,
        logo: `${appUrl}/brand/logo.png`,
        description:
          "SkillNova Academy provides Online Live classes, Recorded Lectures, and Practical In-Person training in software development, artificial intelligence, and cloud engineering with verified credentials.",
        sameAs: ["https://github.com/murtazakhan40/SkillNova-FYP"],
      },
      {
        "@type": "WebSite",
        "@id": `${appUrl}/#website`,
        url: appUrl,
        name: "SkillNova Academy",
        publisher: {
          "@id": `${appUrl}/#organization`,
        },
      },
    ],
  };

  const learningModes = [
    {
      id: "online-live",
      badge: "Live Interactive",
      title: "Online Academy",
      subtitle: "Live Classes with Instructors",
      description:
        "Join scheduled, real-time video classes led by experienced engineers. Ask questions live, solve coding challenges together, and stay accountable with peer cohorts.",
      highlights: [
        "Real-time instructor Q&A & screen sharing",
        "Structured weekly cohort schedule",
        "Attendance tracking & live doubt clearing",
      ],
      href: "/online-courses",
      buttonLabel: `Explore Live Classes (${onlineCount})`,
      icon: Video,
      accentGradient: "from-[#FF6B00] to-[#EA580C]",
      iconBox: "bg-orange-500/15 border-orange-400/30 text-[#FF6B00]",
      badgeClass: "bg-orange-50 text-[#EA580C] border-orange-200/80",
      dotClass: "bg-emerald-500",
      showPing: true,
    },
    {
      id: "recorded",
      badge: "Self-Paced 24/7",
      title: "Recorded Lectures",
      subtitle: "Learn Anytime, Anywhere",
      description:
        "Master core computer science and modern engineering stacks at your own speed with structured HD video modules, downloadable resources, personal study notes, and quizzes.",
      highlights: [
        "Lifetime 24/7 access to structured modules",
        "Downloadable assets & private study notes",
        "Auto-graded quizzes & instant feedback",
      ],
      href: "/recorded-courses",
      buttonLabel: `Browse Recorded Courses (${recordedCount})`,
      icon: PlayCircle,
      accentGradient: "from-[#0B1B3D] to-[#1B376F]",
      iconBox: "bg-blue-500/12 border-blue-400/25 text-blue-600",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      dotClass: "bg-blue-500",
      showPing: false,
    },
    {
      id: "practical",
      badge: "In-Person Labs",
      title: "Practical Classes",
      subtitle: "Hands-On Campus & Lab Training",
      description:
        "Train face-to-face inside guided practical labs. Build production-ready capstone projects, receive direct faculty code reviews, and prepare for industry careers.",
      highlights: [
        "Guided in-person lab & project workshops",
        "Direct code review from lead faculty",
        "Verified attendance & practical evaluation",
      ],
      href: "/practical-courses",
      buttonLabel: `Explore Practical Labs (${practicalCount})`,
      icon: Wrench,
      accentGradient: "from-emerald-600 to-teal-700",
      iconBox: "bg-emerald-500/12 border-emerald-400/25 text-emerald-600",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      dotClass: "bg-emerald-500",
      showPing: false,
    },
  ];

  const admissionSteps = [
    {
      step: "01",
      title: "Create Your Account",
      description:
        "Click Apply Now and complete a quick Student or Trainer registration. Under-18 learners add parent/guardian consent securely.",
      icon: ClipboardCheck,
    },
    {
      step: "02",
      title: "Submit Application & ID",
      description:
        "For Online Live & Practical Labs, upload your CNIC or B-Form privately for admin approval. Recorded courses allow direct enrollment.",
      icon: Layers,
    },
    {
      step: "03",
      title: "Learn, Build & Pass Quizzes",
      description:
        "Follow guided modules, take notes inside the classroom, submit real project assignments, and pass course assessments.",
      icon: Laptop,
    },
    {
      step: "04",
      title: "Earn Verified Certificate",
      description:
        "Receive a tamper-proof digital diploma with QR code verification, downloadable vector PDF, and 1-click LinkedIn sharing.",
      icon: Award,
    },
  ];

  return (
    <div suppressHydrationWarning className="min-h-screen flex flex-col liquid-mesh-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      {/* ===================================================================
          1. HERO SECTION
          =================================================================== */}
      <section className="relative overflow-hidden bg-[#0B1B3D] text-white pt-14 pb-20 lg:pt-20 lg:pb-28">
        <HeroParticles particleCount={32} />

        <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-[#FF6B00]/20 blur-3xl pointer-events-none animate-pulse-glow" />
        <div
          className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-[#3B66B8]/25 blur-3xl pointer-events-none animate-pulse-glow"
          style={{ animationDelay: "2.5s" }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/20 text-[#FFA566] shadow-inner backdrop-blur-xl">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#FF6B00] animate-spin"
                  style={{ animationDuration: "12s" }}
                />
                <span>Online Live • Recorded Lectures • Practical Labs</span>
              </div>

              <HeroHeadline />

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Learn modern software engineering, AI, and cloud computing your way—through live online classes,
                self-paced recorded lectures, or hands-on practical labs—backed by verifiable digital certificates.
              </p>

              {/* Hero CTAs with prominent Apply Now */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full font-heading font-bold text-white bg-gradient-to-r from-[#FF6B00] to-[#EA580C] shadow-lg shadow-orange-500/30 border border-orange-300/40 btn-lift group"
                >
                  <Sparkles className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" />
                  <span>Apply Now</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/courses"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-heading font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-xl btn-lift group"
                >
                  <BookOpen className="w-4 h-4 text-[#FFA566]" />
                  <span>Explore Courses</span>
                </Link>
              </div>

              {/* Real Database Trust Metrics (Zero fake numbers) */}
              <div className="pt-6 grid grid-cols-3 gap-4 sm:gap-6 border-t border-white/10 text-left">
                <div>
                  <div className="text-2xl sm:text-3xl font-heading font-extrabold text-white tracking-tight">
                    <CountUp end={totalPublishedCourses} duration={1.2} />
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-0.5">Published Courses</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-heading font-extrabold text-[#FF6B00] tracking-tight">
                    <CountUp end={totalStudents} duration={1.5} />
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-0.5">Registered Students</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-heading font-extrabold text-white tracking-tight">
                    <CountUp end={teachers.length} duration={1.2} />
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-0.5">Approved Teachers</div>
                </div>
              </div>
            </div>

            {/* Right Hero Showcase */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-lg lg:max-w-none group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#FF6B00]/30 via-blue-600/25 to-[#FF6B00]/30 rounded-[30px] blur-xl opacity-75 group-hover:opacity-100 transition duration-700" />

                <div className="relative rounded-[28px] p-2 bg-white/10 border border-white/20 shadow-2xl backdrop-blur-2xl">
                  <div className="relative rounded-[22px] overflow-hidden bg-[#060E1E] border border-white/10 shadow-2xl aspect-[4/3]">
                    <Image
                      src="/students-studying.jpg"
                      alt="SkillNova Academy computer science students studying and coding collaboratively"
                      fill
                      priority
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060E1E]/90 via-[#060E1E]/20 to-transparent pointer-events-none" />

                    <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#060E1E]/75 backdrop-blur-xl border border-white/20 text-white shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="w-2 h-2 rounded-full bg-emerald-400 -ml-3" />
                      <span className="text-xs font-semibold tracking-wide">Live & Practical Cohorts</span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 z-10 p-3.5 rounded-2xl bg-[#0B1B3D]/80 backdrop-blur-xl border border-white/15 shadow-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/20 border border-[#FF6B00]/30 flex items-center justify-center text-[#FF6B00]">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white tracking-wide">SkillNova Active Labs</div>
                          <div className="text-[11px] text-slate-300">Hands-on Software & AI Engineering</div>
                        </div>
                      </div>
                      <div className="hidden sm:flex flex-col items-end">
                        <span className="text-xs font-extrabold text-[#FF6B00]">{totalPublishedCourses}</span>
                        <span className="text-[10px] text-slate-300">Live Courses</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -top-3 -right-3 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FF6B00] to-amber-500 text-white shadow-xl text-xs font-bold border border-white/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Admissions Open 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          2. EVALUATOR QUICK SWITCHER STRIP (FYP Demo Mode)
          =================================================================== */}
      <section className="relative z-20 -mt-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto liquid-glass-elevated rounded-[24px] py-3.5 px-5 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold text-slate-600">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B00] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF6B00]" />
              </span>
              <span className="uppercase tracking-wider text-[#0B1B3D] font-extrabold">FYP Demo Mode:</span>
              <span className="font-normal text-slate-500">Test platform roles with 1-click sign in:</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <form action={quickDemoLogin.bind(null, "STUDENT")}>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border border-blue-200/80 btn-lift flex items-center gap-1.5 cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student Portal</span>
                </button>
              </form>

              <form action={quickDemoLogin.bind(null, "TRAINER")}>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-700 hover:bg-orange-500/20 border border-orange-200/80 btn-lift flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Trainer Studio</span>
                </button>
              </form>

              <form action={quickDemoLogin.bind(null, "ADMIN")}>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#0B1B3D]/10 text-[#0B1B3D] hover:bg-[#0B1B3D]/15 border border-slate-300/70 btn-lift flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Admin Console</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          3. THREE LARGE LEARNING MODE CARDS
          =================================================================== */}
      <section id="learning-modes" className="py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={20}>
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-orange-500/10 text-[#FF6B00] border border-orange-200/70 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Three Flexible Ways to Learn</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
                Choose the Learning Experience That Fits You
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Whether you prefer real-time live interaction, self-paced recorded videos, or hands-on practical lab training, SkillNova Academy has a structured path for you.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {learningModes.map((mode, idx) => {
              const Icon = mode.icon;
              return (
                <ScrollReveal key={mode.id} delay={idx * 90} direction="up" distance={22}>
                  <div className="liquid-glass rounded-[30px] p-7 sm:p-8 flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_50px_-14px_rgba(11,27,61,0.16)] relative overflow-hidden group">
                    {/* Subtle specular sheen corner */}
                    <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-gradient-to-br from-white/60 to-transparent blur-2xl pointer-events-none" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3 mb-6">
                        <div
                          className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 ${mode.iconBox}`}
                        >
                          <Icon className="w-7 h-7" />
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${mode.badgeClass}`}
                        >
                          <span className="relative flex h-2 w-2">
                            {mode.showPing && (
                              <span
                                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${mode.dotClass} opacity-75`}
                              />
                            )}
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${mode.dotClass}`} />
                          </span>
                          <span>{mode.badge}</span>
                        </span>
                      </div>

                      <h3 className="font-heading font-extrabold text-2xl text-[#0B1B3D] tracking-tight">
                        {mode.title}
                      </h3>
                      <div className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider mt-1">
                        {mode.subtitle}
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mt-4">
                        {mode.description}
                      </p>

                      <ul className="mt-6 space-y-2.5 pt-5 border-t border-slate-200/70">
                        {mode.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 mt-8">
                      <Link
                        href={mode.href}
                        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-heading font-bold text-white bg-gradient-to-r ${mode.accentGradient} shadow-lg shadow-slate-900/15 btn-lift group/btn`}
                      >
                        <span>{mode.buttonLabel}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================
          3B. CHOOSE YOUR CLASS (Class 1–12 Real DB Filters)
          =================================================================== */}
      <ChooseYourClassSection
        boards={schoolBoards}
        classes={schoolClasses.map((c) => ({
          id: c.id,
          grade: c.grade,
          name: c.name,
          level: c.level,
          subjects: c.subjects.map((s) => ({
            id: s.id,
            name: s.name,
            isCompulsory: s.isCompulsory,
            boardId: s.boardId,
            groupName: s.studyGroup?.name || null,
          })),
        }))}
      />

      {/* ===================================================================
          4. FEATURED COURSES
          =================================================================== */}
      <section id="featured-courses" className="py-20 bg-white/45 backdrop-blur-sm border-y border-white/70 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={16}>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B00] mb-2 font-heading">
                  Featured Curricula
                </h2>
                <p className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
                  Featured Courses
                </p>
                <p className="text-sm text-slate-600 mt-2 max-w-xl">
                  Structured programs designed with real projects, dynamic assessments, and verifiable certification.
                </p>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full liquid-glass-pill text-sm font-heading font-bold text-[#0B1B3D] hover:bg-white transition-all group w-fit"
              >
                <span>View All Courses</span>
                <ArrowRight className="w-4 h-4 text-[#FF6B00] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          {featuredCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((course, idx) => (
                <ScrollReveal key={course.id} delay={idx * 70} direction="up" distance={20}>
                  <CourseCard course={course} />
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="liquid-glass rounded-[28px] p-10 text-center">
              <BookOpen className="w-10 h-10 text-[#FF6B00] mx-auto mb-3" />
              <p className="text-sm font-bold text-[#0B1B3D]">Courses are being updated.</p>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 mt-4 px-5 py-2.5 rounded-full text-xs font-bold bg-[#0B1B3D] text-white"
              >
                Open Course Catalog
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          5. ACADEMIC DISCIPLINES / CATEGORIES
          =================================================================== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={20}>
            <div className="text-center max-w-3xl mx-auto mb-14">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B00] mb-2 font-heading">
                Structured Learning Tracks
              </h2>
              <p className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
                Explore Academic Disciplines
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => {
              const iconMap: Record<string, React.ReactNode> = {
                "web-software-engineering": <Code className="w-6 h-6 text-[#FF6B00]" />,
                "artificial-intelligence-data": <Brain className="w-6 h-6 text-[#0B1B3D]" />,
                "cloud-devops-architecture": <Cloud className="w-6 h-6 text-blue-600" />,
                "cybersecurity-system-defense": <ShieldCheck className="w-6 h-6 text-red-500" />,
                "algorithms-computer-science": <Terminal className="w-6 h-6 text-indigo-600" />,
                "ui-ux-product-design": <Palette className="w-6 h-6 text-emerald-600" />,
              };

              return (
                <ScrollReveal key={cat.id} delay={idx * 55} direction="up" distance={16}>
                  <Link
                    href={`/courses?category=${cat.slug}`}
                    className="group p-6 rounded-[24px] liquid-glass hover:-translate-y-1 hover:shadow-[0_20px_38px_-12px_rgba(11,27,61,0.14)] transition-all duration-300 flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-white/80 border border-white flex items-center justify-center mb-4 shadow-xs group-hover:scale-110 transition-transform duration-300">
                        {iconMap[cat.slug] || <BookOpen className="w-6 h-6 text-[#FF6B00]" />}
                      </div>
                      <h3 className="font-heading font-bold text-base text-[#0B1B3D] group-hover:text-[#FF6B00] transition-colors mb-2">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-slate-500">
                      <span>{cat._count.courses} Courses</span>
                      <span className="text-[#FF6B00] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                        Explore <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================
          6. TEACHERS / FACULTY SECTION
          =================================================================== */}
      <section id="teachers" className="py-20 bg-[#0B1B3D] text-white relative overflow-hidden scroll-mt-24">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-80 h-80 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-80 h-80 rounded-full bg-[#FF6B00]/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal direction="up" distance={16}>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF8533] font-heading">
                  Learn From Practitioners
                </span>
                <h2 className="text-3xl sm:text-4xl font-heading font-extrabold mt-2 tracking-tight">
                  Meet Our Teachers & Faculty
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-xl">
                  Industry-experienced mentors who lead live sessions, record structured curricula, and review student projects.
                </p>
              </div>
              <Link
                href="/register?role=TRAINER"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-xl transition-all w-fit"
              >
                <Users className="w-4 h-4 text-[#FF8533]" />
                <span>Join as a Teacher</span>
              </Link>
            </div>
          </ScrollReveal>

          {teachers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {teachers.map((teacher, idx) => {
                const initials =
                  teacher.name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase())
                    .join("") || "SN";

                return (
                  <ScrollReveal key={teacher.id} delay={idx * 75} direction="up" distance={20}>
                    <div className="p-6 rounded-[26px] bg-white/[0.07] backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] flex flex-col items-center text-center h-full hover:bg-white/[0.11] transition-all duration-300">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-[#FF6B00] to-amber-500 flex items-center justify-center text-white font-black text-xl ring-4 ring-white/15 shadow-lg mb-4 shrink-0">
                        {teacher.avatar ? (
                          <img
                            src={teacher.avatar}
                            alt={teacher.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>

                      <h3 className="font-heading font-bold text-base text-white">
                        {teacher.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#FFA566] mt-1 line-clamp-2 min-h-[2rem]">
                        {teacher.headline || "Senior Technical Instructor"}
                      </p>
                      <p className="text-xs text-slate-300 mt-3 line-clamp-3 leading-relaxed">
                        {teacher.bio ||
                          "Dedicated educator helping students master practical computer science and engineering skills."}
                      </p>

                      <div className="mt-auto pt-4 w-full">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 border border-white/15 text-slate-200">
                          <BookOpen className="w-3.5 h-3.5 text-[#FF6B00]" />
                          <span>
                            {teacher._count.coursesTaught} Course
                            {teacher._count.coursesTaught === 1 ? "" : "s"} Taught
                          </span>
                        </span>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <div className="p-10 rounded-[26px] bg-white/[0.06] border border-white/15 text-center text-sm text-slate-300">
              Faculty profiles are being updated. Interested in teaching? Apply via the Trainer Studio.
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          7. HOW ADMISSION WORKS
          =================================================================== */}
      <section id="admissions" className="py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={16}>
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-[#0B1B3D]/[0.06] text-[#0B1B3D] border border-slate-300/60 mb-3">
                <GraduationCap className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>Simple 4-Step Process</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
                How Admission Works
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                From creating your account to earning your verified digital diploma, getting started takes only a few minutes.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {admissionSteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <ScrollReveal key={s.step} delay={idx * 70} direction="up" distance={20}>
                  <div className="liquid-glass rounded-[26px] p-6 h-full flex flex-col relative overflow-hidden hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-[#0B1B3D] text-white flex items-center justify-center shadow-md">
                        <Icon className="w-5 h-5 text-[#FF8533]" />
                      </div>
                      <span className="font-heading font-black text-3xl text-[#0B1B3D]/15 select-none">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="font-heading font-bold text-base text-[#0B1B3D] mb-2">
                      {s.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-heading font-bold text-sm text-white bg-gradient-to-r from-[#FF6B00] to-[#EA580C] shadow-lg shadow-orange-500/25 border border-orange-300/40 btn-lift group"
            >
              <span>Apply Now — It&apos;s Free to Register</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================================================
          8. FAQs & CONTACT DETAILS
          =================================================================== */}
      <section id="faqs" className="py-20 bg-white/45 backdrop-blur-sm border-t border-white/70 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Interactive FAQs */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B00] font-heading">
                  Got Questions?
                </span>
                <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D] tracking-tight mt-1">
                  Frequently Asked Questions
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Quick answers about our learning modes, admissions, certificates, and parent oversight.
                </p>
              </div>

              <FaqAccordion />
            </div>

            {/* Right: Contact Details Liquid Glass Card */}
            <div id="contact" className="lg:col-span-5 scroll-mt-24">
              <div className="liquid-glass-dark rounded-[30px] p-7 sm:p-8 text-white space-y-6 sticky top-28">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FF6B00]/20 text-[#FFA566] border border-[#FF6B00]/30">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Admissions & Support</span>
                  </span>
                  <h3 className="text-2xl font-heading font-extrabold mt-3 tracking-tight">
                    Contact SkillNova Academy
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    Need help choosing between Online Live, Recorded Lectures, or Practical Labs? Reach out directly to our admissions desk.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.07] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-[#FF8533] shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Email Address
                      </div>
                      <a
                        href="mailto:murtazwazir.edu@gmail.com"
                        className="text-xs sm:text-sm font-bold text-white hover:text-[#FFA566] transition-colors truncate block"
                      >
                        murtazwazir.edu@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.07] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Phone & WhatsApp
                      </div>
                      <a
                        href="tel:03029983146"
                        className="text-xs sm:text-sm font-bold text-white hover:text-[#FFA566] transition-colors"
                      >
                        0302-9983146 (+92 302 9983146)
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.07] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Campus & Lab Location
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white">
                        Dept. of Computer Science & IT
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.07] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Office Hours
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white">
                        Mon – Sat • 9:00 AM – 6:00 PM
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/register"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-heading font-bold text-white bg-gradient-to-r from-[#FF6B00] to-[#EA580C] shadow-lg shadow-orange-500/25 btn-lift"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/verify"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Verify ID</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          9. FINAL APPLY NOW CTA BANNER
          =================================================================== */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={20}>
            <div className="rounded-[32px] liquid-glass-dark text-white p-10 sm:p-14 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-500/20 via-transparent to-transparent pointer-events-none" />

              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-[#FF6B00]/20 text-[#FFA566] border border-[#FF6B00]/30">
                  <Sparkles className="w-3.5 h-3.5" /> Start Your Journey Today
                </div>
                <h2 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
                  Ready to Join SkillNova Academy?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Apply now to access Online Live Classes, Recorded Lectures, and Practical Lab training—all from one secure platform.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                  <Link
                    href="/register"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-3.5 rounded-full font-heading font-bold bg-gradient-to-r from-[#FF6B00] to-[#EA580C] text-white shadow-lg shadow-orange-500/30 border border-orange-300/40 btn-lift group"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/courses"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-heading font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-xl btn-lift"
                  >
                    <span>Browse All Courses</span>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}

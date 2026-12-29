import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SMWALogo } from "@/components/brand/SkillNovaLogo";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  Mail,
  Phone
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-[#0B1B3A] text-white py-16 border-b border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-[#FF6B5E]/15 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#132752] border border-[#1B376F] text-[#5EEAD4] mb-4 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B5E]" />
              <span>BS Computer Science Final Year Project (FYP)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight">
              About Shaheed Muhammad Wazir Academy
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed font-normal">
              Shaheed Muhammad Wazir Academy is a comprehensive, production-standard Web-based Learning Management Platform (LMS)
              developed to bridge the gap between academic theory and enterprise computer science practices.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full space-y-16">
        {/* Project Objectives */}
        <ScrollReveal direction="up" distance={20}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B5E] font-heading">
                Project Mission
              </h2>
              <h3 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
                Engineered with High Academic Rigor & Industry Standards
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Traditional university LMS systems often lack modern reactive user interfaces, verifiable digital credentials,
                and seamless multi-role workflows. Shaheed Muhammad Wazir Academy was conceived to solve these challenges with modern software design patterns.
              </p>
              <div className="space-y-2.5 pt-2 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Next.js App Router for server-rendered speed and SEO efficiency</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Relational database modeling with strict foreign key constraints in 3NF</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Role-Based Access Control (RBAC) across Students, Instructors, and Admins</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Cryptographically verifiable certificate code system (e.g. SN-2026-X89J21)</span>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xl space-y-6 card-hover-effect">
              <h4 className="font-heading font-bold text-base text-[#0B1B3A] border-b border-slate-100 pb-3">
                Final Year Project Specifications
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1">Degree Program</span>
                  <span className="font-heading font-bold text-[#0B1B3A]">BS Computer Science</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1">Architecture</span>
                  <span className="font-heading font-bold text-[#0B1B3A]">Full-Stack App Router</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1">Database & ORM</span>
                  <span className="font-heading font-bold text-[#0B1B3A]">Prisma + SQLite/Postgres</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1">Security Standard</span>
                  <span className="font-heading font-bold text-[#0B1B3A]">Bcrypt + RBAC Session</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/courses"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-heading font-bold bg-[#0B1B3A] hover:bg-[#132752] text-white btn-lift"
                >
                  <span>Explore the Live Catalog</span>
                  <ArrowRight className="w-4 h-4 text-[#FF6B5E]" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Dedication Tribute Card */}
        <ScrollReveal direction="up" distance={20} delay={60}>
          <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0B1B3A] via-[#0B1B3A] to-[#0B1B3A] text-[#FDFBF4] shadow-2xl border-2 border-[#0F766E]/60 relative overflow-hidden">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#5EEAD4]/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto space-y-5">
              <SMWALogo variant="light" size="lg" iconOnly />
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] bg-[#0F766E]/15 text-[#5EEAD4] border border-[#0F766E]/40">
                In Loving Memory &amp; Dedication
              </div>
              <blockquote className="text-xl sm:text-2xl font-serif leading-relaxed text-[#FDFBF4]">
                &ldquo;This academy is dedicated to the memory of Shaheed Muhammad Wazir. May Allah accept his martyrdom. Through education, we hope to keep his name alive.&rdquo;
              </blockquote>
              <div className="w-24 h-0.5 bg-[#0F766E]/70 rounded-full" />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5EEAD4]">
                Shaheed Muhammad Wazir Academy (SMWA)
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Project Lead & Developer Profile Card */}
        <ScrollReveal direction="up" distance={20} delay={100}>
          <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0B1B3A] via-[#10224D] to-[#060E1E] text-white shadow-2xl border border-slate-800 relative overflow-hidden card-hover-effect">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#FF6B5E]/15 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
              <div className="md:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#FF6B5E]/20 text-[#5EEAD4] border border-[#FF6B5E]/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Shaheed Muhammad Wazir Academy Administration</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-heading font-extrabold text-white tracking-tight">
                  Shaheed Muhammad Wazir Academy Team
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
                  Shaheed Muhammad Wazir Academy delivers structured Online Live classes, Recorded Lectures, Practical Labs, and Pakistani School Education (Class 1–12) with verified admissions, parent monitoring, and cryptographic certificate verification.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <a 
                    href="mailto:support@skillnova.edu"
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 btn-lift group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#FF6B5E]/20 text-[#FF6B5E] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Official Email</div>
                      <div className="text-xs font-semibold text-white truncate">support@skillnova.edu</div>
                    </div>
                  </a>

                  <div 
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Phone / WhatsApp</div>
                      <div className="text-xs font-semibold text-white truncate">Configured in Admin Settings</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-[#FF6B5E] to-amber-400 p-1 mb-4 shadow-xl shadow-orange-500/30 overflow-hidden animate-float-slow flex items-center justify-center">
                  <div className="w-full h-full rounded-xl bg-[#0B1B3A] flex items-center justify-center text-[#5EEAD4] font-heading font-extrabold text-2xl">
                    SMWA
                  </div>
                </div>
                <h4 className="font-heading font-bold text-white text-base">Shaheed Muhammad Wazir Academy</h4>
                <p className="text-xs text-[#5EEAD4] font-semibold mt-0.5">Academic Operations</p>
                <div className="mt-3 px-3 py-1 rounded-full text-[10px] font-bold bg-white/10 text-slate-300 border border-white/15">
                  Online · Recorded · Practical
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}

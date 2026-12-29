import React from "react";
import Link from "next/link";
import { SkillNovaLogo } from "@/components/brand/SkillNovaLogo";
import { HeroParticles } from "@/components/animations/HeroParticles";
import { LoginForm } from "@/components/auth/LoginForm";
import { GraduationCap } from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const redirect = params?.redirect;
  const errorParam = params?.error;

  return (
    <div className="min-h-screen bg-[#0B1B3A] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background ambient particles & glows */}
      <HeroParticles particleCount={25} />
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#FF6B5E]/10 blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl pointer-events-none animate-pulse-glow" style={{ animationDelay: "2s" }} />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="flex justify-center mb-4">
          <SkillNovaLogo variant="light" size="lg" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-white tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-400 font-normal">
          Access your courses, dashboard, and real-time learning materials.
        </p>

        {redirect && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-[11px] border border-blue-400/30">
            <GraduationCap className="w-3.5 h-3.5 text-[#FF6B5E]" />
            <span>Sign in required to access protected learning module</span>
          </div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="liquid-glass-elevated py-8 px-6 rounded-[28px] sm:px-10 animate-in zoom-in-95">
          {errorParam && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
              Authentication required to proceed.
            </div>
          )}

          {/* Interactive Secure Client Login Form */}
          <LoginForm initialRedirect={redirect} />

          {/* Switch to Register */}
          <div className="mt-6 text-center text-xs text-slate-500">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/register"
              className="font-bold text-[#FF6B5E] hover:text-[#0F766E] hover:underline"
            >
              Sign Up for Free
            </Link>
          </div>
        </div>

        {/* Back to Home Link */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Shaheed Muhammad Wazir Academy Home
          </Link>
        </div>
      </div>
    </div>
  );
}

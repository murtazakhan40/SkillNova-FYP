import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { confirmEmailVerificationAction } from "@/app/actions/security-auth";
import { CheckCircle2, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const result = token
    ? await confirmEmailVerificationAction(token)
    : { success: false, error: "No verification token provided." };

  return (
    <div className="min-h-screen flex flex-col liquid-mesh-bg">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card p-8 max-w-md w-full text-center space-y-4">
          {result.success ? (
            <>
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h1 className="text-xl font-heading font-extrabold text-[#0B1B3A]">
                Email Verified!
              </h1>
              <p className="text-xs text-slate-600">
                Your Shaheed Muhammad Wazir Academy email address is now verified.
              </p>
            </>
          ) : (
            <>
              <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
              <h1 className="text-xl font-heading font-extrabold text-[#0B1B3A]">
                Verification Failed
              </h1>
              <p className="text-xs text-slate-600">{result.error}</p>
            </>
          )}
          <Link href="/login" className="btn-primary inline-flex">
            Go to Sign In
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

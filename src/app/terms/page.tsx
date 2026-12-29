import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Terms of Service | Shaheed Muhammad Wazir Academy",
  description: "Terms of use for Shaheed Muhammad Wazir Academy (SMWA).",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFA] dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#F5FBFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] border border-[#99F6E4] dark:border-[#5EEAD4]/30">
            Legal
          </span>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: [TO BE PROVIDED — DATE]
          </p>
        </div>

        <article className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 rounded-3xl p-6 sm:p-10 shadow-xs">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              1. Account Responsibility
            </h2>
            <p>
              Keep your login password private and provide accurate information during registration and admission. Accounts may be suspended if misused or if false documents are submitted.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              2. Respectful Conduct &amp; Academic Integrity
            </h2>
            <p>
              Students, parents, and teachers must maintain respectful behavior in live classes, practical labs, and moderated Q&amp;A. Copying, cheating, or sharing unauthorized material is prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              3. Learning Materials &amp; Certificates
            </h2>
            <p>
              SMWA course content, notes, and assessments are for enrolled students&apos; personal study only and may not be redistributed without written permission. Certificates issued with `SMWA-` codes (and legacy `SN-` codes) are verifiable online and may be revoked if obtained fraudulently.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              4. Governing Law &amp; Entity Details
            </h2>
            <p>
              Operating entity / registration details: <strong>[TO BE PROVIDED — legal name &amp; registration number]</strong>.
            </p>
            <p>
              Governing jurisdiction: <strong>[TO BE PROVIDED — e.g., Pakistan / specific city or province]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              5. Contact
            </h2>
            <p>
              Questions about these terms can be sent via our{" "}
              <Link href="/contact" className="font-bold text-[#0F766E] dark:text-[#5EEAD4] underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}

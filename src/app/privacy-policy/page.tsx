import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | Shaheed Muhammad Wazir Academy",
  description: "How Shaheed Muhammad Wazir Academy (SMWA) collects, stores, and protects student and parent data.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFA] dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#F5FBFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] border border-[#99F6E4] dark:border-[#5EEAD4]/30">
            Policy
          </span>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: [TO BE PROVIDED — DATE]
          </p>
        </div>

        <article className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 rounded-3xl p-6 sm:p-10 shadow-xs">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              We collect only the information needed to run admissions, classes, exams, certificates, and parent reporting: name, contact details, class/course choices, attendance, scores, payment receipts, and identity documents (B-Form/CNIC) submitted during admission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              2. Private Document Storage &amp; Security
            </h2>
            <p>
              Identity documents (B-Forms, CNICs), student photos, project files, and fee receipts are kept in private storage with strict role-based access checks. Passwords are hashed with bcrypt, and database backups are encrypted with AES-256-GCM.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              3. Child Safety &amp; Parent Access
            </h2>
            <p>
              For learners under 18, parent/guardian consent is required. Parents can view only their own linked children&apos;s attendance, results, fees, and announcements. Teachers must be verified by an administrator before teaching, and unmonitored private messaging is disabled.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              4. Data Retention &amp; Deletion Requests
            </h2>
            <p>
              How long SMWA keeps student records and documents after graduation or withdrawal: <strong>[TO BE PROVIDED — e.g., X years]</strong>.
            </p>
            <p>
              To request access, correction, or deletion of your data, contact our Data Protection contact: <strong>[TO BE PROVIDED — Name / Email]</strong> or visit the{" "}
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

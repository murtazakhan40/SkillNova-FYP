import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Admission Policy | Shaheed Muhammad Wazir Academy",
  description: "Admission rules and requirements for Shaheed Muhammad Wazir Academy (SMWA).",
};

export default function AdmissionPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFA] dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#F5FBFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] border border-[#99F6E4] dark:border-[#5EEAD4]/30">
            Policy
          </span>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
            Admission Policy
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: [TO BE PROVIDED — DATE]
          </p>
        </div>

        <article className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 rounded-3xl p-6 sm:p-10 shadow-xs">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              1. Eligibility &amp; Programs
            </h2>
            <p>
              Shaheed Muhammad Wazir Academy (SMWA) offers school education for Class 1–12 and skill courses through Online Live, Recorded Lectures, and Practical Classes. Specific entry requirements per class or course: <strong>[TO BE PROVIDED — e.g., previous result, age limits, prerequisites]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              2. Required Documents
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Student B-Form (under 18) or CNIC (18 and above).</li>
              <li>Parent/guardian details and consent for students under 18.</li>
              <li>Previous academic result card (for Class 1–12 admissions where applicable).</li>
              <li>Additional documents required by SMWA: <strong>[TO BE PROVIDED]</strong>.</li>
            </ul>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uploaded documents are stored privately and visible only to authorized academy staff.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              3. Review &amp; Approval
            </h2>
            <p>
              Applications are reviewed by the SMWA administration and marked as <strong>Pending</strong>, <strong>Approved</strong>, or <strong>Rejected</strong>. Expected review turnaround time: <strong>[TO BE PROVIDED — e.g., 2–3 working days]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              4. Seat Limits &amp; Attendance
            </h2>
            <p>
              Practical lab and live cohort seats are limited. Minimum attendance requirement for certificates or promotion: <strong>[TO BE PROVIDED — e.g., 75%]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              5. Questions
            </h2>
            <p>
              For admission inquiries, visit our{" "}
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

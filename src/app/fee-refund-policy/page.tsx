import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Fee and Refund Policy | Shaheed Muhammad Wazir Academy",
  description: "Fee payment, verification, and refund policy for Shaheed Muhammad Wazir Academy (SMWA).",
};

export default function FeeRefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFA] dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#F5FBFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] border border-[#99F6E4] dark:border-[#5EEAD4]/30">
            Policy
          </span>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
            Fee and Refund Policy
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: [TO BE PROVIDED — DATE]
          </p>
        </div>

        <article className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 rounded-3xl p-6 sm:p-10 shadow-xs">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              1. Fee Structure
            </h2>
            <p>
              Monthly school fees by class and one-time course fees are published by the SMWA administration. Official fee schedule / effective dates: <strong>[TO BE PROVIDED — e.g., due on the 10th of each month]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              2. Accepted Payment Methods
            </h2>
            <p>
              Payments are accepted via JazzCash, Easypaisa, and Bank Transfer. After paying, upload your receipt and transaction ID for admin verification. Duplicate transaction IDs are automatically blocked.
            </p>
            <p>
              Official payment account numbers: <strong>[TO BE PROVIDED IN ADMIN PAYMENT SETTINGS]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              3. Discounts &amp; Scholarships
            </h2>
            <p>
              Sibling, merit, or need-based discounts: <strong>[TO BE PROVIDED — eligibility and rules]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              4. Refunds &amp; Cancellations
            </h2>
            <p>
              Refund eligibility window: <strong>[TO BE PROVIDED — e.g., within X days of enrollment before classes start]</strong>.
            </p>
            <p>
              Non-refundable fees (if any, such as registration/admission fee): <strong>[TO BE PROVIDED]</strong>.
            </p>
            <p>
              How refunds are processed and timeline: <strong>[TO BE PROVIDED — e.g., 7–14 working days via original payment method]</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0B1B3A] dark:text-white">
              5. Support
            </h2>
            <p>
              For billing or receipt help, please visit our{" "}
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

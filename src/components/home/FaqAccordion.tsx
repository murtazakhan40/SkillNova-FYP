"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "What are the three ways I can learn at Shaheed Muhammad Wazir Academy?",
    answer:
      "You can choose Online Academy (live interactive classes with instructors), Recorded Lectures (self-paced HD video lessons available 24/7 with downloadable materials), or Practical Classes (hands-on in-person lab sessions focused on real projects).",
  },
  {
    question: "How do I apply for admission and start learning?",
    answer:
      "Click 'Apply Now' to create your free Student account. Recorded Lectures allow direct enrollment. For Online Live and Practical Lab cohorts, submit an online admission application with your CNIC or B-Form (plus guardian consent if under 18) for private admin verification and approval.",
  },
  {
    question: "Do students receive verified certificates after completion?",
    answer:
      "Yes. After completing 100% of required lessons, passing course quizzes (70% or higher), and clearing graded assignments, Shaheed Muhammad Wazir Academy automatically issues a tamper-proof digital certificate with a QR code and downloadable vector PDF verifiable at /verify.",
  },
  {
    question: "How does Under-18 parent/guardian oversight work?",
    answer:
      "Students under 18 can safely enroll by providing a parent or legal guardian's contact details during registration or checkout. Shaheed Muhammad Wazir Academy shares key milestones—such as enrollments, quiz scores, and earned certificates—directly with the guardian.",
  },
  {
    question: "Can experienced engineers join as Trainers or Faculty?",
    answer:
      "Yes. On the registration page, switch to the 'Trainer / Faculty' tab to create an instructor profile, publish courses, manage syllabus sections and assignments, and grade student deliverables inside the Trainer Studio.",
  },
  {
    question: "Are there free courses available to try before paying?",
    answer:
      "Yes. Visit the Course Catalog and toggle 'Free Courses Only' to explore zero-fee tracks immediately with full access to classroom lessons, quizzes, and certificate eligibility.",
  },
];

export function FaqAccordion({ items = DEFAULT_FAQS }: { items?: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="liquid-glass rounded-[22px] overflow-hidden transition-all duration-200 hover:shadow-[0_14px_30px_-10px_rgba(11,27,61,0.12)]"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                      ? "bg-[#FF6B5E] text-[#0B1B3A] shadow-sm shadow-orange-500/25"
                      : "bg-[#0B1B3A]/[0.06] text-[#0B1B3A]"
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                </div>
                <span className="font-heading font-bold text-sm sm:text-base text-[#0B1B3A] leading-snug">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-[#FF6B5E]" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-0 pl-16 sm:pl-[68px] text-xs sm:text-sm text-slate-600 leading-relaxed animate-fadeIn">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassSixPlannerClient } from "@/components/school/ClassSixPlannerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 6 Subjects & Homework Planner | Shaheed Muhammad Wazir Academy",
  description:
    "Class 6 core subjects (English, Urdu, Math, General Science, History, Geography, Islamiat, Computer) with Arabic or Pashto options and a personal homework planner.",
};

export default function ClassSixPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 6 Subjects &amp; Homework Planner
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            English, Urdu, Math, General Science, History, Geography, Islamiat, Computer — with Arabic or Pashto options and your daily homework planner.
          </p>
        </div>

        <ClassSixPlannerClient />
      </main>
      <Footer />
    </div>
  );
}

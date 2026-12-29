import React from "react";
import { Metadata } from "next";
import { CourseTypePage } from "@/components/course/CourseTypePage";

export const metadata: Metadata = {
  title: "Practical Classes (In-Person Labs) | Shaheed Muhammad Wazir Academy",
  description:
    "Hands-on, in-person lab classes where students build real-world projects with direct mentor supervision.",
  alternates: {
    canonical: "https://skillnovaacademy.com/practical-courses",
  },
};

export default async function PracticalCoursesPage() {
  return (
    <CourseTypePage
      learningType="PRACTICAL"
      headline="Practical Classes — Hands-On In-Person Labs"
      highlights={[
        "In-person campus lab sessions",
        "Real-world project portfolio",
        "1-on-1 faculty code review",
        "Verified completion certificates",
      ]}
      accentGradient="bg-emerald-500"
    />
  );
}

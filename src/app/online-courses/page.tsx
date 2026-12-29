import React from "react";
import { Metadata } from "next";
import { CourseTypePage } from "@/components/course/CourseTypePage";

export const metadata: Metadata = {
  title: "Online Academy (Live Classes) | Shaheed Muhammad Wazir Academy",
  description:
    "Join live, instructor-led online classes with real-time Q&A, structured cohorts, and verified certification.",
  alternates: {
    canonical: "https://skillnovaacademy.com/online-courses",
  },
};

export default async function OnlineCoursesPage() {
  return (
    <CourseTypePage
      learningType="ONLINE"
      headline="Online Academy — Live Instructor-Led Classes"
      highlights={[
        "Scheduled live interactive sessions",
        "Real-time Q&A with faculty",
        "Structured cohorts & peer support",
        "Verified completion certificates",
      ]}
      accentGradient="bg-[#FF6B5E]"
    />
  );
}

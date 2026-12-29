import React from "react";
import { Metadata } from "next";
import { CourseTypePage } from "@/components/course/CourseTypePage";

export const metadata: Metadata = {
  title: "Recorded Lectures | Shaheed Muhammad Wazir Academy",
  description:
    "Learn at your own pace with 24/7 HD recorded lectures, downloadable resources, study notes, and verified certificates.",
  alternates: {
    canonical: "https://skillnovaacademy.com/recorded-courses",
  },
};

export default async function RecordedCoursesPage() {
  return (
    <CourseTypePage
      learningType="RECORDED"
      headline="Recorded Lectures — Learn Anytime, At Your Pace"
      highlights={[
        "24/7 on-demand HD lessons",
        "Private study notes & bookmarks",
        "Downloadable syllabus & resources",
        "Verified completion certificates",
      ]}
      accentGradient="bg-blue-500"
    />
  );
}

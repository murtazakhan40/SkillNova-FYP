import { describe, it, expect } from "vitest";
import {
  CreateBatchSchema,
  CreateExamResultSchema,
  calculateGrade,
  calculatePercentage,
} from "@/lib/school-academics";

describe("school-academics helpers", () => {
  it("calculates percentages and letter grades accurately", () => {
    expect(calculatePercentage(92, 100)).toBe(92);
    expect(calculatePercentage(45, 50)).toBe(90);
    expect(calculatePercentage(10, 0)).toBe(0);
    expect(calculateGrade(95)).toBe("A+");
    expect(calculateGrade(82)).toBe("A");
    expect(calculateGrade(73)).toBe("B");
    expect(calculateGrade(61)).toBe("C");
    expect(calculateGrade(50)).toBe("D");
    expect(calculateGrade(40)).toBe("F");
  });

  it("rejects marks obtained greater than total marks", () => {
    expect(
      CreateExamResultSchema.safeParse({
        studentEmail: "s@example.com",
        studentName: "Ayesha",
        className: "Class 9",
        subjectName: "Physics",
        examType: "MONTHLY_EXAM",
        title: "Jan Exam",
        marksObtained: 110,
        totalMarks: 100,
      }).success
    ).toBe(false);

    expect(
      CreateExamResultSchema.safeParse({
        studentEmail: "s@example.com",
        studentName: "Ayesha",
        className: "Class 9",
        subjectName: "Physics",
        examType: "CHAPTER_TEST",
        title: "Ch 1 Test",
        marksObtained: 45,
        totalMarks: 50,
      }).success
    ).toBe(true);
  });

  it("validates batch creation", () => {
    expect(
      CreateBatchSchema.safeParse({
        name: "Morning Batch A",
        classId: "cls-9",
        medium: "ENGLISH",
        timing: "Mon-Fri 9:00 AM",
      }).success
    ).toBe(true);
  });
});

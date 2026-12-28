import { z } from "zod";

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function calculatePercentage(obtained: number, total: number): number {
  if (!Number.isFinite(obtained) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(obtained, total)) / total) * 1000) / 10;
}

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

export const CreateBatchSchema = z.object({
  name: z.string().trim().min(2, "Batch name is required.").max(80),
  classId: z.string().min(1, "Please select a class."),
  groupName: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  medium: z.enum(["ENGLISH", "URDU"]).default("ENGLISH"),
  timing: z.string().trim().min(3, "Batch timing is required.").max(100),
});

export const CreateTimetableSlotSchema = z.object({
  batchId: z.string().min(1, "Please select a batch."),
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  startTime: z.string().min(3, "Start time required."),
  endTime: z.string().min(3, "End time required."),
  subjectName: z.string().trim().min(2, "Subject name required.").max(80),
  teacherName: z.string().trim().min(2, "Teacher name required.").max(80),
});

export const CreateHomeworkSchema = z.object({
  batchId: z.string().min(1, "Please select a batch."),
  subjectName: z.string().trim().min(2, "Subject name required.").max(80),
  title: z.string().trim().min(3, "Homework title required.").max(120),
  instructions: z.string().trim().min(5, "Instructions required.").max(1000),
  dueDate: z.string().min(1, "Due date required."),
});

export const CreateExamResultSchema = z
  .object({
    studentEmail: z.string().trim().toLowerCase().email("Valid student email required."),
    studentName: z.string().trim().min(2, "Student name required.").max(80),
    className: z.string().trim().min(2, "Class name required.").max(60),
    subjectName: z.string().trim().min(2, "Subject name required.").max(80),
    examType: z.enum(["CHAPTER_TEST", "MONTHLY_EXAM"]),
    title: z.string().trim().min(3, "Test/Exam title required.").max(120),
    marksObtained: z.coerce.number().min(0, "Marks cannot be negative."),
    totalMarks: z.coerce.number().min(1, "Total marks must be at least 1."),
    remarks: z.string().trim().max(250).optional().nullable().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.marksObtained > data.totalMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Marks obtained cannot exceed total marks.",
        path: ["marksObtained"],
      });
    }
  });

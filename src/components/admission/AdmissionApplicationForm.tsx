"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  submitAdmissionApplicationAction,
} from "@/app/actions/admissions";
import { getLearningTypeMeta } from "@/lib/course-types";
import {
  FileUp,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Users,
  Lock,
} from "lucide-react";

interface EligibleCourse {
  id: string;
  title: string;
  slug: string;
  learningType: string;
  categoryName: string;
}

interface StudentDefaults {
  name: string;
  phone?: string | null;
  age?: number | null;
  parentName?: string | null;
  parentEmail?: string | null;
  parentPhone?: string | null;
  parentRelationship?: string | null;
  parentConsentGiven?: boolean;
}

interface AdmissionApplicationFormProps {
  courses: EligibleCourse[];
  defaultCourseId?: string;
  student: StudentDefaults;
}

const DRAFT_STORAGE_KEY = "smwa_admission_draft_v1";

export function AdmissionApplicationForm({
  courses,
  defaultCourseId,
  student,
}: AdmissionApplicationFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);
  const [draftSaved, setDraftSaved] = useState(false);

  const [courseId, setCourseId] = useState(
    defaultCourseId || courses[0]?.id || ""
  );
  const [idType, setIdType] = useState<"CNIC" | "B_FORM">(
    student.age && student.age < 18 ? "B_FORM" : "CNIC"
  );
  const [age, setAge] = useState<string>(
    student.age !== null && student.age !== undefined ? String(student.age) : ""
  );
  const [parentConsentGiven, setParentConsentGiven] = useState<boolean>(
    Boolean(student.parentConsentGiven)
  );

  // Restore saved progress on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        courseId?: string;
        idType?: "CNIC" | "B_FORM";
        age?: string;
        parentConsentGiven?: boolean;
      };
      if (saved.courseId && courses.some((c) => c.id === saved.courseId)) {
        setCourseId(saved.courseId);
      }
      if (saved.idType === "CNIC" || saved.idType === "B_FORM") {
        setIdType(saved.idType);
      }
      if (typeof saved.age === "string") {
        setAge(saved.age);
      }
      if (typeof saved.parentConsentGiven === "boolean") {
        setParentConsentGiven(saved.parentConsentGiven);
      }
      setDraftSaved(true);
    } catch {}
  }, [courses]);

  // Save draft automatically as the user updates fields
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ courseId, idType, age, parentConsentGiven })
      );
      setDraftSaved(true);
    } catch {}
  }, [courseId, idType, age, parentConsentGiven]);

  const numericAge = age ? Number(age) : null;
  const isMinor = numericAge !== null && !Number.isNaN(numericAge) && numericAge < 18;
  const selectedCourse = courses.find((c) => c.id === courseId);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessCode(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("parentConsentGiven", parentConsentGiven ? "true" : "false");

    startTransition(async () => {
      const result = await submitAdmissionApplicationAction(formData);
      if (!result.success) {
        setError(result.error || "Please check your details and try again.");
        return;
      }
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {}
      setDraftSaved(false);
      setSuccessCode(result.applicationCode || "Submitted");
      form.reset();
      router.refresh();
    });
  };

  if (courses.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/80 text-center space-y-2">
        <AlertCircle className="w-8 h-8 text-[#FF6B5E] mx-auto" />
        <h3 className="text-sm font-bold text-[#0B1B3A]">
          No Online or Practical Courses Open Right Now
        </h3>
        <p className="text-xs text-slate-500">
          When new Online Live or Practical Lab cohorts are published, you will be able to apply here.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-sm p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
        <div>
          <h2 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
            Admission Form
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Apply for Online Live or Practical classes. Your progress saves automatically on this device.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {draftSaved && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7F5] border border-[#99F6E4] text-[#0F766E] text-[11px] font-bold">
              Progress saved
            </span>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>Documents Private</span>
          </div>
        </div>
      </div>

      {/* Simple 3-Step Indicator */}
      <div className="grid grid-cols-3 gap-2 text-[10px] sm:text-[11px] font-bold">
        <div className="px-3 py-2 rounded-xl bg-[#0B1B3A] text-white text-center">
          1. Choose Program
        </div>
        <div className="px-3 py-2 rounded-xl bg-[#E6F7F5] text-[#0F766E] border border-[#99F6E4] text-center">
          2. Your ID
        </div>
        <div className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 border border-slate-200 text-center">
          3. Send Form
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successCode && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <div>
            Application <span className="font-mono font-bold">{successCode}</span> submitted successfully! Our admissions team will review your documents and notify you shortly.
          </div>
        </div>
      )}

      {/* Course Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="courseId"
            className="text-xs font-bold text-[#0B1B3A]"
          >
            Select Program (Online or Practical) *
          </label>
          <select
            id="courseId"
            name="courseId"
            required
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          >
            {courses.map((c) => {
              const meta = getLearningTypeMeta(c.learningType);
              return (
                <option key={c.id} value={c.id}>
                  [{meta.shortLabel}] {c.title} — {c.categoryName}
                </option>
              );
            })}
          </select>
          {selectedCourse && (
            <p className="text-[11px] text-slate-500">
              Selected Mode:{" "}
              <span className="font-bold text-[#FF6B5E]">
                {getLearningTypeMeta(selectedCourse.learningType).label}
              </span>
            </p>
          )}
        </div>

        {/* Full Name */}
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="text-xs font-bold text-[#0B1B3A]">
            Applicant Full Name (per CNIC / B-Form) *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            defaultValue={student.name}
            placeholder="e.g. Ayesha Khan"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          />
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label htmlFor="phone" className="text-xs font-bold text-[#0B1B3A]">
            Phone / WhatsApp Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            defaultValue={student.phone || ""}
            placeholder="e.g. 0300-1234567"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          />
        </div>

        {/* Age */}
        <div className="space-y-1.5">
          <label htmlFor="age" className="text-xs font-bold text-[#0B1B3A]">
            Age (years) *
          </label>
          <input
            id="age"
            name="age"
            type="number"
            min={10}
            max={100}
            required
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              const val = Number(e.target.value);
              if (val > 0 && val < 18) setIdType("B_FORM");
            }}
            placeholder="e.g. 19"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          />
        </div>

        {/* City */}
        <div className="space-y-1.5">
          <label htmlFor="city" className="text-xs font-bold text-[#0B1B3A]">
            City *
          </label>
          <input
            id="city"
            name="city"
            type="text"
            required
            placeholder="e.g. Peshawar, Lahore, Islamabad"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          />
        </div>

        {/* Identity Type */}
        <div className="space-y-1.5">
          <label htmlFor="idType" className="text-xs font-bold text-[#0B1B3A]">
            Identity Document Type *
          </label>
          <select
            id="idType"
            name="idType"
            value={idType}
            onChange={(e) => setIdType(e.target.value as "CNIC" | "B_FORM")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          >
            <option value="CNIC">CNIC (18+ years)</option>
            <option value="B_FORM">B-Form / CRC (Under 18)</option>
          </select>
        </div>

        {/* Identity Number */}
        <div className="space-y-1.5">
          <label htmlFor="idNumber" className="text-xs font-bold text-[#0B1B3A]">
            {idType === "B_FORM" ? "B-Form Number" : "CNIC Number"} (13 digits) *
          </label>
          <input
            id="idNumber"
            name="idNumber"
            type="text"
            required
            placeholder="XXXXX-XXXXXXX-X"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          />
        </div>

        {/* Education Level */}
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="educationLevel"
            className="text-xs font-bold text-[#0B1B3A]"
          >
            Current Education Level *
          </label>
          <select
            id="educationLevel"
            name="educationLevel"
            required
            defaultValue="Undergraduate / Bachelor's"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
          >
            <option value="Matric / O-Levels">Matric / O-Levels</option>
            <option value="Intermediate / A-Levels">Intermediate / A-Levels</option>
            <option value="Undergraduate / Bachelor's">Undergraduate / Bachelor&apos;s</option>
            <option value="Graduate / Master's">Graduate / Master&apos;s</option>
            <option value="Working Professional">Working Professional</option>
          </select>
        </div>
      </div>

      {/* Existing Under-18 Guardian Consent Section */}
      {isMinor && (
        <div className="p-5 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-4">
          <div className="flex items-start gap-2.5">
            <Users className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-extrabold text-amber-900">
                Parent / Guardian Consent Required (Under 18)
              </h3>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Students under 18 must provide guardian contact details and consent. These details are synced with Shaheed Muhammad Wazir Academy&apos;s parent academic progress reporting.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              name="parentName"
              type="text"
              required={isMinor}
              defaultValue={student.parentName || ""}
              placeholder="Parent / Guardian Full Name *"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              name="parentRelationship"
              type="text"
              defaultValue={student.parentRelationship || "Father"}
              placeholder="Relationship (Father, Mother, Legal Guardian)"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              name="parentEmail"
              type="email"
              required={isMinor}
              defaultValue={student.parentEmail || ""}
              placeholder="Parent / Guardian Email *"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              name="parentPhone"
              type="tel"
              required={isMinor}
              defaultValue={student.parentPhone || ""}
              placeholder="Parent / Guardian Phone / WhatsApp *"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-amber-950 font-semibold cursor-pointer">
            <input
              type="checkbox"
              name="parentConsentGiven"
              required={isMinor}
              checked={parentConsentGiven}
              onChange={(e) => setParentConsentGiven(e.target.checked)}
              className="mt-0.5 rounded border-amber-400 text-[#FF6B5E] focus:ring-[#FF6B5E]"
            />
            <span>
              I confirm my parent/legal guardian has reviewed and consented to my admission application and progress reporting.
            </span>
          </label>
        </div>
      )}

      {/* Private Document Uploads */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="idDocument"
            className="text-xs font-bold text-[#0B1B3A] flex items-center gap-1.5"
          >
            <FileUp className="w-3.5 h-3.5 text-[#FF6B5E]" />
            <span>
              Upload {idType === "B_FORM" ? "B-Form" : "CNIC"} Scan (Required) *
            </span>
          </label>
          <input
            id="idDocument"
            name="idDocument"
            type="file"
            required
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#0B1B3A] file:text-white file:text-[11px] file:font-bold hover:file:bg-[#132752]"
          />
          <p className="text-[10px] text-slate-400">
            PDF, JPG, PNG, or WebP • Max 5 MB • Visible only to you & admissions admins
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="academicDocument"
            className="text-xs font-bold text-[#0B1B3A] flex items-center gap-1.5"
          >
            <FileUp className="w-3.5 h-3.5 text-slate-500" />
            <span>Academic Transcript / Certificate (Optional)</span>
          </label>
          <input
            id="academicDocument"
            name="academicDocument"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 file:text-slate-800 file:text-[11px] file:font-bold hover:file:bg-slate-300"
          />
          <p className="text-[10px] text-slate-400">
            Optional supporting document (PDF/JPG/PNG/WebP • Max 5 MB)
          </p>
        </div>
      </div>

      {/* Short Motivation */}
      <div className="space-y-1.5">
        <label htmlFor="motivation" className="text-xs font-bold text-[#0B1B3A]">
          Why do you want to join this program? (Optional)
        </label>
        <textarea
          id="motivation"
          name="motivation"
          rows={3}
          maxLength={1000}
          placeholder="Briefly share your goals or prior experience..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Documents are encrypted-at-path outside `/public` and strictly protected.</span>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary shrink-0"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit Admission Application</span>
          )}
        </button>
      </div>
    </form>
  );
}

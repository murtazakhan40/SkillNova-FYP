"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Languages,
  MessageSquare,
  Sparkles,
  Upload,
} from "lucide-react";
import { CLASS6_CORE_SUBJECTS, CLASS6_OPTIONAL_SUBJECTS } from "@/lib/class6-planner";
import { getProjectStatusMeta } from "@/lib/class7-projects";
import {
  reviewSchoolProjectAction,
  uploadSchoolProjectAction,
} from "@/app/actions/class7-projects";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Science": "🔬",
  History: "🏛️",
  Geography: "🗺️",
  Islamiat: "🕌",
  "Computer Education": "💻",
  Arabic: "📖",
  Pashto: "🗣️",
};

export interface ProjectSubmissionView {
  id: string;
  studentName: string;
  subjectName: string;
  title: string;
  description: string | null;
  fileName: string;
  fileSize: number;
  status: string;
  teacherFeedback: string | null;
  score: number | null;
  reviewerName: string | null;
  createdAt: string;
}

export function ClassSevenProjectsClient({
  userRole,
  submissions,
}: {
  userRole: "STUDENT" | "TRAINER" | "ADMIN" | "PARENT" | null;
  submissions: ProjectSubmissionView[];
}) {
  const router = useRouter();
  const [optionalLang, setOptionalLang] = useState<string>("Arabic");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const isStaff = userRole === "TRAINER" || userRole === "ADMIN";
  const availableSubjects = useMemo(() => {
    const list: string[] = [...CLASS6_CORE_SUBJECTS];
    if (optionalLang === "Arabic" || optionalLang === "Pashto") list.push(optionalLang);
    return list;
  }, [optionalLang]);

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("classGrade", "7");

    startTransition(async () => {
      const res = await uploadSchoolProjectAction(formData);
      if (res.success) {
        form.reset();
        setMessage({ ok: true, text: "Project uploaded privately! Your teacher can now review it." });
        router.refresh();
      } else {
        setMessage({ ok: false, text: res.error || "Upload failed." });
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/school-education"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to School</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-[#0F766E] border border-orange-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Class 7 • Projects &amp; Teacher Feedback</span>
          </span>
        </div>
      </div>

      {/* Subjects + Optional Arabic/Pashto */}
      <section className="glass-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
              Class 7 Subjects ({availableSubjects.length})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Same core subjects as Class 6, plus Arabic or Pashto optional language.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Languages className="w-4 h-4 text-[#FF6B5E]" />
            <span className="text-xs font-bold text-slate-700">Optional:</span>
            {[...CLASS6_OPTIONAL_SUBJECTS, "None"].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setOptionalLang(lang)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                  optionalLang === lang
                    ? "bg-[#0B1B3A] text-white border-[#FF6B5E]"
                    : "bg-white text-[#0B1B3A] border-slate-200"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {availableSubjects.map((sub) => {
            const isOptional = sub === "Arabic" || sub === "Pashto";
            const label = sub === "Mathematics" ? "Math" : sub === "Computer Education" ? "Computer" : sub;
            return (
              <div
                key={sub}
                className={`p-3.5 rounded-2xl border-2 flex items-center gap-2.5 ${
                  isOptional
                    ? "bg-orange-50/70 border-orange-200"
                    : "bg-white border-slate-200"
                }`}
              >
                <span className="text-xl" aria-hidden="true">
                  {SUBJECT_ICONS[sub] || "📘"}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-heading font-extrabold text-[#0B1B3A] truncate">
                    {label}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    {isOptional ? "Optional" : "Compulsory"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Grid: Upload Form + Submissions / Teacher Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 glass-card p-6 space-y-4 border-2 border-[#FF6B5E]/30">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B5E] text-[#0B1B3A] flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
                Upload a Class 7 Project
              </h3>
              <p className="text-xs text-slate-600">
                PDF, PNG, JPG, WEBP, DOC, DOCX • max 10 MB • stored privately.
              </p>
            </div>
          </div>

          {!userRole ? (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                Please sign in to upload your project privately and receive teacher feedback.
              </p>
              <Link href="/login?redirect=/school-education/class-7" className="btn-primary inline-flex">
                Sign In to Upload
              </Link>
            </div>
          ) : (
            <form onSubmit={handleUpload} className="space-y-4">
              {message && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold border ${
                    message.ok
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="p-title" className="text-xs font-bold text-[#0B1B3A]">
                  Project Title *
                </label>
                <input
                  id="p-title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Solar System Model Report"
                  className="glass-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="p-subject" className="text-xs font-bold text-[#0B1B3A]">
                  Subject *
                </label>
                <select id="p-subject" name="subjectName" className="glass-input" required>
                  {availableSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="p-desc" className="text-xs font-bold text-[#0B1B3A]">
                  Short Summary (Optional)
                </label>
                <textarea
                  id="p-desc"
                  name="description"
                  rows={2}
                  placeholder="What did you build or research for this project?"
                  className="glass-input resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="p-file" className="text-xs font-bold text-[#0B1B3A]">
                  Project File *
                </label>
                <input
                  id="p-file"
                  name="file"
                  type="file"
                  required
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#0B1B3A] file:text-white hover:file:bg-[#132B5E] cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 rounded-2xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white font-heading font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-60"
              >
                {isPending ? "Uploading Securely..." : "Submit Project"}
              </button>
            </form>
          )}
        </div>

        {/* Submissions & Teacher Feedback Queue */}
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
                {isStaff ? "Student Projects & Feedback Queue" : "My Submitted Projects"} ({submissions.length})
              </h3>
              <p className="text-xs text-slate-600">
                {isStaff
                  ? "Download student files securely and send feedback + optional score."
                  : "All uploads are private between you and your teacher."}
              </p>
            </div>
            <MessageSquare className="w-5 h-5 text-[#FF6B5E] shrink-0" />
          </div>

          {submissions.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2">
              <FileText className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No projects uploaded yet.</p>
              <p className="text-xs text-slate-500">
                {userRole
                  ? "Upload your first Class 7 project using the form on the left."
                  : "Sign in to view your submissions and teacher feedback."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <ProjectSubmissionCard
                  key={sub.id}
                  sub={sub}
                  isStaff={isStaff}
                  onReviewed={() => router.refresh()}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectSubmissionCard({
  sub,
  isStaff,
  onReviewed,
}: {
  sub: ProjectSubmissionView;
  isStaff: boolean;
  onReviewed: () => void;
}) {
  const meta = getProjectStatusMeta(sub.status);
  const [feedback, setFeedback] = useState(sub.teacherFeedback || "");
  const [score, setScore] = useState(sub.score !== null ? String(sub.score) : "");
  const [status, setStatus] = useState<"FEEDBACK_GIVEN" | "RESUBMIT_REQUESTED">(
    sub.status === "RESUBMIT_REQUESTED" ? "RESUBMIT_REQUESTED" : "FEEDBACK_GIVEN"
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    startTransition(async () => {
      const parsedScore = score.trim() === "" ? null : Number(score);
      const res = await reviewSchoolProjectAction({
        submissionId: sub.id,
        status,
        teacherFeedback: feedback,
        score: parsedScore,
      });
      if (res.success) {
        setMsg("Feedback saved and student notified!");
        onReviewed();
      } else {
        setMsg(res.error || "Could not save feedback.");
      }
    });
  };

  return (
    <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
              {sub.subjectName}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}>
              {meta.label}
            </span>
            {sub.score !== null && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0B1B3A] text-[#5EEAD4]">
                {sub.score} / 100
              </span>
            )}
          </div>
          <h4 className="text-base font-heading font-extrabold text-[#0B1B3A]">{sub.title}</h4>
          <p className="text-xs text-slate-500">
            By <strong>{sub.studentName}</strong> • {sub.fileName} ({Math.max(1, Math.round(sub.fileSize / 1024))} KB)
          </p>
        </div>

        <a
          href={`/api/school-projects/${sub.id}/download`}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B1B3A]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </a>
      </div>

      {sub.description && <p className="text-xs sm:text-sm text-slate-700">{sub.description}</p>}

      {sub.teacherFeedback && !isStaff && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4" />
            <span>Teacher Feedback{sub.reviewerName ? ` — ${sub.reviewerName}` : ""}</span>
          </div>
          <p className="text-xs sm:text-sm text-emerald-950">{sub.teacherFeedback}</p>
        </div>
      )}

      {isStaff && (
        <form onSubmit={handleSaveFeedback} className="pt-3 border-t border-slate-100 space-y-2.5">
          <textarea
            rows={2}
            required
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Write constructive feedback for the student..."
            className="glass-input resize-none text-xs"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={0}
              max={100}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Score (0–100)"
              className="w-32 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0B1B3A]"
            />
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "FEEDBACK_GIVEN" | "RESUBMIT_REQUESTED")
              }
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0B1B3A] bg-white"
            >
              <option value="FEEDBACK_GIVEN">Approve &amp; Give Feedback</option>
              <option value="RESUBMIT_REQUESTED">Request Resubmission</option>
            </select>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-[#0B1B3A] hover:bg-[#132B5E] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save Feedback"}
            </button>
          </div>
          {msg && <p className="text-xs font-bold text-emerald-700">{msg}</p>}
        </form>
      )}
    </div>
  );
}

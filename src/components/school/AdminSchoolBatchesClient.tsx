"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createClassBatchAction,
  createSchoolExamResultAction,
  createSchoolHomeworkAction,
  createTimetableSlotAction,
} from "@/app/actions/school-academics";
import { DAYS_OF_WEEK } from "@/lib/school-academics";
import { CheckCircle2, AlertCircle, Plus, Loader2 } from "lucide-react";

interface ClassOpt { id: string; name: string }
interface BatchOpt { id: string; name: string; timing: string; medium: string; slotCount: number; hwCount: number }
interface ResultOpt { id: string; studentName: string; studentEmail: string; className: string; subjectName: string; examType: string; title: string; marksObtained: number; totalMarks: number; grade: string }

export function AdminSchoolBatchesClient({
  classes,
  batches,
  results,
}: {
  classes: ClassOpt[];
  batches: BatchOpt[];
  results: ResultOpt[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"BATCHES" | "TIMETABLE" | "HOMEWORK" | "EXAMS">("BATCHES");
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (
    e: React.FormEvent<HTMLFormElement>,
    fn: (fd: FormData) => Promise<{ success: boolean; error?: string }>,
    okText: string
  ) => {
    e.preventDefault();
    setMsg(null);
    const f = e.currentTarget;
    startTransition(async () => {
      const res = await fn(new FormData(f));
      if (!res.success) {
        setMsg({ ok: false, text: res.error || "Failed." });
        return;
      }
      setMsg({ ok: true, text: okText });
      f.reset();
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-white/90 shadow-xs">
        {(
          [
            ["BATCHES", `Batches (${batches.length})`],
            ["TIMETABLE", "Timetable Slots"],
            ["HOMEWORK", "Homework"],
            ["EXAMS", `Tests & Exams (${results.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => { setTab(k); setMsg(null); }}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === k ? "bg-[#0B1B3A] text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && (
        <div role="status" className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
          msg.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"
        }`}>
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {tab === "BATCHES" && (
        <div className="space-y-5">
          <form onSubmit={(e) => submit(e, createClassBatchAction, "Batch created.")} className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="glass-label mb-1" htmlFor="bt-name">Batch Name *</label>
              <input id="bt-name" name="name" required placeholder="e.g. Morning Batch A" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="bt-cls">Class *</label>
              <select id="bt-cls" name="classId" required className="glass-input">
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="bt-time">Timing *</label>
              <input id="bt-time" name="timing" required placeholder="Mon–Fri 9:00 AM–1:00 PM" className="glass-input" />
            </div>
            <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Add Batch</span>
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((b) => (
              <div key={b.id} className="glass-card p-4 space-y-1">
                <div className="text-sm font-extrabold text-[#0B1B3A]">{b.name}</div>
                <div className="text-xs text-slate-600">{b.timing} • {b.medium}</div>
                <div className="text-[11px] text-slate-500">{b.slotCount} timetable slots • {b.hwCount} homework items</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "TIMETABLE" && (
        <form onSubmit={(e) => submit(e, createTimetableSlotAction, "Timetable slot added.")} className="glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="glass-label mb-1" htmlFor="tt-b">Batch *</label>
            <select id="tt-b" name="batchId" required className="glass-input">
              {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="tt-d">Day *</label>
            <select id="tt-d" name="dayOfWeek" className="glass-input">
              {DAYS_OF_WEEK.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="tt-sub">Subject *</label>
            <input id="tt-sub" name="subjectName" required placeholder="Mathematics" className="glass-input" />
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="tt-s">Start *</label>
            <input id="tt-s" name="startTime" type="time" required className="glass-input" />
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="tt-e">End *</label>
            <input id="tt-e" name="endTime" type="time" required className="glass-input" />
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="tt-t">Teacher *</label>
            <input id="tt-t" name="teacherName" required placeholder="Sir Ali" className="glass-input" />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" disabled={isPending} className="btn-primary">Add Timetable Slot</button>
          </div>
        </form>
      )}

      {tab === "HOMEWORK" && (
        <form onSubmit={(e) => submit(e, createSchoolHomeworkAction, "Homework posted.")} className="glass-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="glass-label mb-1" htmlFor="hw-b">Batch *</label>
            <select id="hw-b" name="batchId" required className="glass-input">
              {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="hw-s">Subject *</label>
            <input id="hw-s" name="subjectName" required placeholder="English" className="glass-input" />
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="hw-t">Title *</label>
            <input id="hw-t" name="title" required placeholder="Chapter 3 Exercises" className="glass-input" />
          </div>
          <div>
            <label className="glass-label mb-1" htmlFor="hw-d">Due Date *</label>
            <input id="hw-d" name="dueDate" type="date" required className="glass-input" />
          </div>
          <div className="sm:col-span-2">
            <label className="glass-label mb-1" htmlFor="hw-i">Instructions *</label>
            <textarea id="hw-i" name="instructions" required rows={2} className="glass-input" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={isPending} className="btn-primary">Post Homework</button>
          </div>
        </form>
      )}

      {tab === "EXAMS" && (
        <div className="space-y-5">
          <form onSubmit={(e) => submit(e, createSchoolExamResultAction, "Result saved.")} className="glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="glass-label mb-1" htmlFor="ex-em">Student Email *</label>
              <input id="ex-em" name="studentEmail" type="email" required className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-nm">Student Name *</label>
              <input id="ex-nm" name="studentName" required className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-cl">Class *</label>
              <input id="ex-cl" name="className" required placeholder="Class 9" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-sub">Subject *</label>
              <input id="ex-sub" name="subjectName" required placeholder="Physics" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-ty">Exam Type *</label>
              <select id="ex-ty" name="examType" className="glass-input">
                <option value="CHAPTER_TEST">Chapter Test</option>
                <option value="MONTHLY_EXAM">Monthly Exam</option>
              </select>
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-ti">Title *</label>
              <input id="ex-ti" name="title" required placeholder="January Monthly Exam" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-ob">Marks Obtained *</label>
              <input id="ex-ob" name="marksObtained" type="number" step="0.5" min={0} required className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="ex-tot">Total Marks *</label>
              <input id="ex-tot" name="totalMarks" type="number" step="0.5" min={1} required className="glass-input" />
            </div>
            <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">Save Result</button>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class / Subject</th>
                  <th className="py-3 px-4">Exam</th>
                  <th className="py-3 px-4">Marks</th>
                  <th className="py-3 px-4">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-bold text-[#0B1B3A]">{r.studentName}</td>
                    <td className="py-3 px-4">{r.className} • {r.subjectName}</td>
                    <td className="py-3 px-4">{r.title} ({r.examType === "MONTHLY_EXAM" ? "Monthly" : "Chapter"})</td>
                    <td className="py-3 px-4 font-mono">{r.marksObtained}/{r.totalMarks}</td>
                    <td className="py-3 px-4 font-extrabold text-[#FF6B5E]">{r.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createBoardAction,
  createSchoolClassAction,
  createSchoolSubjectAction,
  createStudyGroupAction,
  deleteBoardAction,
  deleteSchoolClassAction,
  deleteSchoolSubjectAction,
  deleteStudyGroupAction,
} from "@/app/actions/school-education";
import { getSchoolLevelMeta } from "@/lib/school-education";
import {
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Building2,
  GraduationCap,
  Layers,
  BookOpen,
} from "lucide-react";

interface BoardItem {
  id: string;
  name: string;
  code: string;
  province: string;
}

interface ClassItem {
  id: string;
  grade: number;
  name: string;
  level: string;
}

interface GroupItem {
  id: string;
  name: string;
  code: string;
  level: string;
  description: string | null;
}

interface SubjectItem {
  id: string;
  name: string;
  code: string;
  isCompulsory: boolean;
  className: string;
  groupName: string | null;
  boardName: string | null;
}

interface AdminSchoolClientProps {
  boards: BoardItem[];
  classes: ClassItem[];
  groups: GroupItem[];
  subjects: SubjectItem[];
}

export function AdminSchoolClient({
  boards,
  classes,
  groups,
  subjects,
}: AdminSchoolClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"BOARDS" | "CLASSES" | "GROUPS" | "SUBJECTS">("BOARDS");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const run = (fn: () => Promise<{ success: boolean; error?: string }>, okMsg: string, form?: HTMLFormElement) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.success) {
        setFeedback({ type: "err", msg: res.error || "Action failed." });
        return;
      }
      setFeedback({ type: "ok", msg: okMsg });
      form?.reset();
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-white/90 shadow-xs">
        {(
          [
            { key: "BOARDS", label: `Boards (${boards.length})`, icon: Building2 },
            { key: "CLASSES", label: `Classes (${classes.length})`, icon: GraduationCap },
            { key: "GROUPS", label: `Groups (${groups.length})`, icon: Layers },
            { key: "SUBJECTS", label: `Subjects (${subjects.length})`, icon: BookOpen },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setFeedback(null);
              }}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                tab === t.key
                  ? "bg-[#0B1B3D] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* BOARDS */}
      {tab === "BOARDS" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              run(() => createBoardAction(new FormData(f)), "Board added.", f);
            }}
            className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="glass-label mb-1" htmlFor="b-name">Board Name *</label>
              <input id="b-name" name="name" required placeholder="e.g. BISE Multan" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="b-code">Code *</label>
              <input id="b-code" name="code" required placeholder="e.g. BISE_MLT" className="glass-input font-mono uppercase" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="b-prov">Province *</label>
              <input id="b-prov" name="province" required placeholder="Punjab" className="glass-input" />
            </div>
            <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Add Board</span>
            </button>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200/70">
                <tr>
                  <th className="py-3 px-4">Board Name</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Province</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {boards.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-bold text-[#0B1B3D]">{b.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{b.code}</td>
                    <td className="py-3 px-4 text-slate-600">{b.province}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${b.name}`}
                        disabled={isPending}
                        onClick={() => run(() => deleteBoardAction(b.id), "Board removed.")}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CLASSES */}
      {tab === "CLASSES" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              run(() => createSchoolClassAction(new FormData(f)), "Class added.", f);
            }}
            className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="glass-label mb-1" htmlFor="c-grade">Grade (1–12) *</label>
              <input id="c-grade" name="grade" type="number" min={1} max={12} required className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="c-name">Class Name *</label>
              <input id="c-name" name="name" required placeholder="e.g. Class 9" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="c-level">Level *</label>
              <select id="c-level" name="level" className="glass-input">
                <option value="PRIMARY">Primary (1–5)</option>
                <option value="MIDDLE">Middle (6–8)</option>
                <option value="MATRIC">Matric (9–10)</option>
                <option value="INTERMEDIATE">Intermediate (11–12)</option>
              </select>
            </div>
            <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">
              <Plus className="w-4 h-4" />
              <span>Add Class</span>
            </button>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200/70">
                <tr>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">Class Name</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classes.map((c) => {
                  const meta = getSchoolLevelMeta(c.level);
                  return (
                    <tr key={c.id}>
                      <td className="py-3 px-4 font-bold text-[#0B1B3D]">Grade {c.grade}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{c.name}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          aria-label={`Delete ${c.name}`}
                          disabled={isPending}
                          onClick={() => run(() => deleteSchoolClassAction(c.id), "Class removed.")}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GROUPS */}
      {tab === "GROUPS" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              run(() => createStudyGroupAction(new FormData(f)), "Study group added.", f);
            }}
            className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="glass-label mb-1" htmlFor="g-name">Group Name *</label>
              <input id="g-name" name="name" required placeholder="e.g. General Science" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="g-code">Code *</label>
              <input id="g-code" name="code" required placeholder="e.g. INTER_GEN_SCI" className="glass-input font-mono uppercase" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="g-level">Level *</label>
              <select id="g-level" name="level" className="glass-input">
                <option value="MATRIC">Matric (9–10)</option>
                <option value="INTERMEDIATE">Intermediate (11–12)</option>
              </select>
            </div>
            <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">
              <Plus className="w-4 h-4" />
              <span>Add Group</span>
            </button>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200/70">
                <tr>
                  <th className="py-3 px-4">Group Name</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-4 font-bold text-[#0B1B3D]">{g.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{g.code}</td>
                    <td className="py-3 px-4 text-slate-600">{g.level}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${g.name}`}
                        disabled={isPending}
                        onClick={() => run(() => deleteStudyGroupAction(g.id), "Study group removed.")}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBJECTS */}
      {tab === "SUBJECTS" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              run(() => createSchoolSubjectAction(new FormData(f)), "Subject added.", f);
            }}
            className="glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className="glass-label mb-1" htmlFor="s-name">Subject Name *</label>
              <input id="s-name" name="name" required placeholder="e.g. Physics" className="glass-input" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="s-code">Unique Code *</label>
              <input id="s-code" name="code" required placeholder="e.g. C9_SCI_PHY_NEW" className="glass-input font-mono uppercase" />
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="s-class">Class *</label>
              <select id="s-class" name="classId" required className="glass-input">
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="s-group">Study Group (Optional)</label>
              <select id="s-group" name="groupId" className="glass-input">
                <option value="">Compulsory / All Groups</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.level} — {g.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="glass-label mb-1" htmlFor="s-board">Board (Optional)</label>
              <select id="s-board" name="boardId" className="glass-input">
                <option value="">All Boards</option>
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" name="isCompulsory" defaultChecked />
                <span>Compulsory</span>
              </label>
              <button type="submit" disabled={isPending} className="btn-primary flex-1 min-h-[40px]">
                <Plus className="w-4 h-4" />
                <span>Add Subject</span>
              </button>
            </div>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200/70">
                <tr>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Group</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-bold text-[#0B1B3D]">
                      {s.name}
                      <div className="text-[10px] font-mono text-slate-400">{s.code}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{s.className}</td>
                    <td className="py-3 px-4 text-slate-600">{s.groupName || "All / Compulsory"}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        s.isCompulsory ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-orange-50 text-[#EA580C] border-orange-200"
                      }`}>
                        {s.isCompulsory ? "Compulsory" : "Elective"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${s.name}`}
                        disabled={isPending}
                        onClick={() => run(() => deleteSchoolSubjectAction(s.id), "Subject removed.")}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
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

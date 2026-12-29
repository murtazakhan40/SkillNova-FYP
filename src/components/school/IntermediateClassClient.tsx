"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Sparkles,
} from "lucide-react";
import {
  IntermediateGroupView,
  getPresetsForGroup,
  validateElectiveSelection,
} from "@/lib/intermediate-combinations";

const STORAGE_PREFIX = "sn_inter_combo_grade_";

export function IntermediateClassClient({
  grade,
  compulsorySubjects,
  groups,
  extraBanner,
}: {
  grade: 11 | 12;
  compulsorySubjects: { id: string; name: string }[];
  groups: IntermediateGroupView[];
  extraBanner?: React.ReactNode;
}) {
  const storageKey = `${STORAGE_PREFIX}${grade}`;
  const [activeGroupCode, setActiveGroupCode] = useState(groups[0]?.code || "INTER_PRE_MED");
  const [selectedElectives, setSelectedElectives] = useState<string[]>([]);
  const [savedCombo, setSavedCombo] = useState<{
    groupName: string;
    groupCode: string;
    electives: string[];
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const activeGroup = useMemo(
    () => groups.find((g) => g.code === activeGroupCode) || groups[0],
    [groups, activeGroupCode]
  );

  const presets = useMemo(
    () => getPresetsForGroup(activeGroup?.code || ""),
    [activeGroup]
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.groupCode && Array.isArray(parsed.electives)) {
          setSavedCombo(parsed);
          setActiveGroupCode(parsed.groupCode);
          setSelectedElectives(parsed.electives);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    // Pre-fill default first preset cleanly
    const defaultPresets = getPresetsForGroup(groups[0]?.code || "");
    if (defaultPresets[0]) {
      setSelectedElectives(defaultPresets[0].electiveNames);
    }
  }, [storageKey, groups]);

  const handleGroupChange = (code: string) => {
    setActiveGroupCode(code);
    setStatusMsg(null);
    const groupPresets = getPresetsForGroup(code);
    if (groupPresets[0]) {
      setSelectedElectives(groupPresets[0].electiveNames);
    } else {
      const g = groups.find((x) => x.code === code);
      setSelectedElectives((g?.electives || []).slice(0, 3).map((e) => e.name));
    }
  };

  const toggleElective = (name: string) => {
    setStatusMsg(null);
    setSelectedElectives((prev) => {
      if (prev.includes(name)) return prev.filter((x) => x !== name);
      if (prev.length >= 3) return prev; // cap at 3 electives cleanly
      return [...prev, name];
    });
  };

  const handleSave = () => {
    if (!activeGroup) return;
    const check = validateElectiveSelection(selectedElectives, 3);
    if (!check.valid) {
      setStatusMsg({ ok: false, text: check.error || "Select 3 electives." });
      return;
    }
    const payload = {
      groupName: activeGroup.name,
      groupCode: activeGroup.code,
      electives: selectedElectives,
    };
    setSavedCombo(payload);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    setStatusMsg({
      ok: true,
      text: `Saved your Class ${grade} ${activeGroup.name} subject combination!`,
    });
  };

  const validation = validateElectiveSelection(selectedElectives, 3);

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
            <span>
              Class {grade} (Intermediate Part-{grade === 11 ? "I" : "II"}) • 5 Study Groups
            </span>
          </span>
        </div>

        {savedCombo && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            <BookmarkCheck className="w-4 h-4 shrink-0" />
            <span>Saved: {savedCombo.groupName}</span>
          </div>
        )}
      </div>

      {/* Group Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {groups.map((g) => {
          const active = g.code === activeGroup?.code;
          return (
            <button
              key={g.code}
              type="button"
              onClick={() => handleGroupChange(g.code)}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                active
                  ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-lg -translate-y-0.5"
                  : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
              }`}
            >
              <div className="text-sm font-heading font-extrabold">{g.name}</div>
              <div className="text-[11px] opacity-80 mt-0.5">
                {g.electives.length} electives
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Combination Builder */}
      {activeGroup && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Presets & Elective Picker */}
          <div className="lg:col-span-7 glass-card p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
                {activeGroup.name} — Choose Your Combination
              </h2>
              {activeGroup.description && (
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{activeGroup.description}</p>
              )}
            </div>

            {/* Recommended Preset Combinations */}
            {presets.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-heading font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#FF6B5E]" />
                  <span>Recommended Combinations</span>
                </h3>
                <div className="space-y-2.5">
                  {presets.map((p) => {
                    const matches =
                      p.electiveNames.length === selectedElectives.length &&
                      p.electiveNames.every((n) => selectedElectives.includes(n));
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedElectives(p.electiveNames);
                          setStatusMsg(null);
                        }}
                        className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-1 ${
                          matches
                            ? "bg-orange-50/80 border-[#FF6B5E]"
                            : "bg-white border-slate-200 hover:border-[#FF6B5E]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-heading font-extrabold text-[#0B1B3A]">
                            {p.label}
                          </span>
                          {matches && <CheckCircle2 className="w-4 h-4 text-[#FF6B5E] shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-600">{p.careerNote}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Elective Picker (Pick exactly 3) */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-heading font-extrabold text-slate-500 uppercase tracking-wider">
                  Pick Exactly 3 Elective Subjects
                </h3>
                <span className="text-xs font-bold text-[#FF6B5E]">
                  {selectedElectives.length} / 3 Selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeGroup.electives.map((el) => {
                  const chosen = selectedElectives.includes(el.name);
                  const disabled = !chosen && selectedElectives.length >= 3;
                  return (
                    <button
                      key={el.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleElective(el.name)}
                      className={`px-4 py-3 rounded-xl border-2 text-left text-sm font-bold flex items-center justify-between cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        chosen
                          ? "bg-[#0B1B3A] text-white border-[#FF6B5E]"
                          : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
                      }`}
                    >
                      <span>{el.name}</span>
                      {chosen && <CheckCircle2 className="w-4 h-4 text-[#5EEAD4]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Summary Card */}
          <div className="lg:col-span-5 glass-card p-6 space-y-5 border-2 border-[#FF6B5E]/30">
            <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
              Your Class {grade} Subject Plan
            </h3>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Compulsory Subjects ({compulsorySubjects.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {compulsorySubjects.map((s) => (
                  <span
                    key={s.id}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 text-[#0B1B3A] text-xs font-bold border border-slate-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {activeGroup.name} Electives ({selectedElectives.length} / 3)
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedElectives.length === 0 ? (
                  <span className="text-xs text-slate-500">Pick 3 electives on the left.</span>
                ) : (
                  selectedElectives.map((name) => (
                    <span
                      key={name}
                      className="px-3 py-1.5 rounded-xl bg-orange-50 text-[#0F766E] text-xs font-bold border border-orange-200"
                    >
                      {name}
                    </span>
                  ))
                )}
              </div>
            </div>

            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold border ${
                  statusMsg.ok
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!validation.valid}
              className="w-full py-3.5 rounded-2xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white font-heading font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Subject Combination
            </button>

            <Link
              href="/dashboard/student/school-admissions"
              className="w-full py-3 rounded-2xl bg-[#0B1B3A] hover:bg-[#132B5E] text-white font-heading font-extrabold text-xs inline-flex items-center justify-center gap-2"
            >
              <span>Apply for Class {grade} Admission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {extraBanner}
    </div>
  );
}

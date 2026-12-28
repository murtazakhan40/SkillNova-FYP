"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitSchoolAdmissionAction } from "@/app/actions/school-admissions";
import {
  FileUp,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Users,
  Lock,
} from "lucide-react";

interface BoardOption {
  id: string;
  name: string;
}

interface GroupOption {
  id: string;
  name: string;
  level: string;
}

interface SubjectOption {
  id: string;
  name: string;
  isCompulsory: boolean;
  groupId: string | null;
  boardId: string | null;
}

interface ClassOption {
  id: string;
  grade: number;
  name: string;
  level: string;
  subjects: SubjectOption[];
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

interface SchoolAdmissionFormProps {
  boards: BoardOption[];
  classes: ClassOption[];
  groups: GroupOption[];
  student: StudentDefaults;
}

export function SchoolAdmissionForm({
  boards,
  classes,
  groups,
  student,
}: SchoolAdmissionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const [classId, setClassId] = useState(classes[0]?.id || "");
  const [groupId, setGroupId] = useState("");
  const [boardId, setBoardId] = useState(boards[0]?.id || "");
  const [age, setAge] = useState(student.age ? String(student.age) : "");
  const [idType, setIdType] = useState<"B_FORM" | "CNIC">(
    student.age && student.age < 18 ? "B_FORM" : "CNIC"
  );
  const [parentConsentGiven, setParentConsentGiven] = useState(Boolean(student.parentConsentGiven));
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  const selectedClass = classes.find((c) => c.id === classId);
  const availableGroups = useMemo(
    () => (selectedClass ? groups.filter((g) => g.level === selectedClass.level) : []),
    [groups, selectedClass]
  );

  const availableSubjects = useMemo(() => {
    if (!selectedClass) return [];
    return selectedClass.subjects.filter((s) => {
      const boardOk = !s.boardId || s.boardId === boardId;
      const groupOk = !s.groupId || !groupId || s.groupId === groupId;
      return boardOk && groupOk;
    });
  }, [selectedClass, boardId, groupId]);

  const numericAge = age ? Number(age) : null;
  const isMinor = numericAge !== null && !Number.isNaN(numericAge) && numericAge < 18;

  const toggleSubject = (name: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessCode(null);

    if (selectedSubjects.length === 0) {
      setError("Please select at least one subject.");
      return;
    }

    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("parentConsentGiven", parentConsentGiven ? "true" : "false");
    fd.delete("subjects");
    selectedSubjects.forEach((s) => fd.append("subjects", s));

    startTransition(async () => {
      const res = await submitSchoolAdmissionAction(fd);
      if (!res.success) {
        setError(res.error || "Please check all required fields.");
        return;
      }
      setSuccessCode(res.applicationCode || "Submitted");
      setSelectedSubjects([]);
      form.reset();
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
        <div>
          <h2 className="text-lg font-heading font-extrabold text-[#0B1B3D]">
            Class 1–12 Admission Form
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select your class, group, board, subjects, and class type. Approved students automatically receive a Roll Number.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
          <Lock className="w-3.5 h-3.5" />
          <span>Private Documents</span>
        </span>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successCode && (
        <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>
            Application <span className="font-mono font-bold">{successCode}</span> submitted! Track your status and Roll Number below.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="glass-label mb-1" htmlFor="sa-name">Student Full Name *</label>
          <input id="sa-name" name="fullName" required defaultValue={student.name} className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1" htmlFor="sa-phone">Phone / WhatsApp *</label>
          <input id="sa-phone" name="phone" required defaultValue={student.phone || ""} placeholder="0300-1234567" className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1" htmlFor="sa-city">City *</label>
          <input id="sa-city" name="city" required placeholder="e.g. Peshawar" className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1" htmlFor="sa-age">Age (years) *</label>
          <input
            id="sa-age"
            name="age"
            type="number"
            min={5}
            max={100}
            required
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              if (Number(e.target.value) > 0 && Number(e.target.value) < 18) setIdType("B_FORM");
            }}
            className="glass-input"
          />
        </div>
        <div>
          <label className="glass-label mb-1" htmlFor="sa-idtype">ID Type *</label>
          <select id="sa-idtype" name="idType" value={idType} onChange={(e) => setIdType(e.target.value as "B_FORM" | "CNIC")} className="glass-input">
            <option value="B_FORM">B-Form / CRC (Under 18)</option>
            <option value="CNIC">CNIC (18+ years)</option>
          </select>
        </div>
        <div>
          <label className="glass-label mb-1" htmlFor="sa-idnum">{idType === "B_FORM" ? "B-Form Number" : "CNIC Number"} *</label>
          <input id="sa-idnum" name="idNumber" required placeholder="XXXXX-XXXXXXX-X" className="glass-input font-mono" />
        </div>

        <div>
          <label className="glass-label mb-1" htmlFor="sa-class">Class (1–12) *</label>
          <select
            id="sa-class"
            name="classId"
            required
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setGroupId("");
              setSelectedSubjects([]);
            }}
            className="glass-input"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="glass-label mb-1" htmlFor="sa-board">Examination Board *</label>
          <select id="sa-board" name="boardId" required value={boardId} onChange={(e) => setBoardId(e.target.value)} className="glass-input">
            {boards.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        {availableGroups.length > 0 && (
          <div>
            <label className="glass-label mb-1" htmlFor="sa-group">Study Group</label>
            <select
              id="sa-group"
              name="groupId"
              value={groupId}
              onChange={(e) => {
                setGroupId(e.target.value);
                setSelectedSubjects([]);
              }}
              className="glass-input"
            >
              <option value="">Select Group (Science / Arts / etc.)</option>
              {availableGroups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="glass-label mb-1" htmlFor="sa-result">Previous Result *</label>
          <input id="sa-result" name="previousResult" required placeholder="e.g. 460/505 (91% A+)" className="glass-input" />
        </div>

        <div>
          <label className="glass-label mb-1" htmlFor="sa-type">Class Type *</label>
          <select id="sa-type" name="classType" defaultValue="ONLINE" className="glass-input">
            <option value="ONLINE">Online (Live Classes)</option>
            <option value="RECORDED">Recorded Lectures</option>
            <option value="PRACTICAL">Practical (In-Person)</option>
          </select>
        </div>

        <div>
          <label className="glass-label mb-1" htmlFor="sa-medium">Medium *</label>
          <select id="sa-medium" name="medium" defaultValue="ENGLISH" className="glass-input">
            <option value="ENGLISH">English Medium</option>
            <option value="URDU">Urdu Medium</option>
          </select>
        </div>
      </div>

      {/* Subjects Selection */}
      <div className="space-y-2">
        <span className="glass-label">Select Subjects * ({selectedSubjects.length} selected)</span>
        <div className="flex flex-wrap gap-2">
          {availableSubjects.map((sub) => {
            const active = selectedSubjects.includes(sub.name);
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => toggleSubject(sub.name)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#0B1B3D] text-white border-[#0B1B3D]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {sub.name}
              </button>
            );
          })}
          {availableSubjects.length === 0 && (
            <p className="text-xs text-slate-500">No subjects found for this selection.</p>
          )}
        </div>
      </div>

      {/* Under-18 Parent/Guardian Consent */}
      {isMinor && (
        <div className="p-5 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
          <div className="flex items-start gap-2 text-amber-900 text-xs font-bold">
            <Users className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>Parent / Guardian Details &amp; Consent Required (Under 18)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input name="parentName" required defaultValue={student.parentName || ""} placeholder="Parent / Guardian Full Name *" className="glass-input" />
            <input name="parentRelationship" defaultValue={student.parentRelationship || "Father"} placeholder="Relationship" className="glass-input" />
            <input name="parentEmail" type="email" required defaultValue={student.parentEmail || ""} placeholder="Parent Email *" className="glass-input" />
            <input name="parentPhone" required defaultValue={student.parentPhone || ""} placeholder="Parent Phone / WhatsApp *" className="glass-input" />
          </div>
          <label className="flex items-start gap-2 text-xs text-amber-950 font-semibold cursor-pointer">
            <input
              type="checkbox"
              required
              checked={parentConsentGiven}
              onChange={(e) => setParentConsentGiven(e.target.checked)}
              className="mt-0.5"
            />
            <span>I confirm my parent/legal guardian approves this Class 1–12 admission application.</span>
          </label>
        </div>
      )}

      {/* Private Documents */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="sa-iddoc" className="glass-label mb-1 flex items-center gap-1.5">
            <FileUp className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Upload {idType === "B_FORM" ? "B-Form" : "CNIC"} Scan (Required) *</span>
          </label>
          <input id="sa-iddoc" name="idDocument" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp" className="glass-input" />
        </div>
        <div>
          <label htmlFor="sa-resdoc" className="glass-label mb-1 flex items-center gap-1.5">
            <FileUp className="w-3.5 h-3.5 text-slate-500" />
            <span>Previous Result Card (Optional)</span>
          </label>
          <input id="sa-resdoc" name="resultDocument" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="glass-input" />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>Submit School Admission</span>
        </button>
      </div>
    </form>
  );
}

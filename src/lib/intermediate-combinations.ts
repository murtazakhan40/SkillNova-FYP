export interface IntermediateGroupView {
  code: string;
  name: string;
  description: string | null;
  electives: { id: string; name: string; code: string }[];
}

export interface IntermediateSubjectCombo {
  id: string;
  groupCode: string;
  label: string;
  electiveNames: string[];
  careerNote: string;
}

export const INTERMEDIATE_COMBO_PRESETS: IntermediateSubjectCombo[] = [
  {
    id: "pre-med-standard",
    groupCode: "INTER_PRE_MED",
    label: "Standard Pre-Medical",
    electiveNames: ["Biology", "Physics", "Chemistry"],
    careerNote: "Ideal for MBBS, BDS, Pharmacy, Biotechnology, and Allied Health Sciences.",
  },
  {
    id: "pre-eng-standard",
    groupCode: "INTER_PRE_ENG",
    label: "Standard Pre-Engineering",
    electiveNames: ["Mathematics", "Physics", "Chemistry"],
    careerNote: "Ideal for Civil, Electrical, Mechanical, Software, and Chemical Engineering.",
  },
  {
    id: "ics-physics",
    groupCode: "INTER_ICS",
    label: "ICS (Computer + Math + Physics)",
    electiveNames: ["Computer Science", "Mathematics", "Physics"],
    careerNote: "Ideal for BS Computer Science, Software Engineering, AI, and Data Science.",
  },
  {
    id: "icom-standard",
    groupCode: "INTER_ICOM",
    label: "Standard Commerce (3 Core Electives)",
    electiveNames: ["Accounting", "Business Mathematics", "Economics"],
    careerNote: "Ideal for BBA, Accounting & Finance, Banking, and CA/ACCA tracks.",
  },
  {
    id: "fa-humanities-a",
    groupCode: "INTER_FA",
    label: "FA Humanities (Civics · Education · Sociology)",
    electiveNames: ["Civics", "Education", "Sociology"],
    careerNote: "Ideal for Law, Public Administration, Teaching, and Social Sciences.",
  },
  {
    id: "fa-humanities-b",
    groupCode: "INTER_FA",
    label: "FA Psychology Track (Psychology · Sociology · Education)",
    electiveNames: ["Psychology", "Sociology", "Education"],
    careerNote: "Ideal for Psychology, Counseling, Mass Communication, and Education.",
  },
];

export function getPresetsForGroup(groupCode: string): IntermediateSubjectCombo[] {
  return INTERMEDIATE_COMBO_PRESETS.filter((p) => p.groupCode === groupCode);
}

export function validateElectiveSelection(
  electiveNames: string[],
  requiredCount = 3
): { valid: boolean; error?: string } {
  const unique = Array.from(new Set(electiveNames.map((n) => n.trim()).filter(Boolean)));
  if (unique.length !== requiredCount) {
    return {
      valid: false,
      error: `Please select exactly ${requiredCount} elective subjects (currently ${unique.length}).`,
    };
  }
  return { valid: true };
}

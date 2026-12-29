export interface PastPaperView {
  id: string;
  subjectId: string;
  subjectName: string;
  classGrade: number;
  boardName: string;
  year: number;
  title: string;
  fileUrl: string;
  fileName: string;
  permissionConfirmed: boolean;
  permissionSource: string;
}

export function isSafePaperUrl(rawUrl: string): boolean {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validatePastPaperInput(input: {
  title: string;
  boardName: string;
  year: number;
  fileUrl: string;
  permissionConfirmed: boolean;
  permissionSource: string;
}): { valid: boolean; error?: string } {
  if (!input.permissionConfirmed) {
    return {
      valid: false,
      error: "You must confirm that Shaheed Muhammad Wazir Academy has permission or owns the copyright to share this paper.",
    };
  }
  if ((input.permissionSource || "").trim().length < 5) {
    return {
      valid: false,
      error: "Please specify the permission source (e.g. 'Written Board Permission' or 'Shaheed Muhammad Wazir Academy Original Model Paper').",
    };
  }
  if ((input.title || "").trim().length < 3) {
    return { valid: false, error: "Paper title must be at least 3 characters." };
  }
  if ((input.boardName || "").trim().length < 2) {
    return { valid: false, error: "Please enter the board or source name." };
  }
  if (!Number.isInteger(input.year) || input.year < 1990 || input.year > 2035) {
    return { valid: false, error: "Enter a valid year between 1990 and 2035." };
  }
  if (!isSafePaperUrl(input.fileUrl)) {
    return { valid: false, error: "Paper URL must be an https:// link or a safe relative path starting with /." };
  }
  return { valid: true };
}

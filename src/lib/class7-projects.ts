import path from "node:path";

export const ALLOWED_PROJECT_EXTENSIONS = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".doc",
  ".docx",
] as const;

export const MAX_PROJECT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const PROJECT_STATUSES = [
  "SUBMITTED",
  "FEEDBACK_GIVEN",
  "RESUBMIT_REQUESTED",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export function validateProjectFile(fileName: string, sizeBytes: number): {
  valid: boolean;
  error?: string;
  extension?: string;
} {
  const ext = path.extname(fileName || "").toLowerCase();
  if (!ALLOWED_PROJECT_EXTENSIONS.includes(ext as (typeof ALLOWED_PROJECT_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: "Allowed project file types: PDF, PNG, JPG, WEBP, DOC, or DOCX.",
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { valid: false, error: "Selected file is empty." };
  }
  if (sizeBytes > MAX_PROJECT_FILE_BYTES) {
    return { valid: false, error: "Project file must be 10 MB or smaller." };
  }
  return { valid: true, extension: ext };
}

export function isValidProjectMagicBytes(buffer: Buffer, ext: string): boolean {
  if (ext === ".pdf") {
    return buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (ext === ".png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === ".webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".docx") {
    // ZIP magic bytes PK\x03\x04
    return buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b;
  }
  if (ext === ".doc") {
    // OLE2 compound document magic bytes
    return (
      buffer.length >= 4 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0
    );
  }
  return false;
}

export function getProjectStatusMeta(status: string): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case "FEEDBACK_GIVEN":
      return {
        label: "Feedback Given",
        badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      };
    case "RESUBMIT_REQUESTED":
      return {
        label: "Resubmit Requested",
        badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
      };
    default:
      return {
        label: "Submitted",
        badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
      };
  }
}

export function sanitizeProjectDisplayName(name: string): string {
  return path.basename(name || "project").replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 120);
}

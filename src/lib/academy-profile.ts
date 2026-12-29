import { db } from "@/lib/db";

export interface AcademyProfileData {
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  campusPhotoUrl: string | null;
  aboutPhotoUrl: string | null;
  showPublicCounts: boolean;
}

export const EMPTY_ACADEMY_PROFILE: AcademyProfileData = {
  address: null,
  phone: null,
  whatsapp: null,
  email: null,
  campusPhotoUrl: null,
  aboutPhotoUrl: null,
  showPublicCounts: false,
};

export function sanitizeOptionalText(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function sanitizePublicUrl(raw: string | null | undefined): string | null {
  const cleaned = sanitizeOptionalText(raw);
  if (!cleaned) return null;
  if (
    cleaned.startsWith("/") ||
    cleaned.startsWith("https://") ||
    cleaned.startsWith("http://")
  ) {
    return cleaned;
  }
  return null;
}

export function buildWhatsAppHref(raw: string | null | undefined): string | null {
  const cleaned = sanitizeOptionalText(raw);
  if (!cleaned) return null;
  const digits = cleaned.replace(/[^\d]/g, "");
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}`;
}

export function hasContactDetails(profile: AcademyProfileData): boolean {
  return Boolean(
    profile.address || profile.phone || profile.whatsapp || profile.email
  );
}

export async function getAcademyProfile(): Promise<AcademyProfileData> {
  try {
    const row = await db.academyProfile.findUnique({
      where: { id: "default" },
    });
    if (!row) return EMPTY_ACADEMY_PROFILE;
    return {
      address: sanitizeOptionalText(row.address),
      phone: sanitizeOptionalText(row.phone),
      whatsapp: sanitizeOptionalText(row.whatsapp),
      email: sanitizeOptionalText(row.email),
      campusPhotoUrl: sanitizePublicUrl(row.campusPhotoUrl),
      aboutPhotoUrl: sanitizePublicUrl(row.aboutPhotoUrl),
      showPublicCounts: Boolean(row.showPublicCounts),
    };
  } catch {
    return EMPTY_ACADEMY_PROFILE;
  }
}

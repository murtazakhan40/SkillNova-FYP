"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeOptionalText, sanitizePublicUrl } from "@/lib/academy-profile";

const OptionalUrlSchema = z
  .string()
  .max(500)
  .optional()
  .refine(
    (val) => {
      if (!val || val.trim() === "") return true;
      const t = val.trim();
      return t.startsWith("/") || t.startsWith("https://") || t.startsWith("http://");
    },
    { message: "Photo URL must start with https://, http://, or /" }
  );

const AcademyProfileSchema = z.object({
  address: z.string().max(400).optional(),
  phone: z.string().max(60).optional(),
  whatsapp: z.string().max(60).optional(),
  email: z
    .string()
    .max(160)
    .optional()
    .refine(
      (val) => !val || val.trim() === "" || z.string().email().safeParse(val.trim()).success,
      { message: "Please enter a valid email address." }
    ),
  campusPhotoUrl: OptionalUrlSchema,
  aboutPhotoUrl: OptionalUrlSchema,
});

export async function updateAcademyProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { error: "Only administrators can update academy settings." };
  }

  const parsed = AcademyProfileSchema.safeParse({
    address: String(formData.get("address") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    email: String(formData.get("email") ?? ""),
    campusPhotoUrl: String(formData.get("campusPhotoUrl") ?? ""),
    aboutPhotoUrl: String(formData.get("aboutPhotoUrl") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid academy profile details.",
    };
  }

  const data = {
    address: sanitizeOptionalText(parsed.data.address),
    phone: sanitizeOptionalText(parsed.data.phone),
    whatsapp: sanitizeOptionalText(parsed.data.whatsapp),
    email: sanitizeOptionalText(parsed.data.email),
    campusPhotoUrl: sanitizePublicUrl(parsed.data.campusPhotoUrl),
    aboutPhotoUrl: sanitizePublicUrl(parsed.data.aboutPhotoUrl),
    showPublicCounts: formData.get("showPublicCounts") === "on",
  };

  await db.academyProfile.upsert({
    where: { id: "default" },
    create: { id: "default", ...data },
    update: data,
  });

  await db.auditLog.create({
    data: {
      action: "UPDATE_ACADEMY_PROFILE",
      entity: "AcademyProfile",
      entityId: "default",
      userId: user.id,
      details: JSON.stringify({
        updatedFields: Object.entries(data)
          .filter(([, v]) => v !== null)
          .map(([k]) => k),
      }),
    },
  });

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/dashboard/admin/settings");

  return { success: true };
}

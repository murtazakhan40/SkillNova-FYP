"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { destroySession, requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  generateEmailVerificationToken,
  generateSixDigitCode,
  hashOtp,
  verifyOtpHash,
} from "@/lib/security-auth";
import {
  buildAdminOtpEmail,
  buildVerificationEmail,
  sendEmail,
} from "@/lib/mailer";

/**
 * Logout from ALL devices by incrementing `User.sessionVersion` in PostgreSQL,
 * clearing the current browser cookie, and recording an audit trace.
 */
export async function logoutAllDevicesAction() {
  const user = await requireAuth();

  await db.user.update({
    where: { id: user.id },
    data: { sessionVersion: { increment: 1 } },
  });

  await db.auditLog.create({
    data: {
      action: "AUTH_LOGOUT_ALL_DEVICES",
      entity: "User",
      entityId: user.id,
      userId: user.id,
      details: JSON.stringify({ reason: "User requested global logout" }),
    },
  });

  await destroySession();
  redirect("/login?logged_out_all=true");
}

/**
 * Generates a single-use 24-hour email verification token.
 */
export async function requestEmailVerificationAction() {
  const user = await requireAuth();
  const token = generateEmailVerificationToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await db.emailVerificationToken.create({
    data: {
      userId: user.id,
      email: user.email,
      token,
      expiresAt,
    },
  });

  const appBase = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyPath = `/verify-email?token=${token}`;
  const fullUrl = `${appBase.replace(/\/$/, "")}${verifyPath}`;
  const mail = buildVerificationEmail(fullUrl);
  const emailResult = await sendEmail({
    to: user.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });

  return {
    success: true,
    emailSent: emailResult.delivered,
    verifyUrl: verifyPath,
    demoToken: process.env.NODE_ENV !== "production" ? token : undefined,
  };
}

/**
 * Consumes a valid single-use email verification token and marks the user email verified.
 */
export async function confirmEmailVerificationAction(token: string) {
  const trimmed = (token || "").trim();
  if (!trimmed) return { success: false, error: "Verification token is required." };

  const record = await db.emailVerificationToken.findUnique({ where: { token: trimmed } });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    return { success: false, error: "This verification link is invalid or has expired." };
  }

  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: { emailVerified: true, emailVerifiedAt: new Date() },
    });
    await tx.emailVerificationToken.deleteMany({ where: { userId: record.userId } });
    await tx.auditLog.create({
      data: {
        action: "EMAIL_VERIFIED",
        entity: "User",
        entityId: record.userId,
        userId: record.userId,
        details: JSON.stringify({ verifiedAt: new Date().toISOString() }),
      },
    });
  });

  revalidatePath("/dashboard/student/profile");
  return { success: true };
}

/**
 * Generates a hashed 6-digit two-step code for Admin verification (valid 10 minutes).
 */
export async function sendAdminTwoStepCodeAction() {
  const admin = await requireRole(["ADMIN"]);
  const code = generateSixDigitCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.adminTwoStepCode.create({
    data: {
      userId: admin.id,
      codeHash: hashOtp(code),
      expiresAt,
    },
  });

  await db.auditLog.create({
    data: {
      action: "ADMIN_2FA_CODE_ISSUED",
      entity: "User",
      entityId: admin.id,
      userId: admin.id,
      details: JSON.stringify({ expiresInMins: 10 }),
    },
  });

  const mail = buildAdminOtpEmail(code);
  const emailResult = await sendEmail({
    to: admin.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });

  return {
    success: true,
    emailSent: emailResult.delivered,
    demoCode: process.env.NODE_ENV !== "production" ? code : undefined,
  };
}

/**
 * Verifies an Admin two-step 6-digit code using constant-time hash comparison.
 */
export async function verifyAdminTwoStepCodeAction(code: string) {
  const admin = await requireRole(["ADMIN"]);
  const record = await db.adminTwoStepCode.findFirst({
    where: {
      userId: admin.id,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record || !verifyOtpHash(code || "", record.codeHash)) {
    return { success: false, error: "Invalid or expired 6-digit code." };
  }

  await db.adminTwoStepCode.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  await db.auditLog.create({
    data: {
      action: "ADMIN_2FA_VERIFIED",
      entity: "User",
      entityId: admin.id,
      userId: admin.id,
      details: JSON.stringify({ verifiedAt: new Date().toISOString() }),
    },
  });

  return { success: true };
}

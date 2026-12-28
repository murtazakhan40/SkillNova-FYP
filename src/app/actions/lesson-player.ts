"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_NOTE_LENGTH = 10000;

async function authorizeLessonAccess(userId: string, userRole: string, lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      section: {
        select: {
          course: {
            select: {
              id: true,
              slug: true,
              instructorId: true,
            },
          },
        },
      },
    },
  });

  if (!lesson) {
    throw new Error("Lesson not found.");
  }

  const course = lesson.section.course;
  const isPrivileged = userRole === "ADMIN" || course.instructorId === userId;

  if (!isPrivileged) {
    const enrollment = await db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: course.id,
        },
      },
      select: { id: true },
    });

    if (!enrollment) {
      throw new Error("Enrollment required to access this lesson.");
    }
  }

  return course;
}

/**
 * Saves or updates a student's private study note for a lesson in PostgreSQL.
 */
export async function saveLessonNoteAction(
  lessonId: string,
  content: string
): Promise<{ success: boolean; updatedAt?: string; error?: string }> {
  try {
    const user = await requireAuth();
    await authorizeLessonAccess(user.id, user.role, lessonId);

    const trimmed = (content || "").slice(0, MAX_NOTE_LENGTH);

    const saved = await db.lessonNote.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId,
        },
      },
      update: { content: trimmed },
      create: {
        userId: user.id,
        lessonId,
        content: trimmed,
      },
      select: { updatedAt: true },
    });

    return {
      success: true,
      updatedAt: saved.updatedAt.toISOString(),
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save note.",
    };
  }
}

/**
 * Deletes the authenticated user's private note for a lesson from PostgreSQL.
 */
export async function deleteLessonNoteAction(
  lessonId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await requireAuth();
    await authorizeLessonAccess(user.id, user.role, lessonId);

    await db.lessonNote.deleteMany({
      where: {
        userId: user.id,
        lessonId,
      },
    });

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete note.",
    };
  }
}

/**
 * Records the user's latest watched lesson & timestamp for "Continue Watching".
 * Does NOT mark the lesson completed.
 */
export async function recordLessonWatchAction(
  lessonId: string,
  positionSec: number = 0
): Promise<{ success: boolean }> {
  try {
    const user = await requireAuth();
    const course = await authorizeLessonAccess(user.id, user.role, lessonId);
    const safePos = Math.max(0, Math.floor(Number.isFinite(positionSec) ? positionSec : 0));

    await db.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId,
        },
      },
      update: {
        lastWatchedAt: new Date(),
        ...(safePos > 0 ? { lastPositionSec: safePos } : {}),
      },
      create: {
        userId: user.id,
        lessonId,
        isCompleted: false,
        lastWatchedAt: new Date(),
        lastPositionSec: safePos,
      },
    });

    revalidatePath(`/courses/${course.slug}`);
    return { success: true };
  } catch {
    return { success: false };
  }
}

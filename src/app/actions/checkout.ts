"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * 1. Create or Retrieve Pending Order (JazzCash / Easypaisa / Bank Transfer Verification)
 * Reads canonical course price directly from database. Never trusts client price.
 */
export async function initiateCourseOrderAction(courseId: string) {
  const user = await requireAuth();

  const course = await db.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    throw new Error("Course not found.");
  }

  // Free course policy: free courses bypass payment checkout
  if (course.price <= 0) {
    throw new Error("Free courses do not require payment. Please use direct enrollment.");
  }

  const existingEnrollment = await db.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  if (existingEnrollment) {
    redirect(`/courses/${course.slug}/learn`);
  }

  // Reuse existing active order (PENDING or AWAITING_VERIFICATION)
  const recentPendingOrder = await db.order.findFirst({
    where: {
      userId: user.id,
      courseId: course.id,
      status: { in: ["PENDING", "AWAITING_VERIFICATION"] },
    },
    orderBy: { createdAt: "desc" },
  });

  if (recentPendingOrder) {
    return {
      orderId: recentPendingOrder.id,
      orderNumber: recentPendingOrder.orderNumber,
      amount: recentPendingOrder.amount,
      currency: recentPendingOrder.currency,
      courseSlug: course.slug,
      courseTitle: course.title,
    };
  }

  const orderSuffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  const orderNumber = `ORD-2026-${orderSuffix}`;
  const idempotencyKey = `idemp_${user.id}_${course.id}_${crypto.randomUUID()}`;

  const newOrder = await db.order.create({
    data: {
      orderNumber,
      userId: user.id,
      courseId: course.id,
      amount: course.price, // STRICT: Canonical database price
      currency: "PKR",
      status: "PENDING",
      provider: "MANUAL_VERIFICATION",
      idempotencyKey,
    },
  });

  return {
    orderId: newOrder.id,
    orderNumber: newOrder.orderNumber,
    amount: newOrder.amount,
    currency: newOrder.currency,
    courseSlug: course.slug,
    courseTitle: course.title,
  };
}

/**
 * 2. Cancel Pending Order
 */
export async function cancelOrderAction(orderNumber: string) {
  const user = await requireAuth();

  const order = await db.order.findUnique({
    where: { orderNumber },
    include: { course: true },
  });

  if (!order || order.userId !== user.id) {
    throw new Error("Order not found or unauthorized.");
  }

  if (order.status === "PENDING") {
    await db.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED" },
    });
  }

  redirect(`/courses/${order.course.slug}?checkout_cancelled=true`);
}

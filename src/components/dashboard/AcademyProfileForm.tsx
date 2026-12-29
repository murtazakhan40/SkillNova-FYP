"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  AlertCircle,
  Users,
  BookOpen,
  Wallet,
  ArrowRight,
} from "lucide-react";
import { updateAcademyProfileAction } from "@/app/actions/academy-profile";
import type { AcademyProfileData } from "@/lib/academy-profile";

interface AcademyProfileFormProps {
  initial: AcademyProfileData;
}

export function AcademyProfileForm({ initial }: AcademyProfileFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    const formData = new FormData(e.currentTarget);

    try {
      const result = await updateAcademyProfileAction(formData);
      if (result.error) {
        setFeedback({ type: "error", message: result.error });
      } else {
        setFeedback({
          type: "success",
          message:
            "Academy details saved. Empty fields remain hidden on public pages.",
        });
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to save academy details.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editable Academy Contact & Photos Card */}
      <div className="bg-white dark:bg-[#0F2248] rounded-3xl border border-slate-200/90 dark:border-[#5EEAD4]/20 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 dark:border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#0B1B3A] dark:text-white">
              Academy Contact Details &amp; Photos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
              Leave any field empty to hide it on the public website. No placeholder info is invented.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] text-[11px] font-bold border border-[#99F6E4] dark:border-[#5EEAD4]/30 self-start">
            Live Public Site
          </span>
        </div>

        {feedback && (
          <div
            role="status"
            className={`p-3.5 rounded-2xl flex items-center gap-2 text-xs font-semibold border ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="ap-phone"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <Phone className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>Phone Number</span>
              </label>
              <input
                id="ap-phone"
                type="text"
                name="phone"
                defaultValue={initial.phone ?? ""}
                placeholder="Leave blank to hide"
                className="glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ap-whatsapp"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>WhatsApp Number</span>
              </label>
              <input
                id="ap-whatsapp"
                type="text"
                name="whatsapp"
                defaultValue={initial.whatsapp ?? ""}
                placeholder="Include country code, or leave blank"
                className="glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ap-email"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <Mail className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>Official Email</span>
              </label>
              <input
                id="ap-email"
                type="email"
                name="email"
                defaultValue={initial.email ?? ""}
                placeholder="Leave blank to hide"
                className="glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ap-address"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>Academy Address</span>
              </label>
              <input
                id="ap-address"
                type="text"
                name="address"
                defaultValue={initial.address ?? ""}
                placeholder="Leave blank to hide"
                className="glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ap-campus-photo"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>Campus / Hero Photo URL</span>
              </label>
              <input
                id="ap-campus-photo"
                type="text"
                name="campusPhotoUrl"
                defaultValue={initial.campusPhotoUrl ?? ""}
                placeholder="/images/... or https://... (optional)"
                className="glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ap-about-photo"
                className="flex items-center gap-1.5 font-bold text-[#0B1B3A] dark:text-white"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>About Page Photo URL</span>
              </label>
              <input
                id="ap-about-photo"
                type="text"
                name="aboutPhotoUrl"
                defaultValue={initial.aboutPhotoUrl ?? ""}
                placeholder="/images/... or https://... (optional)"
                className="glass-input"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#F5FBFA] dark:bg-[#0B1B3A] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/25 cursor-pointer">
            <input
              type="checkbox"
              name="showPublicCounts"
              defaultChecked={initial.showPublicCounts}
              className="mt-0.5 w-4 h-4 accent-[#0F766E] rounded cursor-pointer"
            />
            <div>
              <div className="font-bold text-[#0B1B3A] dark:text-white">
                Show student &amp; course counts on the Home page
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                Off by default. Turn on when you want visitors to see live database counts for courses, students, and approved teachers.
              </div>
            </div>
          </label>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#0F766E] hover:bg-[#0D645D] text-white shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>{isSaving ? "Saving..." : "Save Academy Details"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Quick Admin Management Links for Fees, Teachers & Courses */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/admin/school-fees"
          className="p-5 rounded-2xl bg-white dark:bg-[#0F2248] border border-slate-200/90 dark:border-[#5EEAD4]/20 hover:border-[#0F766E] shadow-xs flex items-start justify-between gap-3 transition-colors group"
        >
          <div className="space-y-1">
            <div className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#0B1B3A] dark:text-white pt-1">
              Manage Fees
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              Class fee plans, discounts &amp; receipts
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/dashboard/admin/users"
          className="p-5 rounded-2xl bg-white dark:bg-[#0F2248] border border-slate-200/90 dark:border-[#5EEAD4]/20 hover:border-[#0F766E] shadow-xs flex items-start justify-between gap-3 transition-colors group"
        >
          <div className="space-y-1">
            <div className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#0B1B3A] dark:text-white pt-1">
              Manage Teachers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              Approve teachers, roles &amp; profiles
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/dashboard/admin/courses"
          className="p-5 rounded-2xl bg-white dark:bg-[#0F2248] border border-slate-200/90 dark:border-[#5EEAD4]/20 hover:border-[#0F766E] shadow-xs flex items-start justify-between gap-3 transition-colors group"
        >
          <div className="space-y-1">
            <div className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#0B1B3A] dark:text-white pt-1">
              Manage Courses
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              Titles, prices, photos &amp; publishing
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

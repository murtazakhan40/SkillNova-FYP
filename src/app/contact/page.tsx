import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  buildWhatsAppHref,
  getAcademyProfile,
  hasContactDetails,
} from "@/lib/academy-profile";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  ArrowRight,
  Settings,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us | Shaheed Muhammad Wazir Academy",
  description:
    "Contact Shaheed Muhammad Wazir Academy (SMWA) for Class 1–12 and skill course admissions.",
};

export default async function ContactPage() {
  const profile = await getAcademyProfile();
  const showContact = hasContactDetails(profile);
  const whatsappHref = buildWhatsAppHref(profile.whatsapp);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFA] dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#F5FBFA]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] border border-[#99F6E4] dark:border-[#5EEAD4]/30">
            Contact SMWA
          </span>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight">
            Contact Shaheed Muhammad Wazir Academy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Reach out for help with Class 1–12 admissions, Online Live classes, Recorded Lectures, Practical Labs, or fee verification.
          </p>
        </div>

        {showContact ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.phone && (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 shadow-sm space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Phone
                </div>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  className="text-base font-extrabold text-[#0B1B3A] dark:text-white hover:text-[#0F766E] dark:hover:text-[#5EEAD4]"
                >
                  {profile.phone}
                </a>
              </div>
            )}

            {profile.whatsapp && whatsappHref && (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 shadow-sm space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  WhatsApp
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-base font-extrabold text-[#0F766E] dark:text-[#5EEAD4] hover:underline"
                >
                  <span>{profile.whatsapp}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {profile.email && (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 shadow-sm space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email
                </div>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-base font-extrabold text-[#0B1B3A] dark:text-white hover:text-[#0F766E] dark:hover:text-[#5EEAD4] break-all"
                >
                  {profile.email}
                </a>
              </div>
            )}

            {profile.address && (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 shadow-sm space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Address
                </div>
                <p className="text-sm font-bold text-[#0B1B3A] dark:text-white">
                  {profile.address}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0F2248] border border-dashed border-[#0F766E]/40 space-y-3">
            <h2 className="text-base font-extrabold">
              Contact details not added yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Official phone, WhatsApp, email, and address can be added anytime from the Admin Settings panel.
            </p>
            <div className="text-xs font-mono text-[#0F766E] dark:text-[#5EEAD4] space-y-1">
              <div>• Phone: [TO BE PROVIDED]</div>
              <div>• WhatsApp: [TO BE PROVIDED]</div>
              <div>• Email: [TO BE PROVIDED]</div>
              <div>• Address: [TO BE PROVIDED]</div>
              <div>• Office Hours: [TO BE PROVIDED]</div>
            </div>
            <Link
              href="/dashboard/admin/settings"
              className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-full text-xs font-bold bg-[#0F766E] text-white hover:bg-[#0D645D]"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin: Add Contact Details</span>
            </Link>
          </div>
        )}

        <div className="p-6 rounded-2xl bg-white dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold">Ready to apply?</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Submit your admission form online in a few simple steps.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#FF6B5E] text-[#0B1B3A] hover:bg-[#F05244] whitespace-nowrap"
          >
            <span>Apply Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

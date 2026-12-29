import React from "react";
import Link from "next/link";
import { SkillNovaLogo } from "@/components/brand/SkillNovaLogo";
import { GraduationCap, Mail, Phone, MapPin, MessageCircle, Shield, Award } from "lucide-react";
import {
  buildWhatsAppHref,
  getAcademyProfile,
  hasContactDetails,
} from "@/lib/academy-profile";

export async function Footer() {
  const profile = await getAcademyProfile();
  const showContact = hasContactDetails(profile);
  const whatsappHref = buildWhatsAppHref(profile.whatsapp);
  return (
    <footer className="bg-[#0B1B3A] text-slate-300 border-t border-slate-800">
      {/* Top Banner Feature Strip */}
      <div className="border-b border-white/10 bg-[#060E1E]/65 backdrop-blur-xl py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <div className="w-12 h-12 rounded-xl bg-[#0F766E]/25 border border-[#5EEAD4]/30 flex items-center justify-center text-[#5EEAD4] shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Industry-Aligned Syllabi</h4>
              <p className="text-xs text-slate-400">Curated with leading software engineering firms.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <div className="w-12 h-12 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-blue-400 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Verified Credentials</h4>
              <p className="text-xs text-slate-400">Digital completion certificates with online verification.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">BS CS Final Year Standard</h4>
              <p className="text-xs text-slate-400">Engineered with high academic rigor and clean design.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Bio */}
        <div className="lg:col-span-2 space-y-4">
          <SkillNovaLogo variant="light" size="lg" />
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            Shaheed Muhammad Wazir Academy is a next-generation web-based learning management ecosystem
            designed to empower developers, computer science undergraduates, and tech professionals with cutting-edge technical skills.
          </p>
          <div className="flex items-center gap-3 pt-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0F766E]/25 text-[#5EEAD4] border border-[#5EEAD4]/30">
              SMWA
            </span>
            <span className="text-xs text-slate-300">Online · Recorded · Practical · School (1–12)</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            Platform
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/" className="hover:text-[#FF6B5E] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/courses" className="hover:text-[#FF6B5E] transition-colors">
                All Courses
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#5EEAD4] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#5EEAD4] transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/admission-policy" className="hover:text-[#5EEAD4] transition-colors">
                Admission Policy
              </Link>
            </li>
            <li>
              <Link href="/fee-refund-policy" className="hover:text-[#5EEAD4] transition-colors">
                Fee &amp; Refund Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Portals */}
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            Portals & RBAC
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/dashboard/student" className="hover:text-[#FF6B5E] transition-colors">
                Student Dashboard
              </Link>
            </li>
            <li>
              <Link href="/dashboard/trainer" className="hover:text-[#FF6B5E] transition-colors">
                Trainer Studio
              </Link>
            </li>
            <li>
              <Link href="/dashboard/admin" className="hover:text-[#FF6B5E] transition-colors">
                Admin Console
              </Link>
            </li>
            <li>
              <Link href="/verify" className="hover:text-[#FF6B5E] transition-colors">
                Verify Certificate
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact info — only shown when configured in Admin Settings */}
        {showContact && (
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Support &amp; Contact
            </h3>
            <ul className="space-y-3 text-xs text-slate-300">
              {profile.email && (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <a
                    href={`mailto:${profile.email}`}
                    className="hover:text-[#5EEAD4] transition-colors break-all"
                  >
                    {profile.email}
                  </a>
                </li>
              )}
              {profile.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="hover:text-[#5EEAD4] transition-colors"
                  >
                    {profile.phone}
                  </a>
                </li>
              )}
              {profile.whatsapp && whatsappHref && (
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#5EEAD4] shrink-0" />
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#5EEAD4] transition-colors"
                  >
                    WhatsApp: {profile.whatsapp}
                  </a>
                </li>
              )}
              {profile.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" />
                  <span>{profile.address}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800 py-6 bg-[#060E1E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Shaheed Muhammad Wazir Academy. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#5EEAD4] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#5EEAD4] transition-colors">
              Terms of Service
            </Link>
            <Link href="/admission-policy" className="hover:text-[#5EEAD4] transition-colors">
              Admission Policy
            </Link>
            <Link href="/fee-refund-policy" className="hover:text-[#5EEAD4] transition-colors">
              Fee &amp; Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

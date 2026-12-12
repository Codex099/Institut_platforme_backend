"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Phone,
  Mail,
  Clock,
  Lock,
  UserPlus,
  BookOpen,
  Home,
  ArrowLeft,
  ArrowRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

interface FooterProps {
  currentLang?: Lang;
}

interface FooterBranch {
  id: number | string;
  name: string;
  city?: string;
  address?: string;
  phone?: string;
}

export const Footer: React.FC<FooterProps> = ({ currentLang = "ar" }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const isEN = currentLang === "en";
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const cms = useSiteContent();
  const [dbBranches, setDbBranches] = useState<FooterBranch[]>([]);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setDbBranches(data);
      })
      .catch(() => {});
  }, []);

  const visibleBranches = dbBranches.slice(0, 4);

  return (
    <footer
      id="contact"
      className="relative bg-[#150426] text-purple-100 pt-10 sm:pt-14 pb-24 sm:pb-10 overflow-hidden"
    >
      {/* Subtle ambient background glows */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#601A97]/25 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-[#F5C443]/10 blur-[110px]" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main 3-Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10">
          {/* 1. Brand Identity + Contact Cards */}
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#F5C443]/70 shadow-lg shrink-0 bg-white">
                <img
                  src="/logo.jpg"
                  alt={t.brand_title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xl font-black text-white block leading-tight break-words">
                  {isEN ? t.brand_title : "المعهد الدولي لتعليم اللغات"}
                </span>
                <span className="text-xs text-[#F5C443] font-bold block break-words mt-0.5">
                  {isEN ? t.brand_sub : cms.institute_slogan || t.brand_sub}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-purple-200/80 font-medium leading-relaxed break-words max-w-md">
              {isEN ? t.footer.desc : cms.footer_desc || t.footer.desc}
            </p>

            {/* Contact Info Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {cms.phone && (
                <a
                  href={`tel:${cms.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#F5C443]/15 text-[#F5C443] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] text-purple-300 block font-bold">
                      {isEN ? "Hotline" : "الخط المباشر"}
                    </span>
                    <strong className="text-xs font-mono text-white block truncate" dir="ltr">
                      {cms.phone}
                    </strong>
                  </div>
                </a>
              )}

              {cms.email && (
                <a
                  href={`mailto:${cms.email}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#F5C443]/15 text-[#F5C443] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] text-purple-300 block font-bold">
                      {isEN ? "Email" : "البريد الإلكتروني"}
                    </span>
                    <strong className="text-xs font-mono text-white block truncate">
                      {cms.email}
                    </strong>
                  </div>
                </a>
              )}

              {cms.working_hours && (
                <div className="sm:col-span-2 flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                  <span className="w-9 h-9 rounded-xl bg-[#F5C443]/15 text-[#F5C443] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] text-purple-300 block font-bold">
                      {isEN ? "Working Hours" : "أوقات الاستقبال"}
                    </span>
                    <span className="text-xs font-bold text-white block">
                      {cms.working_hours}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Quick Navigation */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#F5C443]" />
              <span>{t.footer.links_title}</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-bold">
              <li>
                <a
                  href="#"
                  className="p-2.5 rounded-xl text-purple-100 hover:text-[#F5C443] hover:bg-white/5 flex items-center justify-between transition-all group"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Home className="w-4 h-4 text-[#F5C443]/80" />
                    <span>{t.nav.home}</span>
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li>
                <a
                  href="#courses"
                  className="p-2.5 rounded-xl text-purple-100 hover:text-[#F5C443] hover:bg-white/5 flex items-center justify-between transition-all group"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#F5C443]/80" />
                    <span>{t.nav.courses}</span>
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li>
                <a
                  href="#branches"
                  className="p-2.5 rounded-xl text-purple-100 hover:text-[#F5C443] hover:bg-white/5 flex items-center justify-between transition-all group"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#F5C443]/80" />
                    <span>{t.nav.branches}</span>
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li>
                <Link
                  href="/register"
                  className="p-2.5 rounded-xl text-[#F5C443] hover:bg-[#F5C443]/10 flex items-center justify-between font-black transition-all group"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <UserPlus className="w-4 h-4" />
                    <span>{t.nav.register_now}</span>
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="p-2.5 rounded-xl text-purple-100 hover:text-[#F5C443] hover:bg-white/5 flex items-center justify-between transition-all group"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#F5C443]/80" />
                    <span>{t.nav.login}</span>
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Featured Campuses 2x2 Grid */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F5C443]" />
                <span>{t.footer.branches_title}</span>
              </h4>
              {dbBranches.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-[#F5C443]">
                  {dbBranches.length} {isEN ? "Campuses" : "فرع"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {visibleBranches.map((b) => (
                <Link
                  key={b.id}
                  href={`/branches/${b.id}`}
                  className="group p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-[#F5C443]/40 transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#F5C443] bg-[#F5C443]/10 px-2 py-0.5 rounded-full">
                      <MapPin className="w-3 h-3" />
                      <span>{b.city || (isEN ? "Algeria" : "الجزائر")}</span>
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5 text-purple-300 group-hover:text-[#F5C443] transition-colors" />
                  </div>
                  <div>
                    <div className="font-black text-white truncate">{b.name}</div>
                    {b.address && (
                      <div className="text-[11px] text-purple-200/70 truncate mt-0.5">
                        {b.address}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {dbBranches.length > 4 && (
              <a
                href="#branches"
                className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-black text-[#F5C443] flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {isEN
                    ? `Browse All ${dbBranches.length} Campuses`
                    : `استعراض جميع الفروع (${dbBranches.length})`}
                </span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Accreditation Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-purple-200/75 font-semibold gap-4 text-center sm:text-start">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#F5C443] shrink-0" />
            <p>{isEN ? t.footer.copyright : cms.footer_copyright || t.footer.copyright}</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="#contact" className="hover:text-[#F5C443] transition-colors">
              {t.footer.terms}
            </a>
            <span className="text-white/20">|</span>
            <a href="#contact" className="hover:text-[#F5C443] transition-colors">
              {t.footer.privacy}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

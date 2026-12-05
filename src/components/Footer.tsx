"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Send, CheckCircle2, Building2, Globe, Phone, Mail, Clock, Lock } from "lucide-react";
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
  const cms = useSiteContent();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [dbBranches, setDbBranches] = useState<FooterBranch[]>([]);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setDbBranches(data);
      })
      .catch(() => {});
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes("@")) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer
      id="contact"
      className="bg-[#F4EFFA] border-t border-purple-200/70 text-[#48286A] pt-12 sm:pt-16 pb-24 sm:pb-10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-purple-200/70">
          {/* Identity */}
          <div className="lg:col-span-4 min-w-0 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#2D0C4E] text-[#F5C443] flex items-center justify-center font-black text-xl shadow-md shrink-0">
                م
              </div>
              <div className="min-w-0">
                <span className="text-lg font-black text-[#1F0B36] block leading-tight break-words">
                  {currentLang === "ar" ? (cms.institute_name || t.brand_title) : t.brand_title}
                </span>
                <span className="text-[11px] text-[#7C6A90] font-bold block break-words">
                  {currentLang === "ar" ? (cms.institute_slogan || t.brand_sub) : t.brand_sub}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#5B4670] font-medium leading-relaxed break-words">
              {currentLang === "ar" ? (cms.footer_desc || t.footer.desc) : t.footer.desc}
            </p>

            <div className="space-y-2 text-xs text-[#3D235A] font-medium">
              {cms.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#5C248B] shrink-0" />
                  <strong className="font-mono text-[#1F0B36]" dir="ltr">
                    {cms.phone}
                  </strong>
                </div>
              )}
              {cms.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#5C248B] shrink-0" />
                  <strong className="font-mono text-[#1F0B36] break-all">{cms.email}</strong>
                </div>
              )}
              {cms.working_hours && (
                <div className="flex items-center gap-2 text-[11px] text-[#7C6A90]">
                  <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{cms.working_hours}</span>
                </div>
              )}
            </div>
          </div>

          {/* Branches from DB */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-black text-[#1F0B36]">{t.footer.branches_title}</h4>
            <div className="space-y-2 text-xs">
              {dbBranches.map((b) => (
                <Link
                  key={b.id}
                  href={`/branches/${b.id}`}
                  className="block p-2.5 rounded-xl bg-white/70 hover:bg-white border border-purple-100 transition-colors"
                >
                  <span className="font-bold text-[#1F0B36] flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-[#5C248B] shrink-0" />
                      <span className="truncate">{b.name}</span>
                    </span>
                    <span className="text-[10px] text-[#5C248B] font-bold shrink-0">{b.city}</span>
                  </span>
                  {b.address && <span className="text-[11px] text-[#7C6A90] block truncate mt-0.5">{b.address}</span>}
                </Link>
              ))}
            </div>
          </div>

          {/* Split Track Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-black text-[#1F0B36]">{t.footer.links_title}</h4>
            <ul className="space-y-2.5 text-xs font-bold">
              <li>
                <Link
                  href="/register?mode=presentiel"
                  className="min-h-[36px] text-[#1F0B36] hover:text-[#5C248B] inline-flex items-center gap-2 font-black"
                >
                  <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{t.nav.presentiel_register}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/register?mode=online"
                  className="min-h-[36px] text-[#1F0B36] hover:text-[#5C248B] inline-flex items-center gap-2 font-black"
                >
                  <Globe className="w-4 h-4 text-[#5C248B] shrink-0" />
                  <span>{t.nav.online_register}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="min-h-[36px] text-[#48286A] hover:text-[#1F0B36] inline-flex items-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.nav.login}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-black text-[#1F0B36]">{t.footer.newsletter_title}</h4>
            <p className="text-xs text-[#5B4670] font-medium leading-relaxed">
              {t.footer.newsletter_desc}
            </p>
            {subscribed ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {currentLang === "ar"
                    ? "تم الاشتراك بنجاح!"
                    : currentLang === "fr"
                      ? "Inscription confirmée !"
                      : "Subscribed!"}
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.footer.newsletter_ph}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D0C4E] bg-white font-medium"
                  required
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.footer.newsletter_btn}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7C6A90] font-semibold gap-3 text-center sm:text-start">
          <p>{currentLang === "ar" ? (cms.footer_copyright || t.footer.copyright) : t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <a href="#contact" className="hover:underline">{t.footer.terms}</a>
            <span>•</span>
            <a href="#contact" className="hover:underline">{t.footer.privacy}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

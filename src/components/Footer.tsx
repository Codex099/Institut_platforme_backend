"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Send, CheckCircle2, GraduationCap, Building2, Receipt, Sparkles, MapPin, Phone, Mail, Clock } from "lucide-react";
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
  const t = I18N_DATA[currentLang] || I18N_DATA["ar"];
  const cms = useSiteContent();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [dbBranches, setDbBranches] = useState<FooterBranch[]>([]);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbBranches(data);
        }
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
    <footer id="contact" className="bg-[#FAF5FB] border-t border-purple-100 text-[#48286A] pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* الأعمدة الأربعة */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-purple-100">
          
          {/* العمود 1: هوية المعهد والاعتمادات الدولية */}
          <div className="lg:col-span-4 flex flex-col space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-2xl shadow-md">
                ف
              </div>
              <div>
                <span className="text-xl font-black text-[#2D0C4E] block leading-none">
                  {cms.institute_name || t.brand_title}
                </span>
                <span className="text-[11px] text-[#7B6691] font-bold">
                  {cms.institute_slogan || t.brand_sub}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#5D4772] font-medium leading-relaxed">
              {cms.footer_desc || t.footer.desc}
            </p>

            {/* تفاصيل الاتصال المعتمدة */}
            <div className="pt-1 text-xs space-y-1.5 text-gray-700 font-medium">
              {cms.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                  <span>{currentLang === "ar" ? "الهاتف المركزي: " : "Phone: "}<strong className="font-mono text-[#2D0C4E]" dir="ltr">{cms.phone}</strong></span>
                </div>
              )}
              {cms.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                  <span>{currentLang === "ar" ? "البريد الإلكتروني: " : "Email: "}<strong className="font-mono text-gray-800">{cms.email}</strong></span>
                </div>
              )}
              {cms.working_hours && (
                <div className="flex items-center gap-2 text-[11px] text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{cms.working_hours}</span>
                </div>
              )}
            </div>

            {/* شارات الاعتمادات الدولية */}
            <div className="pt-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#A87900] block mb-2">
                {t.footer.accreditations_title}
              </span>
              <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold text-[#2D0C4E]">
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">DELF / DALF</span>
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">TOEFL</span>
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">IELTS</span>
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">DELE</span>
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">Goethe</span>
                <span className="bg-white px-3 py-1 rounded-md border border-purple-100 shadow-2xs">TÖMER</span>
              </div>
            </div>
          </div>

          {/* العمود 2: فروع المعهد بالجزائر (مربوطة بالداتابايز الحية) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <h4 className="text-sm font-black text-[#2D0C4E]">
                {t.footer.branches_title}
              </h4>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="قاعدة بيانات حية" />
            </div>
            <div className="space-y-2.5 text-xs text-[#5D4772]">
              {dbBranches.length > 0 ? (
                dbBranches.map((b) => (
                  <Link
                    key={b.id}
                    href={`/branches/${b.id}`}
                    className="group block p-2 rounded-xl hover:bg-purple-50/60 transition-colors border border-transparent hover:border-purple-100"
                  >
                    <span className="font-bold text-[#2D0C4E] group-hover:text-purple-900 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span>{b.name}</span>
                      </span>
                      <span className="text-[10px] text-purple-700 font-mono">📍 {b.city || "الجزائر"}</span>
                    </span>
                    <span className="text-[11px] text-gray-500 block truncate mt-0.5">{b.address}</span>
                    {b.phone && (
                      <span className="text-[10px] text-emerald-800 font-mono block mt-0.5">📞 {b.phone}</span>
                    )}
                  </Link>
                ))
              ) : (
                <div className="space-y-3">
                  <div>
                    <span className="font-bold text-[#2D0C4E] block">
                      {currentLang === "ar" ? "الجزائر العاصمة (المقر الدبلوماسي)" : "Algiers (Diplomatic HQ)"}
                    </span>
                    <span>{currentLang === "ar" ? "شارع ديدوش مراد / سيدي يحيى" : "Didouche Mourad / Sidi Yahia"}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[#2D0C4E] block">
                      {currentLang === "ar" ? "وهران الباهية" : "Oran Campus"}
                    </span>
                    <span>{currentLang === "ar" ? "حي العقيد لطفي، المجمع الأكاديمي" : "Akid Lotfi, Academic Complex"}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* العمود 3: روابط سريعة وبوابة الدخول */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-black text-[#2D0C4E] mb-4">
              {currentLang === "ar" ? "روابط هامة" : "Important Links"}
            </h4>
            <ul className="space-y-2 text-xs font-bold">
              <li>
                <Link href="/register" className="text-[#2D0C4E] hover:text-[#7626b3] transition-colors flex items-center gap-1.5 font-black">
                  <Sparkles className="w-3.5 h-3.5 text-[#F6CF57]" />
                  <span>{currentLang === "ar" ? "حجز مقعد أكاديمي" : "Online Registration"}</span>
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-[#2D0C4E] hover:text-[#7626b3] transition-colors flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 flex items-center justify-center text-xs">🔐</span>
                  <span>{currentLang === "ar" ? "تسجيل الدخول للمنصة" : "Staff Portal Login"}</span>
                </Link>
              </li>
              <li>
                <a href="#courses" className="text-gray-600 hover:text-[#2D0C4E] transition-colors">
                  {currentLang === "ar" ? "دليل الدورات والشهادات" : "Courses & Exams"}
                </a>
              </li>
              <li>
                <a href="#branches" className="text-gray-600 hover:text-[#2D0C4E] transition-colors">
                  {currentLang === "ar" ? "فروع ومراكز المعهد" : "Our Branches"}
                </a>
              </li>
            </ul>
          </div>

          {/* العمود 4: النشرة الإخبارية الأكاديمية */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-black text-[#2D0C4E] mb-2">
              {t.footer.newsletter_title}
            </h4>
            <p className="text-xs text-[#5D4772] font-medium leading-relaxed mb-3">
              {t.footer.newsletter_desc}
            </p>

            {subscribed ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{currentLang === "ar" ? "شكراً لانضمامك إلى النشرة الإخبارية!" : "Thank you for subscribing!"}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.footer.newsletter_ph}
                  className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2D0C4E] bg-white font-medium"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.footer.newsletter_btn}</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* الشريط السفلي */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7B6691] font-medium gap-4">
          <p>{cms.footer_copyright || t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:underline">{t.footer.terms}</a>
            <span>•</span>
            <a href="#" className="hover:underline">{t.footer.privacy}</a>
            <span>•</span>
            <a href="#" className="hover:underline">{t.footer.academic_acc}</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

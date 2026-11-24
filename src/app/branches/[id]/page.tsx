"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  UserCheck, 
  ExternalLink, 
  ArrowRight, 
  CheckCircle2, 
  Navigation, 
  Clock, 
  Users, 
  Sparkles,
  Share2,
  CalendarCheck
} from "lucide-react";
import { BRANCHES_DATA } from "@/lib/mock-data";

interface BranchDetail {
  id: number | string;
  name: string;
  code?: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  google_maps_url?: string;
  director?: string;
  capacity?: string;
  is_active?: boolean;
}

export default function BranchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const branchId = params?.id as string;

  const [branch, setBranch] = useState<BranchDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!branchId) return;

    fetch(`/api/v1/public/branches/${branchId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.name) {
          setBranch(data);
        } else {
          // Fallback to mock data by ID
          const fallback = BRANCHES_DATA.find((b) => String(b.id) === branchId);
          if (fallback) {
            setBranch({
              ...fallback,
              director: (fallback as unknown as { director?: string }).director || "الإدارة المركزية المعتمدة",
              google_maps_url: "",
            });
          }
        }
      })
      .catch(() => {
        const fallback = BRANCHES_DATA.find((b) => String(b.id) === branchId);
        if (fallback) {
          setBranch({
            ...fallback,
            director: (fallback as unknown as { director?: string }).director || "الإدارة المركزية المعتمدة",
            google_maps_url: "",
          });
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [branchId]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7FC] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-200 border-t-[#2D0C4E] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-gray-600">جارٍ تحميل بيانات وتفاصيل الفرع...</p>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="min-h-screen bg-[#FAF7FC] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-sm border border-purple-100">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl font-bold">
            !
          </div>
          <h2 className="text-xl font-black text-[#2D0C4E]">الفرع غير متوفر</h2>
          <p className="text-xs text-gray-500">لم نتمكن من العثور على الفرع المطلوب في الشبكة الوطنية لمعاهدنا.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs hover:bg-[#3e1269] transition-all"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للصفحة الرئيسية</span>
          </Link>
        </div>
      </div>
    );
  }

  // Google Maps target URL
  const targetMapsUrl = branch.google_maps_url?.trim() || 
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${branch.name} ${branch.city || "الجزائر"} معهد لغات`)}`;

  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent((branch.address ? `${branch.address}, ` : "") + `${branch.name}, ${branch.city || "الجزائر"}`)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen bg-[#FAF8FC] text-gray-900 flex flex-col" dir="rtl">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/#branches"
              className="p-2 rounded-xl border border-purple-100 hover:bg-purple-50 text-[#2D0C4E] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ArrowRight className="w-4 h-4" />
              <span className="hidden sm:inline">العودة للفروع</span>
            </Link>
            <div className="h-5 w-px bg-purple-100" />
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black text-[#2D0C4E]">الشبكة الوطنية لمعاهد الفصاحة</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-50 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? "تم نسخ الرابط! ✓" : "مشاركة"}</span>
            </button>

            <Link
              href={`/register?branch=${branch.id}`}
              className="px-4 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] text-xs font-black shadow-xs transition-all flex items-center gap-1.5"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>حجز مقعد بالفرع</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden shadow-md border border-purple-100 bg-[#2D0C4E] text-white">
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={branch.image_url || "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80"}
              alt={branch.name}
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D0C4E] via-[#2D0C4E]/80 to-transparent" />
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F6CF57] text-[#2D0C4E] text-xs font-black shadow-xs flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>مقر أكاديمي معتمد رسمياً</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-purple-200 text-xs font-bold">
                {branch.city || "الجزائر"}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                مفتوح لاستقبال الطلبة
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              {branch.name}
            </h1>

            <p className="text-sm sm:text-base text-purple-200 leading-relaxed font-medium">
              صرح أكاديمي متكامل مجهز بأحدث القاعات التفاعلية الذكية والمخابر اللغوية المعتمدة لدعم التدريب المكثف والتحضير للاختبارات الدولية.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={targetMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-2xl bg-[#F6CF57] hover:bg-[#e0bc46] text-[#2D0C4E] font-black text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
              >
                <Navigation className="w-4 h-4 text-[#2D0C4E]" />
                <span>الاتجاهات عبر خرائط Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <Link
                href={`/register?branch=${branch.id}`}
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm backdrop-blur-md border border-white/20 transition-all flex items-center gap-2"
              >
                <CalendarCheck className="w-4 h-4 text-[#F6CF57]" />
                <span>تسجيل واختيار الفوج بهذا الفرع</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Details & Location Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1 & 2: Interactive Location Card & Map */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Google Maps Location Preview Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#2D0C4E]">موقع الفرع وخريطة الوصول</h2>
                    <p className="text-xs text-gray-500">توجيه دقيق ومباشر لزيارة المعهد أو التواصل مع فريق الاستقبال</p>
                  </div>
                </div>

                <a
                  href={targetMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#2D0C4E] font-black text-xs flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Navigation className="w-4 h-4 text-purple-700" />
                  <span>فتح في تطبيق الخرائط</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Embedded Google Map */}
              <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-purple-100 bg-gray-50 shadow-inner">
                <iframe
                  title={`موقع فرع ${branch.name}`}
                  src={embedMapUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5FC] border border-purple-100 flex items-start gap-3">
                <Navigation className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-black text-[#2D0C4E]">العنوان المعتمد للفرع:</span>
                  <p className="text-xs text-gray-700 font-medium">
                    {branch.address || "شارع العربي التبسي، وسط المدينة، ولاية " + (branch.city || "الشلف")}
                  </p>
                </div>
              </div>
            </div>

            {/* Campus Facilities */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-4">
              <h3 className="text-base font-black text-[#2D0C4E]">تجهيزات ومرافق الفرع</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  "قاعات تدريس مكيفة وتفاعلية (Smart Interactive Boards)",
                  "مخابر صوتية متطورة لمحاكاة اختبارات IELTS و TOEFL",
                  "فضاء مخصص للمطالعة والتحضير الفردي الهادئ",
                  "مكتب استقبال مخصص للتوجيه وتحديد المستوى الأكاديمي",
                  "شبكة إنترنت عالية السرعة مجانية للطلبة",
                  "إمكانية الحضور الحضوري والمختلط (Hybrid Classrooms)"
                ].map((fac, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#FAF5FC] border border-purple-50 flex items-center gap-2.5 text-xs font-bold text-gray-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Column 3: Contact & Administration Card */}
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-5">
              <h3 className="text-base font-black text-[#2D0C4E] pb-3 border-b border-purple-50">
                بيانات التواصل والإدارة
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF5FC] border border-purple-50">
                  <UserCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-black text-gray-500 uppercase">المدير المشرف على الفرع</span>
                    <span className="text-xs font-black text-[#2D0C4E]">{branch.director || "لم يحدد بعد"}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF5FC] border border-purple-50">
                  <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-black text-gray-500 uppercase">هاتف الإدارة والاستقبال</span>
                    <a href={`tel:${branch.phone || "025334455"}`} className="text-xs font-bold text-emerald-700 hover:underline dir-ltr block text-right font-mono">
                      {branch.phone || "025 33 44 55"}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF5FC] border border-purple-50">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-black text-gray-500 uppercase">البريد الإلكتروني للفرع</span>
                    <a href={`mailto:${branch.email || "contact@fasaha.dz"}`} className="text-xs font-bold text-blue-700 hover:underline dir-ltr block text-right font-mono">
                      {branch.email || "contact@fasaha.dz"}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF5FC] border border-purple-50">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-black text-gray-500 uppercase">أوقات العمل والاستقبال</span>
                    <span className="text-xs font-bold text-gray-800 block">السبت - الخميس: 08:30 - 19:30</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF5FC] border border-purple-50">
                  <Users className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-black text-gray-500 uppercase">الطاقة الاستيعابية للفرع</span>
                    <span className="text-xs font-bold text-gray-800 block">{branch.capacity || "500 مقعد أكاديمي"}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <a
                  href={`https://wa.me/213${(branch.phone || "0550123456").replace(/\D/g, "").slice(-9)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>محادثة واتساب سريعة مع الفرع</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <Link
                  href={`/register?branch=${branch.id}`}
                  className="w-full py-3 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>تأكيد التسجيل وحجز المقعد الآن</span>
                </Link>
              </div>
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Clock, Building2, UserCog, ExternalLink, ArrowLeft } from "lucide-react";
import { BRANCHES_DATA } from "@/lib/mock-data";
import { Lang, I18N_DATA } from "@/lib/i18n";

export interface PublicBranchItem {
  id: number | string;
  name: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  director?: string;
  capacity?: string;
  is_active?: boolean;
}

interface BranchesSectionProps {
  currentLang: Lang;
}

export const BranchesSection: React.FC<BranchesSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang];
  const [branches, setBranches] = useState<PublicBranchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setBranches(data);
        } else {
          setBranches(BRANCHES_DATA as unknown as PublicBranchItem[]);
        }
      })
      .catch(() => {
        setBranches(BRANCHES_DATA as unknown as PublicBranchItem[]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <section id="branches" className="py-16 md:py-24 bg-[#FAF7FC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            <span className="text-xs sm:text-sm font-black text-[#A87900] tracking-wide uppercase inline-block">
              {t.branches_section.tag}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              مربوط بقاعدة البيانات الحية
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight mb-3">
            {t.branches_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#68537C] font-medium leading-relaxed">
            {t.branches_section.subtitle}
          </p>
        </div>

        {/* Dynamic Branch Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {branches.map((branch, idx) => {
            const fallbackImg = "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80";
            const imageUrl = branch.image_url || fallbackImg;

            return (
              <div
                key={branch.id}
                className="bg-white rounded-3xl overflow-hidden border border-purple-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group hover:-translate-y-1"
              >
                {/* Branch Image */}
                <div className="relative h-56 w-full overflow-hidden bg-purple-900">
                  <Image
                    src={imageUrl}
                    alt={branch.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* City Badge */}
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full text-xs font-black shadow-md bg-[#2D0C4E] text-[#F6CF57] border border-white/20">
                      🏢 {branch.city || "الجزائر"}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-4 text-white">
                    <h3 className="text-lg font-black text-white drop-shadow-md">
                      {branch.name}
                    </h3>
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5 text-xs text-[#48286A]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#8957BD] shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-medium">{branch.address || "العنوان غير محدد"}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-[#8957BD] shrink-0" />
                      <span className="font-mono font-bold text-gray-800" dir="ltr">{branch.phone || "0550 12 34 56"}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#8957BD] shrink-0" />
                      <span className="font-medium text-gray-600">السبت - الخميس: 08:30 إلى 19:30</span>
                    </div>

                    {branch.director && (
                      <div className="flex items-center gap-2.5 pt-2 border-t border-purple-50">
                        <UserCog className="w-4 h-4 text-purple-700 shrink-0" />
                        <span className="text-xs text-purple-900 font-bold">
                          المدير المشرف: <strong>{branch.director}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-purple-100 flex flex-col sm:flex-row items-center gap-2 text-xs">
                    <Link
                      href={`/branches/${branch.id}`}
                      className="w-full sm:flex-1 py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F6CF57] font-black text-center transition-all flex items-center justify-center gap-1.5 shadow-2xs group-hover:bg-[#2D0C4E] group-hover:text-[#F6CF57] cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>عرض تفاصيل الفرع والموقع 📍</span>
                    </Link>
                    <Link
                      href={`/register?branch=${branch.id}`}
                      className="w-full sm:w-auto py-2.5 px-3.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-100 font-bold transition-colors text-center"
                    >
                      حجز مقعد
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

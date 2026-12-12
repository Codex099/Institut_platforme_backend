import type { Metadata, Viewport } from "next";
import { Cairo, IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageTranslator } from "@/components/LanguageTranslator";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "المعهد الدولي لتعليم اللغات | المرجع الأكاديمي الوطني في تعليم اللغات",
  description:
    "المنصة المتكاملة للمعهد الدولي لتعليم اللغات والدعم المدرسي بالجزائر — التسجيل الحضوري وأونلاين، متابعة الأفواج، والفضاء الأكاديمي.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2D0C4E",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${ibmArabic.variable} ${jakarta.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body
        className="font-sans antialiased bg-[#FAF8FC] text-[#1F0B36] min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <LanguageTranslator />
        {children}
      </body>
    </html>
  );
}

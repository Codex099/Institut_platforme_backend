import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { GoogleTranslateScript } from "@/components/GoogleTranslateScript";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "دار الفصاحة | المعهد الدولي للغات الحية - الجزائر",
  description: "المنصة المتكاملة لشبكة معاهد تعليم اللغات الحية والدعم المدرسي بالجزائر (الجزائر العاصمة، وهران، قسنطينة)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="font-sans antialiased bg-[#FAF8FC] text-gray-900 min-h-screen flex flex-col" suppressHydrationWarning>
        <GoogleTranslateScript />
        {children}
      </body>
    </html>
  );
}

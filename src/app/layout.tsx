import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RosaSync — AI Điều phối Chuỗi lạnh Hoa tươi Xuất khẩu",
  description: "Nền tảng AI hỗ trợ ra quyết định thu hoạch và điều phối xe lạnh theo thời gian thực — Lan Hồ Điệp Đà Lạt → Nhật Bản. AI in Economics 2026 — Nhóm DORAEMON (HCM-UTE).",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark">
      <body className={`${geist.className} bg-[#070b14] text-slate-100 min-h-screen antialiased selection:bg-rose-500 selection:text-white`}>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}

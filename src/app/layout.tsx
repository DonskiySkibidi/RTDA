import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

export const metadata: Metadata = {
  icons: { icon: "data:," },
  title: "Дизельный сервис — РДТА",
  description: "Ремонт форсунок и ТНВД Common Rail. Диагностика на стенде до согласования ремонта.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body className="rtda">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}

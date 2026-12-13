import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource-variable/oswald";
import "@fontsource-variable/onest";
import "./globals.css";

export const metadata: Metadata = {
  title: "РДТА — Ремонт дизельной топливной аппаратуры",
  description: "Диагностика и ремонт дизельных форсунок и ТНВД в Емельяново, Воскресенске и Рязани. Запись по телефону.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}<SpeedInsights /></body></html>;
}

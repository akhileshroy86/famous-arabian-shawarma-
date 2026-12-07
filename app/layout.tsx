import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const metadata: Metadata = { title: "Famous Arabian Shawarma", description: "Fresh off the spit. Explore our menu and guest reviews." };
export const viewport: Viewport = { themeColor: "#16110E", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}

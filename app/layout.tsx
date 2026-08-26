import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Transmission Line Digital Twin — ABCD Parameter Simulator",
  description:
    "AI-Assisted Short Transmission Line Analysis & ABCD Parameter Simulator. A deterministic digital twin computing series impedance, ABCD parameters, sending-end quantities, voltage regulation, and transmission efficiency. Made by Arka Chowdhury.",
  authors: [{ name: "Arka Chowdhury" }],
  keywords: [
    "transmission line",
    "digital twin",
    "ABCD parameters",
    "power systems",
    "voltage regulation",
    "electrical engineering",
  ],
  applicationName: "Transmission Line Digital Twin",
};

export const viewport: Viewport = {
  themeColor: "#0a0f1c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}

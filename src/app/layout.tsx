import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Pavilion — Live match fan OS",
    template: "%s · Pavilion",
  },
  description:
    "Moment-locked threads, tri-agent Gemini, crowd pulse, reaction DNA — Build with AI Challenge 1.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Pavilion" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#020617] text-zinc-100">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/shared/header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Figma To Code",
  description: "Generate React components from Figma",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-grid flex items-center justify-center", // centers everything
          "selection:bg-indigo-500/30 selection:text-indigo-100 bg-[radial-gradient(60%_80%_at_20%_20%,rgba(80,80,120,.35),transparent_40%),radial-gradient(60%_80%_at_80%_0%,rgba(40,120,120,.35),transparent_40%)] bg-slate-950 text-zinc-10",
          `${geistSans.variable} ${geistMono.variable} antialiased`,
        )}
      >
        <ThemeProvider>
          <div className="relative w-full max-w-5xl px-6 mb-8 ">
            <Header />
            {/* top gradient accents */}
            {/* <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(500px_200px_at_top,rgba(99,102,241,0.35),transparent)]" /> */}

            <div className="flex flex-col items-center gap-6">
              <main className="w-full">{children}</main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

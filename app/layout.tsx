import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";

/** Static shell shown for a moment while the client Navbar streams in. */
function NavbarFallback() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center px-4 py-3 sm:px-6">
        <span className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-lg font-bold text-white">
            M
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Meet<span className="text-violet-600">Mind</span>
          </span>
        </span>
      </div>
    </header>
  );
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MeetMind — AI Meeting Notes",
  description:
    "MeetMind turns messy meeting notes into clear summaries and action items with AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <AppProvider>
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
          <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
            MeetMind — AI meeting notes. Built with Next.js, Tailwind CSS and Google Gemini.
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { Breadcrumb, SearchBox } from "@/components/topbar";
import { Ticker } from "@/components/ticker";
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
  title: { default: "Kiwi", template: "%s · Kiwi" },
  description: "Gestão da vida pessoal, familiar e financeira a dois",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="app-glow min-h-full">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Suspense fallback={<div className="hidden w-72 shrink-0 border-r border-line lg:block" />}>
            <Sidebar />
          </Suspense>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 lg:px-10">
              <Suspense fallback={<div className="h-6" />}>
                <Breadcrumb />
              </Suspense>
              <SearchBox />
            </div>
            <Ticker />
            <main className="px-6 py-10 lg:px-10">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

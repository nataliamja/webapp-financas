import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { Suspense } from "react";
import { AvisoSalvo } from "@/components/caixa/aviso";
import { Sincronizador } from "@/components/entrar";
import { NavCelular, Sidebar } from "@/components/sidebar";
import { Breadcrumb, SearchBox } from "@/components/topbar";
import { Ticker } from "@/components/ticker";
import { TopoAnalise } from "@/components/moldura";
import "./globals.css";

// A mais parecida com a San Francisco, para quem não usa Apple. `opsz` ajusta o desenho dos números grandes, como na original.
// Sem preload: nos aparelhos Apple ela nem é baixada.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Kiwi", template: "%s · Kiwi" },
  description: "Gestão da vida pessoal, familiar e financeira a dois",
  appleWebApp: { title: "Kiwi", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#08080c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="app-glow min-h-full">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Suspense fallback={<div className="hidden w-72 shrink-0 border-r border-line lg:block" />}>
            <Sidebar />
          </Suspense>
          <div className="relative isolate min-w-0 flex-1 pt-[env(safe-area-inset-top)]">
            <Suspense fallback={null}>
              <TopoAnalise>
                <div className="hidden items-center justify-between gap-4 border-b border-line px-10 py-4 lg:flex">
                  <Breadcrumb />
                  <SearchBox />
                </div>
                <Ticker />
              </TopoAnalise>
            </Suspense>
            <main className="px-4 pt-5 lg:px-10 lg:py-10">{children}</main>
            <Sincronizador />
            <AvisoSalvo />
            <Suspense fallback={null}>
              <NavCelular />
            </Suspense>
          </div>
        </div>
      </body>
    </html>
  );
}

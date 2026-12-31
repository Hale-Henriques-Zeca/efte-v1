import type { Metadata } from "next";
import React from "react";
import MobileHeader from "./components/Mobile/MobileHeader";
import MobileBar from "./components/Mobile/MobileBar";
import DesktopHeader from "./components/Desktop/DesktopHeader";
import DesktopSidebar from "./components/Desktop/DesktopSidebar";

export const metadata: Metadata = {
  title: {
    default: "ECM Bot | EdenKingDom Protocol",
    template: "%s | EdenKingDom ECM Bot",
  },
  description:
    "Execute operações manuais, semi-manuais e automáticas com ecGas, liquidez direta V2/CL e controle de lucros na BNB Smart Chain.",
  openGraph: {
    title: "ECM Bot | EdenKingDom Protocol",
    description:
      "Terminal descentralizado de trading automatizado, loja de ecGas e gestão de ativos no ecossistema EdenKingDom Protocol.",
    siteName: "EdenKingDom Protocol",
    type: "website",
  },
};

export default function EcmBotLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#0b1f3b] flex flex-col md:flex-row">
      {/* Sidebar Desktop (exibida apenas em md e superiores) */}
      <DesktopSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Mobile (exibido apenas em telas menores) */}
        <div className="block md:hidden">
          <MobileHeader />
        </div>

        {/* Header Desktop (exibido apenas em md e superiores) */}
        <div className="hidden md:block">
          <DesktopHeader />
        </div>

        {/* Conteúdo dinâmico da página */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Barra de Navegação Inferior Mobile (exibida apenas em telas menores) */}
      <div className="block md:hidden">
        <MobileBar />
      </div>
    </div>
  );
}
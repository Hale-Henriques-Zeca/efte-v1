import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Ativos da Carteira | EdenKingDom",
  description: "Visão global dos ativos disponíveis na carteira do ecossistema EdenKingDom.",
};

export default function WalletAssetsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#0b1f3b] p-4 md:p-6">
      <div className="max-w-7xl mx-auto">{children}</div>
    </div>
  );
}
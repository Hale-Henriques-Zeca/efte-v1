import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Ativos ECM Bot | EdenKingDom",
  description: "Gestão de capital, lucros, ecGas e atalhos globais de carteira, calculadora e histórico.",
};

export default function EcmAssetsLayout({ children }: { children: React.ReactNode }) {
  return <section className="w-full space-y-4">{children}</section>;
}
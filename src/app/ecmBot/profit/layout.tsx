import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Lucros & Capital ECM Bot | EdenKingDom",
  description:
    "Gestão de lucros automáticos, retenção por Gas Cap, transferência para capital e saques na BNB Smart Chain.",
};

export default function ProfitLayout({ children }: { children: React.ReactNode }) {
  return <section className="w-full space-y-4">{children}</section>;
}
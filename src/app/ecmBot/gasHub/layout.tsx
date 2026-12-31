import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Loja ecGas | ECM Bot · EdenKingDom",
  description:
    "Compre ecGas via desconto direto na carteira com pacotes flexíveis e projeção de capacidade 130% (+30%).",
};

export default function GasHubLayout({ children }: { children: React.ReactNode }) {
  return <section className="w-full space-y-4">{children}</section>;
}
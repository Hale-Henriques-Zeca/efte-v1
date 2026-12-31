import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Bots em Execução ECM Bot | EdenKingDom",
  description:
    "Monitore instâncias ativas, bots parados, registros de execução, Take Profit e encerramento.",
};

export default function RunningBotLayout({ children }: { children: React.ReactNode }) {
  return <section className="w-full space-y-4">{children}</section>;
}
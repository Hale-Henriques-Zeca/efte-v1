import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kit Gráfico da ePay | EdenKingDom",
  description:
    "Gere e baixe em PDF e 300 DPI as placas de balcão, tarifário oficial, crachás PVC, lonas e estampas de camisetas para Agentes e Agent Leaders ePay.",
};

export default function AgentBrandingKitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
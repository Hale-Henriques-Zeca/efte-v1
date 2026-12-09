import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simulador de Depósito ePay | EdenKingDom",
  description:
    "Hub do cliente ePay: gere o seu QR Code para depósito rápido via Agente, simule conversões em tempo real e acompanhe os seus saldos na BNB Smart Chain.",
};

export default function ClientDepositLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section className="min-h-screen w-full bg-[#020617] text-slate-100">
      {children}
    </section>
  );
}
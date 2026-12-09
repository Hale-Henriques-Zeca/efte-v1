import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ePay Agent Client Gateway | EdenKigDom",
  description:
    "Receba em moeda local do cliente e envie ativos digitais diretamente da sua carteira de Agente ePay na BNB Smart Chain para a carteira do cliente.",
};

export default function AgentDepositLayout({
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
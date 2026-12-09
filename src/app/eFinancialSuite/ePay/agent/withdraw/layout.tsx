import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Withdraw ePay | EdenKingDom",
  description:
    "Solicite o levantamento dos seus ativos digitais em dinheiro local, bancos ou carteiras móveis através de um Agente ePay credenciado.",
};

export default function WithdrawLayout({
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
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ePay Merchant | EdenKingDom",
  description:
    "Registe o seu estabelecimento comercial, vincule o seu Código Comercial (Merchant ID) na BNB Smart Chain e gerencie comissões, Prize Pool e equipa.",
};

export default function MerchantAccountLayout({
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
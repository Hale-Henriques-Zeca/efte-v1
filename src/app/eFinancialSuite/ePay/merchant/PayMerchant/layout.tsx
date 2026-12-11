import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pay Merchat | EdenKingDom",
  description:
    "Pague estabelecimentos comerciais credenciados na rede ePay Merchant em eDollar, USDT, eCoin ou BNB com liquidação instantânea na BNB Smart Chain.",
};

export default function PayMerchantLayout({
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
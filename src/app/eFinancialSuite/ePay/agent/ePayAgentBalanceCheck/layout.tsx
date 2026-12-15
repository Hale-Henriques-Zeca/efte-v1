import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verificar Saldo do Agente ePay | EdenKingDom",
  description:
    "Consulte em tempo real na rede BNB Smart Chain (BEP-20) os saldos disponíveis de eDollar, USDT, eCoin e BNB de qualquer Agente ou carteira ePay.",
};

export default function EpayAgentBalanceCheckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
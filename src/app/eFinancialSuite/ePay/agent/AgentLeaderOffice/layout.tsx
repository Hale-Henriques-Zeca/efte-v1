import type { Metadata } from 'next';
import { LeaderShell } from './Components';

export const metadata: Metadata = {
  title: 'Agent Leader Office | EdenKingDom ePay',
  description:
    'Gestão da rede de agentes L1, L2 e L3, comissões on-chain de operações (1%) e saques salariais (30% da taxa) nas 4 moedas USDT, E-USD, eCoin e BNB.',
};

export default function AgentLeaderOfficeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <LeaderShell>{children}</LeaderShell>;
}
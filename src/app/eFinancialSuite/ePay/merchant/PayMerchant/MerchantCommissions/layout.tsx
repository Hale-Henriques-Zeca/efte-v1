import type { Metadata } from 'next';
import { CommissionsShell } from './Components';

export const metadata: Metadata = {
  title: 'Painel de Comissões ePay Agent | EdenKingDom',
  description:
    'Acompanhe e saque suas comissões on-chain em USDT, E-USD, eCoin e BNB nas operações Cash-In e Cash-Out do ePay Agent System na BNB Smart Chain.',
};

export default function CommissionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <CommissionsShell>{children}</CommissionsShell>;
}
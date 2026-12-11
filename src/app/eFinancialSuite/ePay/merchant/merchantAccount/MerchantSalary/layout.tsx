import type { Metadata } from 'next';
import { SalaryShell } from './Components';

export const metadata: Metadata = {
  title: 'ePay Agent Salary | EdenKingDom',
  description:
    'Acompanhe e saque seu salário on-chain acumulado por volume de operações em USDT, E-USD, eCoin e BNB via EPayAgentPrizePool na BNB Smart Chain.',
};

export default function SalaryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SalaryShell>{children}</SalaryShell>;
}
'use client';

import React from 'react';
import { Coins } from 'lucide-react';
import CurrencyDropdown from '@/components/CurrencyDropdown';

interface GlobalSalarySummaryProps {
  grossUsd: number;
  netUsd: number;
  netLocal: number;
  dailyUsd: number;
  localCurrency: string;
  onChangeCurrency: (code: string) => void;
  isConnected: boolean;
  address?: string;
}

export const GlobalSalarySummary: React.FC<GlobalSalarySummaryProps> = ({
  grossUsd,
  netUsd,
  netLocal,
  dailyUsd,
  localCurrency,
  onChangeCurrency,
  isConnected,
  address,
}) => {
  return (
    <div className="bg-gradient-to-br from-[#0b1729] via-[#07111e] to-[#110d24] border border-purple-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5" />
            Salário Líquido Disponível (4 Moedas)
          </span>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black text-white font-mono">
              ${netUsd.toFixed(4)}
            </span>
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono">
              ≈{' '}
              {netLocal.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              {localCurrency}
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Bruto acumulado: ${grossUsd.toFixed(4)} USD • Rendimento diário
            estimado: +${dailyUsd.toFixed(4)}/dia
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3">
          <CurrencyDropdown
            value={localCurrency}
            onChange={onChangeCurrency}
          />

          <div className="bg-[#040b14]/90 border border-slate-800 rounded-2xl px-4 py-2.5 space-y-0.5 w-full sm:w-auto lg:w-full">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Carteira Titular
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400 block truncate">
              {isConnected && address
                ? `${address.slice(0, 10)}...${address.slice(-8)}`
                : 'Conecte a carteira'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Divisão: 90% Beneficiário / 10% Rede
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalSalarySummary;
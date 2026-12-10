'use client';

import React from 'react';
import { CommissionTokenKey } from '@/hooks/ePayAgentSystem/useEpayCommissionRegister';

export type TokenFilterValue = 'ALL' | CommissionTokenKey;

interface Props {
  selectedToken: TokenFilterValue;
  onSelectToken: (val: TokenFilterValue) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export const FilterBar: React.FC<Props> = ({
  selectedToken,
  onSelectToken,
  searchQuery,
  onSearchChange,
}) => {
  const buttons: { label: string; value: TokenFilterValue }[] = [
    { label: 'Todos os Ativos', value: 'ALL' },
    { label: 'USDT', value: 'USDT' },
    { label: 'eDollar (E-USD)', value: 'EUSD' },
    { label: 'eCoin (ECOIN)', value: 'ECOIN' },
    { label: 'BNB', value: 'BNB' },
  ];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {buttons.map((btn) => {
          const active = selectedToken === btn.value;
          return (
            <button
              key={btn.value}
              type="button"
              onClick={() => onSelectToken(btn.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar cliente, moeda ou ID..."
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
        />
      </div>
    </div>
  );
};

export default FilterBar;
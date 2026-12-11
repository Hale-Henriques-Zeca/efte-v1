'use client';

import React, { useEffect, useMemo, useState } from 'react';
import CurrencyDropdown from '@/components/CurrencyDropdown';
import { currencies } from '@/data/currencies';
import { useEpayLiveRates } from '@/hooks/ePayAgentSystem/useEpayLiveRates';

interface Props {
  pendingUsd?: number;
}

const STORAGE_KEY = 'epay_agent_local_currency';

export const LocalCurrencyTotals: React.FC<Props> = ({ pendingUsd = 0 }) => {
  const [selectedCode, setSelectedCode] = useState<string>('USD');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && currencies.some((c) => c.code === saved)) {
        setSelectedCode(saved);
      }
    } catch {
      // ignora em SSR
    }
  }, []);

  const handleCurrencyChange = (newCode: string) => {
    setSelectedCode(newCode);
    try {
      localStorage.setItem(STORAGE_KEY, newCode);
    } catch {
      // ignora
    }
  };

  const { fiatPerUsd, isLoadingRates } = useEpayLiveRates(selectedCode);

  const selectedEntry = useMemo(
    () => currencies.find((c) => c.code === selectedCode) || currencies[0],
    [selectedCode]
  );

  const convertedAmount = pendingUsd * (fiatPerUsd || 1);

  return (
    <div className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
      <div className="min-w-0">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block truncate">
          Moeda Local ({selectedCode})
        </span>
        <div className="text-lg font-black text-amber-400 font-mono mt-0.5 truncate">
          {isLoadingRates
            ? '...'
            : `${convertedAmount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })} ${selectedCode}`}
        </div>
        <span className="text-[10px] text-slate-500 block truncate">
          {selectedEntry?.name} • 1 USD = {(fiatPerUsd || 1).toFixed(2)}{' '}
          {selectedCode}
        </span>
      </div>

      <div className="shrink-0">
        <CurrencyDropdown
          value={selectedCode}
          onChange={handleCurrencyChange}
        />
      </div>
    </div>
  );
};

export default LocalCurrencyTotals;
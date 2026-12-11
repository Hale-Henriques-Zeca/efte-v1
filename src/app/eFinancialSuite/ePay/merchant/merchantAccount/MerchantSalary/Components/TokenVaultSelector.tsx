'use client';

import React from 'react';
import Image from 'next/image';
import {
  PRIZE_TOKENS,
  PrizeTokenKey,
  TokenPoolMetrics,
} from '@/hooks/ePayAgentSystem/useEpayAgentPrizePool';

interface TokenVaultSelectorProps {
  metricsByToken: Record<PrizeTokenKey, TokenPoolMetrics>;
  pricesUsd: Record<PrizeTokenKey, number>;
  selectedToken: PrizeTokenKey;
  onSelectToken: (token: PrizeTokenKey) => void;
}

export const TokenVaultSelector: React.FC<TokenVaultSelectorProps> = ({
  metricsByToken,
  pricesUsd,
  selectedToken,
  onSelectToken,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {PRIZE_TOKENS.map((token) => {
        const m = metricsByToken[token.key];
        const isSelected = selectedToken === token.key;
        const usdVal = (m?.netAfterFeeFormatted ?? 0) * pricesUsd[token.key];

        return (
          <button
            key={token.key}
            type="button"
            onClick={() => onSelectToken(token.key)}
            className={`p-4 rounded-3xl border text-left transition-all cursor-pointer space-y-3 ${
              isSelected
                ? 'bg-[#0b192c] border-purple-400 shadow-lg shadow-purple-950/50 scale-[1.01]'
                : 'bg-[#07111e]/90 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Image
                  src={token.icon}
                  alt={token.symbol}
                  width={28}
                  height={28}
                  className="rounded-full"
                />
                <div>
                  <span className="block text-xs font-black text-white">
                    {token.symbol}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Share: {(m?.sharePercent ?? 0).toFixed(2)}%
                  </span>
                </div>
              </div>
              {isSelected && (
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              )}
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block">
                Disponível Líquido (90%)
              </span>
              <span className="text-base sm:text-lg font-black font-mono text-white block truncate">
                {(m?.netAfterFeeFormatted ?? 0).toFixed(
                  token.key === 'ECOIN' ? 2 : 4
                )}
              </span>
              <span className="text-[11px] font-mono text-emerald-400">
                ≈ ${usdVal.toFixed(2)} USD
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default TokenVaultSelector;
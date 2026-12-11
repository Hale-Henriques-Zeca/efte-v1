'use client';

import React from 'react';
import { History, Info, ShieldCheck } from 'lucide-react';
import { TokenPoolMetrics } from '@/hooks/ePayAgentSystem/useEpayAgentPrizePool';

interface SalaryClaimHistoryProps {
  metric: TokenPoolMetrics;
  onOpenRegistry: () => void;
}

export const SalaryClaimHistory: React.FC<SalaryClaimHistoryProps> = ({
  metric,
  onOpenRegistry,
}) => {
  return (
    <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-4 h-full flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-purple-400" />
            Saques no Pool ({metric.config.symbol})
          </h3>
          <button
            type="button"
            onClick={onOpenRegistry}
            className="text-[10px] font-black text-amber-400 hover:underline cursor-pointer"
          >
            Ver Registry Completo →
          </button>
        </div>

        {metric.claimHistory.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Info className="w-7 h-7 text-slate-600 mx-auto" />
            <p className="text-xs font-bold text-slate-400">
              Nenhum saque registado nesta moeda ainda.
            </p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
              Continue operando depósitos e levantamentos para acumular score e
              desbloquear o seu salário.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {metric.claimHistory.map((item, idx) => (
              <div
                key={`${item.timestamp}-${idx}`}
                className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-black text-emerald-400 block">
                    +{(item.amount * 0.9).toFixed(4)} {metric.config.symbol}{' '}
                    líquido
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Bruto: {item.amount.toFixed(4)} •{' '}
                    {new Date(item.timestamp * 1000).toLocaleString()}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-black">
                  PAGO
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-800/70 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          Auditado pelo <strong>EdenActivityRegistry</strong> na BNB Smart
          Chain.
        </span>
      </div>
    </div>
  );
};

export default SalaryClaimHistory;
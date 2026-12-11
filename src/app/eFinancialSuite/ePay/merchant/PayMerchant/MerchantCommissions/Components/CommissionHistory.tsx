'use client';

import React from 'react';
import { CommissionHistoryRow } from '@/hooks/ePayAgentSystem/useEpayCommissionRegister';

interface Props {
  rows?: CommissionHistoryRow[];
  totalCount?: number;
  isLoading?: boolean;
}

export const CommissionHistory: React.FC<Props> = ({
  rows = [],
  totalCount = 0,
  isLoading = false,
}) => {
  return (
    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
          Histórico de Comissões On-Chain
        </h3>
        <span className="text-[11px] text-emerald-400 font-semibold">
          Total registado: {totalCount}
        </span>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Sincronizando histórico do EPayCommissionRegister...
        </div>
      ) : rows.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Nenhuma comissão encontrada para os filtros selecionados.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3 rounded-l-xl">Entry #</th>
                <th className="p-3">Operação</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Comissão (5%)</th>
                <th className="p-3">Equiv. USD</th>
                <th className="p-3 rounded-r-xl">Data / Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rows.map((item) => (
                <tr
                  key={`${item.index}-${item.timestamp}`}
                  className="hover:bg-slate-900/50 transition-all"
                >
                  <td className="p-3 font-mono font-bold text-slate-200">
                    #{item.index}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        item.isDeposit
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      }`}
                    >
                      {item.isDeposit
                        ? 'Cash-In Commission'
                        : 'Cash-Out Commission'}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-slate-400">
                    {item.client &&
                    item.client !==
                      '0x0000000000000000000000000000000000000000'
                      ? `${item.client.slice(0, 6)}...${item.client.slice(-4)}`
                      : 'Direto'}
                  </td>
                  <td className="p-3 font-mono font-bold text-emerald-400">
                    +{item.amount.toFixed(item.tokenKey === 'ECOIN' ? 2 : 4)}{' '}
                    {item.symbol}
                  </td>
                  <td className="p-3 font-mono text-slate-300">
                    ${item.amountUsd.toFixed(4)}
                  </td>
                  <td className="p-3 text-slate-500 font-mono">
                    {new Date(item.timestamp * 1000).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CommissionHistory;
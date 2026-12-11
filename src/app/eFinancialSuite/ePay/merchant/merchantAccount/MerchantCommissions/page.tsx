'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import {
  Breadcrumb,
  SummaryCards,
  FilterBar,
  CommissionHistory,
  QuickActions,
  CommissionChart,
  useCommissionTab,
} from './Components';
import { TokenFilterValue } from './Components/FilterBar';
import { useEpayCommissionRegister } from '@/hooks/ePayAgentSystem/useEpayCommissionRegister';

export default function CommissionsPage() {
  const { activeTab } = useCommissionTab();

  const {
    isConnected,
    isLoading,
    statsByToken,
    historyRows,
    totalHistoryCount,
    aggregates,
    claimingToken,
    txError,
    lastTxHash,
    claimCommission,
    refetch,
  } = useEpayCommissionRegister();

  const [selectedToken, setSelectedToken] = useState<TokenFilterValue>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRows = useMemo(() => {
    return historyRows.filter((row) => {
      if (selectedToken !== 'ALL' && row.tokenKey !== selectedToken) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = `#${row.index}`.includes(q);
        const matchSymbol = row.symbol.toLowerCase().includes(q);
        const matchClient = row.client.toLowerCase().includes(q);
        const matchType = (row.isDeposit ? 'cash-in' : 'cash-out').includes(q);
        return matchId || matchSymbol || matchClient || matchType;
      }
      return true;
    });
  }, [historyRows, selectedToken, searchQuery]);

  const showResumo = activeTab === 'resumo' || activeTab === 'todas';
  const showRendimentos = activeTab === 'rendimentos' || activeTab === 'todas';
  const showHistorico = activeTab === 'historico' || activeTab === 'todas';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 lg:p-8 pb-28 lg:pb-8 relative overflow-hidden w-full">
      {/* Glows Ambientais ePay */}
      <div className="absolute -top-24 -right-20 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-10 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Container Principal */}
      <div className="w-full space-y-6 bg-slate-900/90 border border-slate-800/90 rounded-3xl p-5 md:p-8 shadow-2xl relative z-10 backdrop-blur-xl">
        {/* Cabeçalho */}
        <div className="border-b border-slate-800/80 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Breadcrumb />
              <div className="flex items-center gap-2 my-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 ml-1">
                  ePay Agent Portal • On-Chain
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500">
                PAINEL DE COMISSÕES
              </h1>
            </div>

            {/* Ações Desktop & Carteira */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => refetch()}
                className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all cursor-pointer"
                title="Atualizar dados on-chain"
              >
                {isLoading ? '⟳' : '↻'}
              </button>

              <ConnectButton showBalance={false} />

              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/eFinancialSuite/ePay/agent/commissions/instruments/fee-policy"
                  className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-all flex items-center gap-1.5"
                >
                  <span>📜 Política</span>
                </Link>

                <Link
                  href="/eFinancialSuite/ePay/agent/commissions/instruments"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all flex items-center gap-2"
                >
                  <span>📊 Instrumentos</span>
                </Link>
              </div>
            </div>
          </div>

          <p className="text-slate-400 text-sm mt-2">
            Acompanhe em tempo real suas comissões acumuladas nas 4 moedas (USDT, E-USD, eCoin e BNB) direto do contrato EPayCommissionRegister.
          </p>
        </div>

        {/* Feedback de Saque / Erro */}
        {txError && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/40 text-xs text-red-200">
            {txError}
          </div>
        )}
        {lastTxHash && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
            <span>Saque de comissão confirmado na BNB Smart Chain!</span>
            <a
              href={`https://bscscan.com/tx/${lastTxHash}`}
              target="_blank"
              rel="noreferrer"
              className="font-bold underline text-emerald-300"
            >
              Ver no BscScan →
            </a>
          </div>
        )}

        {/* MÓDULO 1: RESUMO & SALDOS NAS 4 MOEDAS + MOEDA LOCAL */}
        {showResumo && (
          <SummaryCards
            todayUsd={aggregates.todayUsd}
            weekUsd={aggregates.weekUsd}
            monthUsd={aggregates.monthUsd}
            lifetimeUsd={aggregates.lifetimeUsd}
            pendingTotalUsd={aggregates.pendingTotalUsd}
            totalTxCount={totalHistoryCount}
            statsByToken={statsByToken}
            claimingToken={claimingToken}
            onClaim={claimCommission}
            isConnected={isConnected}
          />
        )}

        {/* MÓDULO 2: GRÁFICO DE DESEMPENHO E AÇÕES RÁPIDAS */}
        {showRendimentos && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
            <div className="lg:col-span-2">
              <CommissionChart series={aggregates.chartSeries} />
            </div>
            <div>
              <QuickActions rows={filteredRows} />
            </div>
          </div>
        )}

        {/* MÓDULO 3: FILTROS E TABELA DE HISTÓRICO ON-CHAIN */}
        {showHistorico && (
          <div className="space-y-4">
            <FilterBar
              selectedToken={selectedToken}
              onSelectToken={setSelectedToken}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
            <CommissionHistory
              rows={filteredRows}
              totalCount={totalHistoryCount}
              isLoading={isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
}
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import {
  useAgentLeaderOffice,
  LEADER_TOKENS,
  LeaderTokenKey,
} from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';
import { useEpayLiveRates } from '@/hooks/ePayAgentSystem/useEpayLiveRates';
import { currencies } from '@/data/currencies';
import {
  LeaderHeader,
  LeaderGlobalSummary,
  LeaderTokenCards,
  LeaderLevelsBreakdown,
  LeaderRewardsHistory,
  LeaderNetworkList,
  useLeaderTab,
} from './Components';

const STORAGE_KEY = 'epay_agent_local_currency';

export default function AgentLeaderOfficePage() {
  const { activeTab, selectedToken, setSelectedToken } = useLeaderTab();

  const [localCurrency, setLocalCurrency] = useState<string>('USD');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && currencies.some((c) => c.code === saved)) {
        setLocalCurrency(saved);
      }
    } catch {
      // ignora em SSR
    }
  }, []);

  const handleCurrencyChange = (newCode: string) => {
    setLocalCurrency(newCode);
    try {
      localStorage.setItem(STORAGE_KEY, newCode);
    } catch {
      // ignora
    }
  };

  const {
    isConnected,
    isLoading,
    networkStats,
    metricsByToken,
    rewardHistory,
    networkMembers,
    claimingToken,
    txError,
    lastTxHash,
    claimLeaderReward,
    refetch,
  } = useAgentLeaderOffice();

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd,
  } = useEpayLiveRates(localCurrency);

  const pricesUsd: Record<LeaderTokenKey, number> = useMemo(
    () => ({
      USDT: usdtPriceUsd,
      EUSD: eusdPriceUsd,
      ECOIN: ecoinPriceUsd,
      BNB: bnbPriceUsd,
    }),
    [usdtPriceUsd, eusdPriceUsd, ecoinPriceUsd, bnbPriceUsd]
  );

  const consolidated = useMemo(() => {
    let pendingUsd = 0;
    let totalEarnedUsd = 0;
    let totalScoreUsd = 0;

    LEADER_TOKENS.forEach((t) => {
      const m = metricsByToken[t.key];
      if (!m) return;
      pendingUsd += m.pendingFormatted * pricesUsd[t.key];
      totalEarnedUsd += m.totalEarnedFormatted * pricesUsd[t.key];
      totalScoreUsd += m.volumeScoreFormatted * pricesUsd[t.key];
    });

    return {
      pendingUsd,
      pendingLocal: pendingUsd * (fiatPerUsd || 1),
      totalEarnedUsd,
      totalScoreUsd,
    };
  }, [metricsByToken, pricesUsd, fiatPerUsd]);

  const activeMetric = metricsByToken[selectedToken];
  const activePriceUsd = pricesUsd[selectedToken];

  const showVaults = activeTab === 'vaults' || activeTab === 'all';
  const showNetwork = activeTab === 'network' || activeTab === 'all';
  const showHistory = activeTab === 'history' || activeTab === 'all';

  return (
    <main className="pt-22 lg:pt-28 pb-32 lg:pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <LeaderHeader isLoading={isLoading} onRefresh={() => refetch()} />

        {/* ALERTAS DE TRANSAÇÃO */}
        {txError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{txError}</span>
          </div>
        )}

        {lastTxHash && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Saque de comissão de liderança confirmado na BNB Smart Chain!
              </span>
            </div>
            <a
              href={`https://bscscan.com/tx/${lastTxHash}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline shrink-0"
            >
              <span>BscScan</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* MÓDULO 1: COFRES DAS 4 MOEDAS & DETALHAMENTO POR NÍVEL/COLETOR */}
        {showVaults && (
          <div className="space-y-6">
            <LeaderGlobalSummary
              pendingTotalUsd={consolidated.pendingUsd}
              pendingTotalLocal={consolidated.pendingLocal}
              totalEarnedUsd={consolidated.totalEarnedUsd}
              totalVolumeScoreUsd={consolidated.totalScoreUsd}
              l1Count={networkStats.l1Count}
              totalMembers={networkStats.totalMembers}
              localCurrency={localCurrency}
              onChangeCurrency={handleCurrencyChange}
            />

            <LeaderTokenCards
              metricsByToken={metricsByToken}
              pricesUsd={pricesUsd}
              selectedToken={selectedToken}
              onSelectToken={setSelectedToken}
              claimingToken={claimingToken}
              onClaim={claimLeaderReward}
              isConnected={isConnected}
            />

            {activeMetric && (
              <LeaderLevelsBreakdown
                metric={activeMetric}
                priceUsd={activePriceUsd}
                l1Count={networkStats.l1Count}
                l2Count={networkStats.l2Count}
                l3Count={networkStats.l3Count}
              />
            )}
          </div>
        )}

        {/* MÓDULO 2: EXTRATO ON-CHAIN (OPS 1% & SALÁRIOS 30%) */}
        {showHistory && <LeaderRewardsHistory rows={rewardHistory} />}

        {/* MÓDULO 3: REDE DE AGENTES RECRUTADOS (L1, L2, L3) */}
        {showNetwork && (
          <LeaderNetworkList
            members={networkMembers}
            l1Count={networkStats.l1Count}
            l2Count={networkStats.l2Count}
            l3Count={networkStats.l3Count}
          />
        )}
      </div>
    </main>
  );
}
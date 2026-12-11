'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import EdenActivityHistoryPanel from '@/components/edenActivityRegistry/EdenActivityHistoryPanel';
import {
  useEpayAgentPrizePool,
  PRIZE_TOKENS,
  PrizeTokenKey,
} from '@/hooks/ePayAgentSystem/useEpayAgentPrizePool';
import { useEpayLiveRates } from '@/hooks/ePayAgentSystem/useEpayLiveRates';
import { currencies } from '@/data/currencies';
import {
  SalaryHeader,
  HowSalaryWorks,
  GlobalSalarySummary,
  TokenVaultSelector,
  ActiveVaultPanel,
  useSalaryTab,
} from './Components';

const STORAGE_KEY = 'epay_agent_local_currency';

export default function AgentSalaryPage() {
  const { activeTab, setActiveTab, selectedToken, setSelectedToken } =
    useSalaryTab();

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
    address,
    isConnected,
    isContractConfigured,
    isLoading,
    metricsByToken,
    claimingToken,
    pingingToken,
    txError,
    lastTxHash,
    claimSalary,
    pingStream,
    refetch,
  } = useEpayAgentPrizePool();

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd,
  } = useEpayLiveRates(localCurrency);

  const pricesUsd: Record<PrizeTokenKey, number> = useMemo(
    () => ({
      USDT: usdtPriceUsd,
      EUSD: eusdPriceUsd,
      ECOIN: ecoinPriceUsd,
      BNB: bnbPriceUsd,
    }),
    [usdtPriceUsd, eusdPriceUsd, ecoinPriceUsd, bnbPriceUsd]
  );

  const totals = useMemo(() => {
    let grossUsd = 0;
    let dailyUsd = 0;

    PRIZE_TOKENS.forEach((t) => {
      const m = metricsByToken[t.key];
      if (!m) return;
      grossUsd += m.pendingFormatted * pricesUsd[t.key];
      dailyUsd += m.perDayFormatted * pricesUsd[t.key];
    });

    return {
      grossUsd,
      netUsd: grossUsd * 0.9,
      netLocal: grossUsd * 0.9 * (fiatPerUsd || 1),
      dailyUsd,
    };
  }, [metricsByToken, pricesUsd, fiatPerUsd]);

  const activeMetric = metricsByToken[selectedToken];
  const activePriceUsd = pricesUsd[selectedToken];

  const showVaults = activeTab === 'vaults' || activeTab === 'all';
  const showOverview = activeTab === 'overview' || activeTab === 'all';
  const showActivity = activeTab === 'activity' || activeTab === 'all';

  return (
    <main className="pt-22 lg:pt-28 pb-32 lg:pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <SalaryHeader
          isContractConfigured={isContractConfigured}
          isLoading={isLoading}
          onRefresh={() => refetch()}
        />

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
              <span>Operação confirmada na BNB Smart Chain!</span>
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

        {/* MÓDULO 1: COFRES SALARIAIS & SAQUE */}
        {showVaults && (
          <div className="space-y-6">
            <GlobalSalarySummary
              grossUsd={totals.grossUsd}
              netUsd={totals.netUsd}
              netLocal={totals.netLocal}
              dailyUsd={totals.dailyUsd}
              localCurrency={localCurrency}
              onChangeCurrency={handleCurrencyChange}
              isConnected={isConnected}
              address={address}
            />

            <TokenVaultSelector
              metricsByToken={metricsByToken}
              pricesUsd={pricesUsd}
              selectedToken={selectedToken}
              onSelectToken={setSelectedToken}
            />

            {activeMetric && (
              <ActiveVaultPanel
                selectedToken={selectedToken}
                activeMetric={activeMetric}
                activePriceUsd={activePriceUsd}
                isConnected={isConnected}
                claimingToken={claimingToken}
                pingingToken={pingingToken}
                onClaim={claimSalary}
                onPing={pingStream}
                onOpenRegistry={() => setActiveTab('activity')}
              />
            )}
          </div>
        )}

        {/* MÓDULO 2: COMO FUNCIONA O SCORE & STREAM 24H */}
        {showOverview && <HowSalaryWorks />}

        {/* MÓDULO 3: EDEN ACTIVITY REGISTRY ON-CHAIN */}
        {showActivity && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#07111e]/90 border border-amber-500/30 rounded-2xl px-4 py-3">
              <span className="text-xs font-bold text-amber-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Registo Imutável On-Chain • Inclui recibos{' '}
                <code className="text-amber-300">SALARY_CLAIM</code>
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('vaults')}
                className="text-xs font-black text-purple-300 hover:text-white transition cursor-pointer"
              >
                ← Voltar aos Cofres Salariais
              </button>
            </div>

            <EdenActivityHistoryPanel />
          </div>
        )}
      </div>
    </main>
  );
}
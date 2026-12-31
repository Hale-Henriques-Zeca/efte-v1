"use client";

import React, { useMemo, useState } from "react";
import { EcmShell, EcmTab } from "./components/EcmShell";
import {
  INITIAL_BALANCE_MOCK,
  INITIAL_BOT_SETUP,
  INITIAL_RUNNING_BOTS,
  MOCK_PAIRS,
} from "./lib/mockData";
import MarketsView from "./markets/page";
import BotSetupView from "./bot/page";
import RunningBotView from "./runningBot/page";
import BalancesView from "./profit/page";
import GasHubView from "./gasHub/page";
import AssetsView from "./assets/page";
import { BotSetupConfig, MarketPairMock, RunningBotMock } from "./types/ecmBot";

export default function EcmBotPage() {
  const [tab, setTab] = useState<EcmTab>("markets");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPair, setSelectedPair] = useState<MarketPairMock>(MOCK_PAIRS[0]);
  const [setup, setSetup] = useState<BotSetupConfig>(INITIAL_BOT_SETUP);
  const [balances, setBalances] = useState(INITIAL_BALANCE_MOCK);
  const [bots, setBots] = useState<RunningBotMock[]>(INITIAL_RUNNING_BOTS);

  const filteredPairs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MOCK_PAIRS;
    return MOCK_PAIRS.filter(
      (p) => p.pair.toLowerCase().includes(q) || p.quoteAsset.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelectPair = (pair: MarketPairMock) => {
    setSelectedPair(pair);
    setSetup((prev) => ({ ...prev, pair: pair.pair, quoteAsset: pair.quoteAsset }));
  };

  const handleGoToSetup = (pair: MarketPairMock) => {
    handleSelectPair(pair);
    setTab("bot");
  };

  const handleLaunchBot = () => {
    if (balances.gasRemainingUsd <= 0 || setup.amount <= 0) return;

    const ecoinBought = setup.amount / selectedPair.priceUsd;
    const newBot: RunningBotMock = {
      id: `bot-${Date.now()}`,
      pair: selectedPair.pair,
      quoteAsset: selectedPair.quoteAsset,
      mode: setup.mode,
      status: "RUNNING",
      ecoinBought,
      quoteAllocated: setup.amount,
      entryPrice: selectedPair.priceUsd,
      currentPrice: selectedPair.priceUsd,
      realizedProfit: 0,
      unrealizedPnL: setup.amount * (setup.minProfitPercent / 100),
      takeProfitTarget: selectedPair.priceUsd * (1 + setup.minProfitPercent / 100),
      lockedProfit: 0,
      startedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };

    setBots((prev) => [newBot, ...prev]);
    setBalances((prev) => ({
      ...prev,
      capitalBalance: Math.max(0, prev.capitalBalance - setup.amount),
    }));
    setTab("running");
  };

  const handleTakeProfit = (botId: string) => {
    const target = bots.find((b) => b.id === botId);
    if (!target || target.status !== "RUNNING") return;

    const profitToCredit = target.unrealizedPnL > 0 ? target.unrealizedPnL : 5;
    setBots((prev) =>
      prev.map((b) =>
        b.id === botId
          ? {
              ...b,
              status: "STOPPED",
              realizedProfit: b.realizedProfit + profitToCredit,
              unrealizedPnL: 0,
            }
          : b
      )
    );
    setBalances((prev) => ({
      ...prev,
      profitBalance: prev.profitBalance + profitToCredit,
      capitalBalance: prev.capitalBalance + target.quoteAllocated,
    }));
    setTab("balances");
  };

  const handleStopBot = (botId: string) => {
    const target = bots.find((b) => b.id === botId);
    if (!target || target.status !== "RUNNING") return;

    setBots((prev) =>
      prev.map((b) => (b.id === botId ? { ...b, status: "STOPPED", unrealizedPnL: 0 } : b))
    );
    setBalances((prev) => ({
      ...prev,
      capitalBalance: prev.capitalBalance + target.quoteAllocated,
    }));
  };

  return (
    <EcmShell
      activeTab={tab}
      onTabChange={setTab}
      gasRemainingUsd={balances.gasRemainingUsd}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenGasStore={() => setTab("gasHub")}
    >
      {tab === "markets" && (
        <MarketsView
          pairs={filteredPairs.length ? filteredPairs : MOCK_PAIRS}
          selectedPair={selectedPair}
          onSelectPair={handleSelectPair}
          onGoToSetup={handleGoToSetup}
        />
      )}

      {tab === "bot" && (
        <BotSetupView
          selectedPair={selectedPair}
          hasGas={balances.gasRemainingUsd > 0}
          setup={setup}
          onChangeSetup={setSetup}
          onLaunchBot={handleLaunchBot}
          onOpenGasHub={() => setTab("gasHub")}
        />
      )}

      {tab === "running" && (
        <RunningBotView bots={bots} onTakeProfit={handleTakeProfit} onStopBot={handleStopBot} />
      )}

      {tab === "balances" && (
        <BalancesView
          balances={balances}
          onMoveProfitToCapital={(amount) => {
            const valid = Math.min(amount, balances.profitBalance);
            if (valid <= 0) return;
            setBalances((prev) => ({
              ...prev,
              profitBalance: prev.profitBalance - valid,
              capitalBalance: prev.capitalBalance + valid,
            }));
          }}
          onWithdrawCapital={(amount) => {
            const valid = Math.min(amount, balances.capitalBalance);
            if (valid <= 0) return;
            setBalances((prev) => ({ ...prev, capitalBalance: prev.capitalBalance - valid }));
          }}
          onWithdrawProfit={(amount) => {
            const valid = Math.min(amount, balances.profitBalance);
            if (valid <= 0) return;
            setBalances((prev) => ({ ...prev, profitBalance: prev.profitBalance - valid }));
          }}
        />
      )}

      {tab === "gasHub" && (
        <GasHubView
          gasRemainingUsd={balances.gasRemainingUsd}
          gasCapacityUsd={balances.gasCapacityUsd}
          onBuyGasDirect={({ capacityAddedUsd }) => {
            setBalances((prev) => ({
              ...prev,
              gasCapacityUsd: prev.gasCapacityUsd + capacityAddedUsd,
              gasRemainingUsd: prev.gasRemainingUsd + capacityAddedUsd,
            }));
          }}
        />
      )}

      {tab === "assets" && (
        <AssetsView
          capitalBalanceUsd={balances.capitalBalance}
          profitBalanceUsd={balances.profitBalance}
          lockedProfitUsd={balances.lockedProfitBalance}
          gasRemainingUsd={balances.gasRemainingUsd}
          gasCapacityUsd={balances.gasCapacityUsd}
          onOpenGasStore={() => setTab("gasHub")}
          onDepositWallet={async (_asset, amount) => {
            const val = Number(amount) || 0;
            if (val > 0) {
              setBalances((prev) => ({ ...prev, capitalBalance: prev.capitalBalance + val }));
            }
          }}
          onWithdrawWallet={async (source, _asset, amount) => {
            const val = Number(amount) || 0;
            if (val <= 0) return;
            setBalances((prev) =>
              source === "PROFIT"
                ? { ...prev, profitBalance: Math.max(0, prev.profitBalance - val) }
                : { ...prev, capitalBalance: Math.max(0, prev.capitalBalance - val) }
            );
          }}
          onMoveProfitToCapital={async (amountUsd) => {
            const valid = Math.min(amountUsd, balances.profitBalance);
            if (valid <= 0) return;
            setBalances((prev) => ({
              ...prev,
              profitBalance: prev.profitBalance - valid,
              capitalBalance: prev.capitalBalance + valid,
            }));
          }}
        />
      )}
    </EcmShell>
  );
}
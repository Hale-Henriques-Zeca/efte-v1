"use client";

export type CalculatorTab = "compound" | "simple";
export type EdenCompoundVariant =
  | "capital_only"
  | "gas_only"
  | "dual_linked"
  | "dual_custom_fees";

export interface CompoundParams {
  amount: number;
  ratePct: number;
  duration: number;
  compoundType: string;
  tradingFeePct: number;       // default 0.5% (50 BP)
  compoundSharePct: number;    // fatia do lucro p/ capital (ex: 30% ou 50%)
  compoundFeePct: number;      // default 10% (1000 BP) -> Treasury
  gasSharePct: number;         // fatia do lucro p/ recompra de gas (ex: 10% ou 50%)
  gasFeePct: number;           // editável (default 50% / 5000 BP -> Treasury; restante -> Gas)
  gasCapacityUsd: number;      // cap opcional para simular Gas Cap
}

export interface CompoundRow {
  day: number;
  principal: number;
  grossGain: number;
  tradingFee: number;
  netGain: number;
  capitalAdded: number;
  compoundTreasuryFee: number;
  gasSpent: number;
  gasTreasuryFee: number;
  profitLeftover: number;
  lockedProfit: number;
  total: number;
}

export interface CompoundSimulationResult {
  rows: CompoundRow[];
  finalCapital: number;
  finalProfitBalance: number;
  finalLockedProfit: number;
  totalTreasuryFees: number;
  totalGasPurchased: number;
  finalTotal: number;
}

export function simulateEdenCompounding(params: CompoundParams): CompoundSimulationResult {
  const safeShareSum = params.compoundSharePct + params.gasSharePct;
  const scale = safeShareSum > 100 ? 100 / safeShareSum : 1;

  const compShare = (params.compoundSharePct * scale) / 100;
  const gasShare = (params.gasSharePct * scale) / 100;
  const compFee = params.compoundFeePct / 100;
  const gasFee = params.gasFeePct / 100;
  const tradeFee = params.tradingFeePct / 100;

  let capital = Math.max(0, params.amount);
  let profitBalance = 0;
  let lockedProfit = 0;
  let remainingGas = Math.max(0, params.gasCapacityUsd);
  let totalTreasuryFees = 0;
  let totalGasPurchased = 0;

  const rows: CompoundRow[] = [];

  for (let i = 1; i <= Math.max(0, Math.floor(params.duration)); i++) {
    const grossGain = capital * (params.ratePct / 100);
    const tradingFee = grossGain * tradeFee;
    const netGain = Math.max(0, grossGain - tradingFee);

    let unlocked = netGain;
    let lockedThisStep = 0;

    if (params.gasCapacityUsd > 0) {
      if (remainingGas >= netGain) {
        remainingGas -= netGain;
      } else {
        unlocked = remainingGas;
        lockedThisStep = netGain - unlocked;
        lockedProfit += lockedThisStep;
        remainingGas = 0;
      }
    }

    const compoundSlice = unlocked * compShare;
    const compoundTreasuryFee = compoundSlice * compFee;
    const capitalAdded = Math.max(0, compoundSlice - compoundTreasuryFee);

    const gasSlice = unlocked * gasShare;
    const gasTreasuryFee = gasSlice * gasFee;
    const gasSpent = Math.max(0, gasSlice - gasTreasuryFee);

    const profitLeftover = Math.max(0, unlocked - compoundSlice - gasSlice);

    capital += capitalAdded;
    profitBalance += profitLeftover;
    totalTreasuryFees += tradingFee + compoundTreasuryFee + gasTreasuryFee;
    totalGasPurchased += gasSpent;

    rows.push({
      day: i,
      principal: Number(capital.toFixed(2)),
      grossGain: Number(grossGain.toFixed(2)),
      tradingFee: Number(tradingFee.toFixed(2)),
      netGain: Number(netGain.toFixed(2)),
      capitalAdded: Number(capitalAdded.toFixed(2)),
      compoundTreasuryFee: Number(compoundTreasuryFee.toFixed(2)),
      gasSpent: Number(gasSpent.toFixed(2)),
      gasTreasuryFee: Number(gasTreasuryFee.toFixed(2)),
      profitLeftover: Number(profitLeftover.toFixed(2)),
      lockedProfit: Number(lockedThisStep.toFixed(2)),
      total: Number((capital + profitBalance).toFixed(2)),
    });
  }

  return {
    rows,
    finalCapital: capital,
    finalProfitBalance: profitBalance,
    finalLockedProfit: lockedProfit,
    totalTreasuryFees,
    totalGasPurchased,
    finalTotal: capital + profitBalance,
  };
}
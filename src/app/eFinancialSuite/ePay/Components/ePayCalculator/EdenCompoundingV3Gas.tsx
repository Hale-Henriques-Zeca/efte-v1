"use client";

import EdenCompoundingEngineCard from "./EdenCompoundingEngineCard";

export default function EdenCompoundingV3Gas() {
  return (
    <EdenCompoundingEngineCard
      title="EdenCompounding V3 · Apenas Recompra de Gas"
      badge="GAS_REPURCHASE_FEE_BP"
      allowGasFeeEdit
      initialParams={{
        amount: 1000,
        ratePct: 1.5,
        duration: 30,
        compoundType: "Per Day",
        tradingFeePct: 0.5,
        compoundSharePct: 0,
        compoundFeePct: 10,
        gasSharePct: 100,
        gasFeePct: 50,
        gasCapacityUsd: 0,
      }}
    />
  );
}
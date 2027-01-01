"use client";

import EdenCompoundingEngineCard from "./EdenCompoundingEngineCard";

export default function EdenCompoundingV2Capital() {
  return (
    <EdenCompoundingEngineCard
      title="EdenCompounding V2 · Apenas Capital (1 Taxa)"
      badge="AUTO_COMPOUND_FEE_BP = 1000"
      initialParams={{
        amount: 1000,
        ratePct: 1.5,
        duration: 30,
        compoundType: "Per Day",
        tradingFeePct: 0.5,
        compoundSharePct: 100,
        compoundFeePct: 10,
        gasSharePct: 0,
        gasFeePct: 0,
        gasCapacityUsd: 0,
      }}
    />
  );
}
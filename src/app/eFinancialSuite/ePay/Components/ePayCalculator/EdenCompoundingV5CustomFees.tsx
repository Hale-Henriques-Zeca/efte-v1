"use client";

import EdenCompoundingEngineCard from "./EdenCompoundingEngineCard";

export default function EdenCompoundingV5CustomFees() {
  return (
    <EdenCompoundingEngineCard
      title="EdenCompounding V5 · Duplo Customizável (Sem Assumir 100%)"
      badge="Shares & Fees Editáveis"
      allowSharesEdit
      allowGasFeeEdit
      allowGasCapEdit
      initialParams={{
        amount: 1000,
        ratePct: 1.5,
        duration: 30,
        compoundType: "Per Day",
        tradingFeePct: 0.5,
        compoundSharePct: 30,
        compoundFeePct: 10,
        gasSharePct: 10,
        gasFeePct: 50,
        gasCapacityUsd: 130,
      }}
    />
  );
}
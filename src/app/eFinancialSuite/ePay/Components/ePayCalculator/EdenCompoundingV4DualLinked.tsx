"use client";

import EdenCompoundingEngineCard from "./EdenCompoundingEngineCard";

export default function EdenCompoundingV4DualLinked() {
  return (
    <EdenCompoundingEngineCard
      title="EdenCompounding V4 · Duplo Ligado (Capital + Gas)"
      badge="50% / 50% + Taxa Gas Editável"
      allowGasFeeEdit
      allowGasCapEdit
      initialParams={{
        amount: 1000,
        ratePct: 1.5,
        duration: 30,
        compoundType: "Per Day",
        tradingFeePct: 0.5,
        compoundSharePct: 50,
        compoundFeePct: 10,
        gasSharePct: 50,
        gasFeePct: 50,
        gasCapacityUsd: 130,
      }}
    />
  );
}
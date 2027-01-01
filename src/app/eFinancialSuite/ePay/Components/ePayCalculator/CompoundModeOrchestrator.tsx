"use client";

import { useState } from "react";
import EdenCompoundingV1Universal from "./EdenCompoundingV1Universal";
import EdenCompoundingV2Capital from "./EdenCompoundingV2Capital";
import EdenCompoundingV3Gas from "./EdenCompoundingV3Gas";
import EdenCompoundingV4DualLinked from "./EdenCompoundingV4DualLinked";
import EdenCompoundingV5CustomFees from "./EdenCompoundingV5CustomFees";

export type EdenCompoundVariant =
  | "v1_universal"
  | "v2_capital"
  | "v3_gas"
  | "v4_dual_linked"
  | "v5_custom_fees";

const VARIANTS: { id: EdenCompoundVariant; label: string }[] = [
  { id: "v1_universal", label: "V1 · Universal" },
  { id: "v2_capital", label: "V2 · Capital (1 Taxa)" },
  { id: "v3_gas", label: "V3 · Gas Repurchase" },
  { id: "v4_dual_linked", label: "V4 · Duplo Ligado" },
  { id: "v5_custom_fees", label: "V5 · Duplo + Taxas Editáveis" },
];

export default function CompoundModeOrchestrator() {
  const [variant, setVariant] = useState<EdenCompoundVariant>("v5_custom_fees");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {VARIANTS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setVariant(v.id)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
              variant === v.id
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-[#040b14] text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {variant === "v1_universal" && <EdenCompoundingV1Universal />}
      {variant === "v2_capital" && <EdenCompoundingV2Capital />}
      {variant === "v3_gas" && <EdenCompoundingV3Gas />}
      {variant === "v4_dual_linked" && <EdenCompoundingV4DualLinked />}
      {variant === "v5_custom_fees" && <EdenCompoundingV5CustomFees />}
    </div>
  );
}
"use client";

import { useState } from "react";
import EdenCompoundingV1Universal from "./EdenCompoundingV1Universal";
import EdenCompoundingV2Capital from "./EdenCompoundingV2Capital";
import EdenCompoundingV3Gas from "./EdenCompoundingV3Gas";
import EdenCompoundingV4DualLinked from "./EdenCompoundingV4DualLinked";
import EdenCompoundingV5CustomFees from "./EdenCompoundingV5CustomFees";

export type EdenCompoundingVersionId = "v1" | "v2" | "v3" | "v4" | "v5";

const VERSION_TABS: { id: EdenCompoundingVersionId; label: string }[] = [
  { id: "v1", label: "V1 · Universal" },
  { id: "v2", label: "V2 · Capital (1 Taxa)" },
  { id: "v3", label: "V3 · Gas Repurchase" },
  { id: "v4", label: "V4 · Duplo Ligado" },
  { id: "v5", label: "V5 · Duplo + Taxas Editáveis" },
];

export default function EdenCompoundingVersions() {
  const [version, setVersion] = useState<EdenCompoundingVersionId>("v1");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {VERSION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setVersion(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
              version === tab.id
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-[#040b14] text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {version === "v1" && <EdenCompoundingV1Universal />}
      {version === "v2" && <EdenCompoundingV2Capital />}
      {version === "v3" && <EdenCompoundingV3Gas />}
      {version === "v4" && <EdenCompoundingV4DualLinked />}
      {version === "v5" && <EdenCompoundingV5CustomFees />}
    </div>
  );
}
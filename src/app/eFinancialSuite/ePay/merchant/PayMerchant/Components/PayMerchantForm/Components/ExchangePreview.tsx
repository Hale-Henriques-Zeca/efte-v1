"use client";

import { ArrowLeftRight } from "lucide-react";
import { MerchantTokenSymbol } from "@/hooks/ePayMerchant/useEpayMerchant";

interface ExchangePreviewProps {
  selectedAsset: MerchantTokenSymbol;
  assetPriceUsd: number;
  fiatCurrency: string;
  fiatPerUsd: number;
  loadingRates: boolean;
}

export default function ExchangePreview({
  selectedAsset,
  assetPriceUsd,
  fiatCurrency,
  fiatPerUsd,
  loadingRates,
}: ExchangePreviewProps) {
  const unitLocal = assetPriceUsd * fiatPerUsd;

  return (
    <div className="rounded-2xl bg-[#040b14] border border-slate-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2 text-slate-400">
        <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-bold">Oráculo ePay ao Vivo:</span>
      </div>

      <div className="font-black text-amber-400">
        {loadingRates
          ? "Atualizando..."
          : `1 ${selectedAsset} = $${assetPriceUsd.toFixed(
              selectedAsset === "ECOIN" ? 6 : 2
            )} ≈ ${unitLocal.toFixed(2)} ${fiatCurrency}`}
      </div>
    </div>
  );
}
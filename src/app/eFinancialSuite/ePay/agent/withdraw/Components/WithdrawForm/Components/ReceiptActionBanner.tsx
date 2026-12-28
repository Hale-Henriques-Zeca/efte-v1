"use client";

import { useState } from "react";
import { Check, ExternalLink, FileDown, Share2 } from "lucide-react";
import {
  openReceiptPrintWindow,
  shareReceiptToClient,
  TransactionReceiptData,
} from "./receiptGenerator";
import { getReceiptTranslations } from "./receiptLocale";

interface ReceiptActionBannerProps {
  receipt: TransactionReceiptData;
  statusLabel?: string;
}

export default function ReceiptActionBanner({
  receipt,
  statusLabel,
}: ReceiptActionBannerProps) {
  const [sharedState, setSharedState] = useState<"idle" | "copied" | "shared">("idle");
  const t = getReceiptTranslations(receipt.fiatCurrency);

  const handleShare = async () => {
    const result = await shareReceiptToClient(receipt);
    if (result === "copied") {
      setSharedState("copied");
      setTimeout(() => setSharedState("idle"), 2500);
    } else if (result === "shared") {
      setSharedState("shared");
      setTimeout(() => setSharedState("idle"), 2500);
    }
  };

  return (
    <div className="rounded-2xl bg-emerald-950/35 border border-emerald-500/35 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-emerald-300 flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full border border-emerald-400 inline-flex items-center justify-center text-[10px]">
            ✓
          </span>
          {statusLabel || t.settledBanner}
        </span>

        {receipt.txHash && (
          <a
            href={`https://bscscan.com/tx/${receipt.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-300 hover:text-emerald-200 font-bold inline-flex items-center gap-1 underline underline-offset-2"
          >
            <span>BscScan</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => openReceiptPrintWindow(receipt)}
          className="h-9 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5" />
          <span>{t.downloadPdf}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="h-9 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          {sharedState === "copied" ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{t.copiedSummary}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>{t.sendToClient}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
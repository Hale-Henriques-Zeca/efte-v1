"use client";

import { useState } from "react";
import {
  Check,
  ExternalLink,
  FileDown,
  ImageDown,
  Loader2,
  Share2,
} from "lucide-react";
import {
  downloadReceiptPng,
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
  statusLabel = "Depósito liquidado on-chain!",
}: ReceiptActionBannerProps) {
  const [sharedState, setSharedState] = useState<"idle" | "copied" | "shared">("idle");
  const [pngState, setPngState] = useState<"idle" | "loading" | "done">("idle");

  const t = getReceiptTranslations(receipt.fiatCurrency);

  const handleDownloadPng = async () => {
    setPngState("loading");
    const ok = await downloadReceiptPng(receipt);
    if (ok) {
      setPngState("done");
      setTimeout(() => setPngState("idle"), 2500);
    } else {
      setPngState("idle");
    }
  };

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
          {statusLabel}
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => openReceiptPrintWindow(receipt)}
          className="h-9 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.downloadPdf}</span>
        </button>

        <button
          type="button"
          disabled={pngState === "loading"}
          onClick={handleDownloadPng}
          className="h-9 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 disabled:opacity-60 border border-cyan-500/40 text-cyan-300 text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          {pngState === "loading" ? (
            <>
              <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
              <span className="truncate">{t.generatingPng}</span>
            </>
          ) : pngState === "done" ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.pngDownloaded}</span>
            </>
          ) : (
            <>
              <ImageDown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.downloadPng}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="h-9 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          {sharedState === "copied" ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.copiedSummary}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.sendToClient}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
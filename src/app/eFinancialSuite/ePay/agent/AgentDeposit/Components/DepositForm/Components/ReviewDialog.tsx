"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import PostTxReceiptActions from "./PostTxReceiptActions";
import type { DepositReceiptData } from "./receiptGenerator";

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isPending: boolean;
  stepStatus: string;
  txHash?: string | null;
  lastReceipt?: DepositReceiptData | null;
  agentWallet?: string;
  data: {
    fiatCurrency: string;
    localBankingMethod: string;
    asset: string;
    clientCode: string;
    clientWallet: string;
    localAmount: number;
    usdEquivalent: number;
    cryptoGross: number;
    clientNetCrypto: number;
    agentCommissionUsd: number;
  };
}

export default function ReviewDialog({
  isOpen,
  onClose,
  onConfirm,
  isPending,
  stepStatus,
  txHash,
  lastReceipt,
  agentWallet,
  data,
}: ReviewDialogProps) {
  if (!isOpen) return null;

  const receiptPayload: DepositReceiptData = lastReceipt ?? {
    operationType: "DEPOSIT",
    agentWallet,
    ...data,
    txHash,
  };

  const decimals = receiptPayload.asset === "ECOIN" ? 2 : 4;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#07111e] border border-emerald-500/35 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
        <div className="text-center border-b border-slate-800 pb-3">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Assinatura On-Chain EPayAgentSystem</span>
          </div>
          <h3 className="text-lg font-black text-white">
            CONFIRMAR DEPÓSITO AO CLIENTE
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Carteira do Cliente</span>
            <span className="font-mono text-emerald-300">
              {receiptPayload.clientWallet
                ? `${receiptPayload.clientWallet.slice(0, 6)}...${receiptPayload.clientWallet.slice(-4)}`
                : "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Canal Local Recebido</span>
            <span className="font-bold text-amber-300">
              {receiptPayload.localBankingMethod}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Valor Local</span>
            <span className="font-bold text-white">
              {receiptPayload.localAmount.toFixed(2)} {receiptPayload.fiatCurrency} ($
              {receiptPayload.usdEquivalent.toFixed(2)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Sua Comissão (5%)</span>
            <span className="font-bold text-emerald-400">
              +${receiptPayload.agentCommissionUsd.toFixed(4)} USD
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">Cliente Recebe (90%)</span>
            <span className="text-emerald-400">
              {receiptPayload.clientNetCrypto.toFixed(decimals)}{" "}
              {receiptPayload.asset}
            </span>
          </div>
        </div>

        {txHash && <PostTxReceiptActions receipt={receiptPayload} />}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="h-11 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            {txHash ? "Fechar" : "Cancelar"}
          </button>
          <button
            type="button"
            disabled={isPending || Boolean(txHash)}
            onClick={onConfirm}
            className="h-11 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{stepStatus || "Assinando..."}</span>
              </>
            ) : (
              <span>{txHash ? "Confirmado" : "Confirmar Depósito"}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
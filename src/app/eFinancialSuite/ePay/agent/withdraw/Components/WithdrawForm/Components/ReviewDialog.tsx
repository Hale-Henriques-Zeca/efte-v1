"use client";

import { Loader2, ShieldAlert } from "lucide-react";
import PostTxReceiptActions from "./PostTxReceiptActions";

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isPending: boolean;
  stepStatus: string;
  txHash?: string | null;
  data: {
    fiatCurrency: string;
    localBankingMethod: string;
    asset: string;
    agentId: string;
    agentName: string;
    agentPhone: string;
    agentWallet: string;
    cryptoAmount: number;
    usdValue: number;
    grossLocalAmount: number;
    netLocalToClient: number;
  };
}

export default function ReviewDialog({
  isOpen,
  onClose,
  onConfirm,
  isPending,
  stepStatus,
  txHash,
  data,
}: ReviewDialogProps) {
  if (!isOpen) return null;

  const feeCrypto = data.cryptoAmount * 0.1;
  const decimals = data.asset === "ECOIN" ? 2 : 4;

  const receiptPayload = {
    operationType: "WITHDRAW" as const,
    ...data,
    txHash,
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#07111e] border border-rose-500/35 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
        <div className="text-center border-b border-slate-800 pb-3">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-rose-400 mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Assinatura On-Chain EPayAgentSystem</span>
          </div>
          <h3 className="text-lg font-black text-white">
            CONFIRMAR LEVANTAMENTO
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Agente Credenciado</span>
            <span className="font-black text-rose-400">
              {data.agentName || data.agentId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Método de Recebimento</span>
            <span className="font-bold text-amber-300">
              {data.localBankingMethod}
            </span>
          </div>
          {data.agentPhone && (
            <div className="flex justify-between">
              <span className="text-slate-400">Contacto do Agente</span>
              <span className="font-mono text-slate-200">{data.agentPhone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-400">Débito da Sua Carteira</span>
            <span className="font-black text-white">
              {data.cryptoAmount.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Taxa de Protocolo (10%)</span>
            <span className="font-bold text-rose-400">
              -{feeCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">
              A Receber ({data.localBankingMethod})
            </span>
            <span className="text-emerald-400">
              {data.netLocalToClient.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {data.fiatCurrency}
            </span>
          </div>
        </div>

        {/* Aparece APENAS depois da confirmação on-chain */}
        {txHash && (
          <PostTxReceiptActions
            statusLabel="Levantamento liquidado on-chain!"
            receipt={receiptPayload}
          />
        )}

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
            className="h-11 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 disabled:opacity-60 text-white text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{stepStatus || "Assinando..."}</span>
              </>
            ) : (
              <span>{txHash ? "Confirmado" : "Confirmar On-Chain"}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
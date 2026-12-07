"use client";

import React from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Network,
  ShieldAlert,
  X,
} from "lucide-react";
import { EpayAdminFeedbackState, shortenAddress } from "./epayAdminConfig";

interface GuardProps {
  isConnected: boolean;
  isCorrectChain: boolean;
  isCheckingPermission: boolean;
  isOwner: boolean;
  address?: `0x${string}`;
  contractOwner?: string;
  onSwitchChain: () => void;
  onDisconnect: () => void;
}

export function EpayAdminAccessGuard({
  isConnected,
  isCorrectChain,
  isCheckingPermission,
  isOwner,
  address,
  contractOwner,
  onSwitchChain,
  onDisconnect,
}: GuardProps) {
  return (
    <div className="w-full max-w-xl mx-auto rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-10 text-center space-y-5 shadow-2xl">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
        {isCheckingPermission ? (
          <Loader2 className="w-7 h-7 animate-spin" />
        ) : !isConnected ? (
          <Lock className="w-7 h-7" />
        ) : !isCorrectChain ? (
          <Network className="w-7 h-7" />
        ) : (
          <ShieldAlert className="w-7 h-7 text-rose-400" />
        )}
      </div>

      {!isConnected && (
        <>
          <h2 className="text-xl font-black text-white">
            Acesso Restrito ao Administrador
          </h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Conecte a carteira <strong className="text-white">Owner</strong> do
            contrato <code className="text-emerald-400">EPayAgentSystem</code>{" "}
            para gerir moedas, pausa/reativação e integrações on-chain.
          </p>
          <div className="flex justify-center pt-2">
            <ConnectButton />
          </div>
        </>
      )}

      {isConnected && !isCorrectChain && (
        <>
          <h2 className="text-xl font-black text-amber-400">
            Rede Incorreta Detectada
          </h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            O contrato <code className="text-emerald-400">EPayAgentSystem</code>{" "}
            opera exclusivamente na{" "}
            <strong className="text-white">BNB Smart Chain (Chain ID 56)</strong>.
          </p>
          <button
            type="button"
            onClick={onSwitchChain}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Alternar para BNB Smart Chain (BSC)
          </button>
        </>
      )}

      {isConnected && isCorrectChain && isCheckingPermission && (
        <>
          <h2 className="text-lg font-black text-white">
            Validando Permissão On-Chain...
          </h2>
          <p className="text-xs text-slate-400">
            Consultando <code>owner()</code> diretamente no contrato
            EPayAgentSystem na BSC.
          </p>
        </>
      )}

      {isConnected && isCorrectChain && !isCheckingPermission && !isOwner && (
        <>
          <h2 className="text-xl font-black text-rose-400">
            Carteira Sem Permissão de Owner
          </h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            A carteira conectada ({shortenAddress(address)}) não corresponde ao{" "}
            <strong className="text-white">Owner</strong> registrado on-chain
            neste contrato ({shortenAddress(contractOwner)}).
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onDisconnect}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Desconectar Carteira</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function EpayAdminFeedbackBanner({
  feedback,
  onClose,
}: {
  feedback: EpayAdminFeedbackState;
  onClose: () => void;
}) {
  if (!feedback) return null;
  const isSuccess = feedback.type === "success";

  return (
    <div
      className={`p-4 rounded-2xl border flex items-start justify-between gap-3 text-xs ${
        isSuccess
          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
          : "bg-rose-500/10 border-rose-500/40 text-rose-300"
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
        )}
        <div className="space-y-1 min-w-0">
          <p className="font-bold break-words">{feedback.message}</p>
          {feedback.txHash && (
            <a
              href={`https://bscscan.com/tx/${feedback.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline font-black text-[11px]"
            >
              <span>Ver transação no BscScan</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
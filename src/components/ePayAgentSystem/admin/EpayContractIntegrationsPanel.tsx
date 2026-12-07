"use client";

import React, { useState } from "react";
import { isAddress } from "viem";
import { useWriteContract } from "wagmi";
import {
  Activity,
  ExternalLink,
  KeyRound,
  Layers,
  Loader2,
  Save,
} from "lucide-react";
import { epayAgentSystemAdminAbi } from "@/lib/abis/ePayAgentSystem/epayAgentSystemAdminAbi";
import {
  EpayAdminFeedbackState,
  EpayExecuteTxFn,
  shortenAddress,
} from "./epayAdminConfig";

interface Props {
  agentSystemAddress: `0x${string}`;
  currentFeeCollector?: string;
  currentActivityRegistry?: string;
  currentOwner?: string;
  usdtAddress?: string;
  eusdAddress?: string;
  ecoinAddress?: string;
  busyAction: string | null;
  onFeedback: (fb: EpayAdminFeedbackState) => void;
  executeTx: EpayExecuteTxFn;
}

export function EpayContractIntegrationsPanel({
  agentSystemAddress,
  currentFeeCollector,
  currentActivityRegistry,
  currentOwner,
  usdtAddress,
  eusdAddress,
  ecoinAddress,
  busyAction,
  onFeedback,
  executeTx,
}: Props) {
  const { writeContractAsync } = useWriteContract();

  const [newCollector, setNewCollector] = useState("");
  const [newRegistry, setNewRegistry] = useState("");
  const [newOwner, setNewOwner] = useState("");

  const handleUpdateFeeCollector = (e: React.FormEvent) => {
    e.preventDefault();
    const target = newCollector.trim();
    if (!isAddress(target)) {
      onFeedback({
        type: "error",
        message: "Endereço inválido para o novo FeeCollector.",
      });
      return;
    }

    executeTx(
      "update-collector",
      "Endereço do FeeCollector atualizado on-chain com sucesso!",
      () =>
        writeContractAsync({
          address: agentSystemAddress,
          abi: epayAgentSystemAdminAbi,
          functionName: "setFeeCollector",
          args: [target as `0x${string}`],
        }),
      () => setNewCollector("")
    );
  };

  const handleUpdateActivityRegistry = (e: React.FormEvent) => {
    e.preventDefault();
    const target = newRegistry.trim();
    if (!isAddress(target)) {
      onFeedback({
        type: "error",
        message: "Endereço inválido para o EdenActivityRegistry.",
      });
      return;
    }

    executeTx(
      "update-registry",
      "Endereço do EdenActivityRegistry atualizado on-chain com sucesso!",
      () =>
        writeContractAsync({
          address: agentSystemAddress,
          abi: epayAgentSystemAdminAbi,
          functionName: "setActivityRegistry",
          args: [target as `0x${string}`],
        }),
      () => setNewRegistry("")
    );
  };

  const handleTransferOwnership = (e: React.FormEvent) => {
    e.preventDefault();
    const target = newOwner.trim();
    if (!isAddress(target)) {
      onFeedback({
        type: "error",
        message: "Endereço inválido para transferência de Ownership.",
      });
      return;
    }

    executeTx(
      "transfer-owner",
      "Propriedade (Owner) do contrato EPayAgentSystem transferida on-chain!",
      () =>
        writeContractAsync({
          address: agentSystemAddress,
          abi: epayAgentSystemAdminAbi,
          functionName: "transferOwnership",
          args: [target as `0x${string}`],
        }),
      () => setNewOwner("")
    );
  };

  const contractRows = [
    { label: "EPayAgentSystem (Proxy)", addr: agentSystemAddress },
    { label: "FeeCollector Atual", addr: currentFeeCollector },
    { label: "EdenActivityRegistry Atual", addr: currentActivityRegistry },
    { label: "Owner On-Chain", addr: currentOwner },
    { label: "Token E-USD", addr: eusdAddress },
    { label: "Token USDT", addr: usdtAddress },
    { label: "Token eCoin", addr: ecoinAddress },
  ];

  return (
    <div className="space-y-6">
      {/* Formulários de Configuração de Contratos */}
      <div className="rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 space-y-5 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
            GOVERNANÇA & INTEGRAÇÕES UUPS
          </span>
          <h2 className="text-lg font-black text-white mt-0.5">
            Módulos Vinculados & Ownership
          </h2>
        </div>

        {/* 1. FeeCollector */}
        <form onSubmit={handleUpdateFeeCollector} className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-300 inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Atualizar FeeCollector (10% Split)
            </span>
            <span className="font-mono text-slate-400">
              Atual: {shortenAddress(currentFeeCollector)}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCollector}
              onChange={(e) => setNewCollector(e.target.value)}
              placeholder="Novo endereço FeeCollector 0x..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={busyAction !== null || !newCollector.trim()}
              className="px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {busyAction === "update-collector" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Salvar</span>
            </button>
          </div>
        </form>

        {/* 2. ActivityRegistry */}
        <form onSubmit={handleUpdateActivityRegistry} className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-slate-300 inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Atualizar EdenActivityRegistry
            </span>
            <span className="font-mono text-slate-400">
              Atual: {shortenAddress(currentActivityRegistry)}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newRegistry}
              onChange={(e) => setNewRegistry(e.target.value)}
              placeholder="Novo endereço ActivityRegistry 0x..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={busyAction !== null || !newRegistry.trim()}
              className="px-4 h-10 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {busyAction === "update-registry" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Salvar</span>
            </button>
          </div>
        </form>

        {/* 3. Transfer Ownership */}
        <form
          onSubmit={handleTransferOwnership}
          className="space-y-2 pt-3 border-t border-slate-800/80"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-amber-300 inline-flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              Transferir Ownership do Contrato
            </span>
            <span className="font-mono text-slate-400">
              Owner: {shortenAddress(currentOwner)}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              placeholder="Novo endereço Owner 0x..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#0b1726] border border-amber-500/30 text-xs font-mono text-amber-200 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={busyAction !== null || !newOwner.trim()}
              className="px-4 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {busyAction === "transfer-owner" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <KeyRound className="w-3.5 h-3.5" />
              )}
              <span>Transferir</span>
            </button>
          </div>
        </form>
      </div>

      {/* Auditoria de Endereços On-Chain */}
      <div className="rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 space-y-3 shadow-xl">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
          AUDITORIA DE ENDEREÇOS ON-CHAIN (BSC MAINNET)
        </h3>
        <div className="divide-y divide-slate-800/70">
          {contractRows.map((row) => (
            <div
              key={row.label}
              className="py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <span className="text-slate-400 font-medium">{row.label}</span>
              {row.addr ? (
                <a
                  href={`https://bscscan.com/address/${row.addr}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1.5"
                >
                  <span>{shortenAddress(row.addr)}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-slate-600">—</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
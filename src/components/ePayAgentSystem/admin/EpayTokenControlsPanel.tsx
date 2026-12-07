"use client";

import React from "react";
import { useWriteContract } from "wagmi";
import {
  CheckCircle2,
  Loader2,
  PauseCircle,
  PlayCircle,
  Power,
  ShieldCheck,
} from "lucide-react";
import { epayAgentSystemAdminAbi } from "@/lib/abis/ePayAgentSystem/epayAgentSystemAdminAbi";
import { EpayExecuteTxFn } from "./epayAdminConfig";

interface Props {
  agentSystemAddress: `0x${string}`;
  usdtEnabled?: boolean;
  eusdEnabled?: boolean;
  ecoinEnabled?: boolean;
  bnbEnabled?: boolean;
  busyAction: string | null;
  executeTx: EpayExecuteTxFn;
}

export function EpayTokenControlsPanel({
  agentSystemAddress,
  usdtEnabled,
  eusdEnabled,
  ecoinEnabled,
  bnbEnabled,
  busyAction,
  executeTx,
}: Props) {
  const { writeContractAsync } = useWriteContract();

  const tokens = [
    {
      id: "EUSD",
      name: "eDollar (E-USD)",
      desc: "Stablecoin nativa EdenKingDom",
      icon: "/crypto/edollar.png",
      enabled: eusdEnabled,
      fnName: "setEUSDEnabled" as const,
    },
    {
      id: "USDT",
      name: "Tether USD (USDT)",
      desc: "Stablecoin BEP-20 BSC",
      icon: "/crypto/usdt2.png",
      enabled: usdtEnabled,
      fnName: "setUSDTEnabled" as const,
    },
    {
      id: "ECOIN",
      name: "EdenKingDom Coin (eCoin)",
      desc: "Token utilitário do ecossistema",
      icon: "/crypto/ecoin1.png",
      enabled: ecoinEnabled,
      fnName: "setECOINEnabled" as const,
    },
    {
      id: "BNB",
      name: "BNB Nativo (Gas / Native)",
      desc: "Moeda nativa da BNB Smart Chain",
      icon: "/crypto/bnb.png",
      enabled: bnbEnabled,
      fnName: "setBNBEnabled" as const,
    },
  ];

  const handleToggleSingle = (
    tokenId: string,
    fnName:
      | "setUSDTEnabled"
      | "setEUSDEnabled"
      | "setECOINEnabled"
      | "setBNBEnabled",
    currentState?: boolean
  ) => {
    const nextState = !currentState;
    executeTx(
      `toggle-${tokenId}`,
      `${tokenId} ${
        nextState ? "ativada (unpaused)" : "pausada (paused)"
      } on-chain com sucesso!`,
      () =>
        writeContractAsync({
          address: agentSystemAddress,
          abi: epayAgentSystemAdminAbi,
          functionName: fnName,
          args: [nextState],
        })
    );
  };

  const handleSetAll = (enableAll: boolean) => {
    executeTx(
      enableAll ? "enable-all" : "pause-all",
      enableAll
        ? "Todas as 4 moedas foram reativadas (unpaused) on-chain!"
        : "Todas as 4 moedas foram pausadas on-chain!",
      () =>
        writeContractAsync({
          address: agentSystemAddress,
          abi: epayAgentSystemAdminAbi,
          functionName: "setAllTokensEnabled",
          args: [enableAll, enableAll, enableAll, enableAll],
        })
    );
  };

  const allActive = Boolean(
    usdtEnabled && eusdEnabled && ecoinEnabled && bnbEnabled
  );
  const allPaused =
    usdtEnabled === false &&
    eusdEnabled === false &&
    ecoinEnabled === false &&
    bnbEnabled === false;

  return (
    <div className="rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 space-y-5 shadow-xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
            CONTROLE DE LIQUIDEZ & PAUSA POR MOEDA
          </span>
          <h2 className="text-lg font-black text-white mt-0.5">
            Ativação / Pausa de Moedas (Cash-In & Cash-Out)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Alterações refletem imediatamente nos painéis de Agentes e Clientes
            na BNB Smart Chain.
          </p>
        </div>

        {/* Ações Rápidas em Lote (setAllTokensEnabled) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busyAction !== null || allActive}
            onClick={() => handleSetAll(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-black uppercase tracking-wider disabled:opacity-40 transition-all cursor-pointer"
          >
            {busyAction === "enable-all" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5" />
            )}
            <span>Ativar Todas</span>
          </button>

          <button
            type="button"
            disabled={busyAction !== null || allPaused}
            onClick={() => handleSetAll(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-[11px] font-black uppercase tracking-wider disabled:opacity-40 transition-all cursor-pointer"
          >
            {busyAction === "pause-all" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <PauseCircle className="w-3.5 h-3.5" />
            )}
            <span>Pausar Todas</span>
          </button>
        </div>
      </div>

      {/* Lista Individual das 4 Moedas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {tokens.map((item) => {
          const isBusy = busyAction === `toggle-${item.id}`;
          const isActive = item.enabled === true;
          const isUnknown = item.enabled === undefined;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                isActive
                  ? "bg-[#0b1726] border-emerald-500/30"
                  : "bg-[#060b14] border-rose-500/30"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.icon}
                  alt={item.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      "/crypto/usdt2.png";
                  }}
                  className={`w-9 h-9 rounded-full object-contain shrink-0 bg-black/50 p-1 ${
                    !isActive && !isUnknown ? "grayscale opacity-60" : ""
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white truncate">
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {item.desc}
                  </p>
                  <div className="mt-1">
                    {isUnknown ? (
                      <span className="text-[10px] font-bold text-slate-500">
                        Lendo contrato...
                      </span>
                    ) : isActive ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        Ativa (Unpaused)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-rose-400">
                        <PauseCircle className="w-3 h-3" />
                        Pausada (Paused)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={busyAction !== null || isUnknown}
                onClick={() =>
                  handleToggleSingle(item.id, item.fnName, item.enabled)
                }
                className={`px-3.5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all shrink-0 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer ${
                  isActive
                    ? "bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/60"
                }`}
              >
                {isBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Power className="w-3.5 h-3.5" />
                )}
                <span>{isActive ? "Pausar" : "Ativar"}</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          Taxa fixa de protocolo on-chain: <strong className="text-white">10%</strong>{" "}
          (90% entregue diretamente ao destinatário e 10% roteado ao{" "}
          <code>FeeCollector</code>).
        </span>
      </div>
    </div>
  );
}
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  useAccount,
  useDisconnect,
  usePublicClient,
  useReadContracts,
  useSwitchChain,
} from "wagmi";
import { bsc } from "wagmi/chains";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Hash,
  Percent,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { EPAY_HUB_CONTRACTS } from "@/lib/contracts/ePayHubContracts";
import { epayAgentSystemAdminAbi } from "@/lib/abis/ePayAgentSystem/epayAgentSystemAdminAbi";
import {
  EpayAdminFeedbackState,
  EpayExecuteTxFn,
  extractEpayAdminError,
  shortenAddress,
} from "@/components/ePayAgentSystem/admin/epayAdminConfig";
import {
  EpayAdminAccessGuard,
  EpayAdminFeedbackBanner,
} from "@/components/ePayAgentSystem/admin/EpaySharedUI";
import { EpayTokenControlsPanel } from "@/components/ePayAgentSystem/admin/EpayTokenControlsPanel";
import { EpayContractIntegrationsPanel } from "@/components/ePayAgentSystem/admin/EpayContractIntegrationsPanel";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

export default function EpayAgentSystemAdminPage() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const publicClient = usePublicClient({ chainId: bsc.id });
  const queryClient = useQueryClient();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const agentSystemAddress =
    (EPAY_HUB_CONTRACTS.EPayAgentSystem as `0x${string}` | undefined) ??
    ZERO_ADDRESS;

  const hasValidContract =
    agentSystemAddress.toLowerCase() !== ZERO_ADDRESS.toLowerCase();

  const isCorrectChain = chain?.id === bsc.id;

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<EpayAdminFeedbackState>(null);

  /* ================= LEITURA MULTICALL 100% ON-CHAIN (SEM .ENV) ================= */

  const {
    data: reads,
    isLoading: isLoadingReads,
    refetch: refetchAllReads,
  } = useReadContracts({
    contracts: [
      // [0] owner()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "owner",
        chainId: bsc.id,
      },
      // [1] getEnabledTokens()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "getEnabledTokens",
        chainId: bsc.id,
      },
      // [2] operationNonce()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "operationNonce",
        chainId: bsc.id,
      },
      // [3] OPERATION_FEE_BP()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "OPERATION_FEE_BP",
        chainId: bsc.id,
      },
      // [4] feeCollector()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "feeCollector",
        chainId: bsc.id,
      },
      // [5] activityRegistry()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "activityRegistry",
        chainId: bsc.id,
      },
      // [6] usdt()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "usdt",
        chainId: bsc.id,
      },
      // [7] eusd()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "eusd",
        chainId: bsc.id,
      },
      // [8] ecoin()
      {
        address: agentSystemAddress,
        abi: epayAgentSystemAdminAbi,
        functionName: "ecoin",
        chainId: bsc.id,
      },
    ],
    query: {
      enabled: mounted && isConnected && isCorrectChain && hasValidContract,
      refetchInterval: 12_000,
    },
  });

  const onChainOwner =
    reads?.[0]?.status === "success" ? String(reads[0].result) : "";

  const isOwner = Boolean(
    isConnected &&
      address &&
      onChainOwner &&
      address.toLowerCase() === onChainOwner.toLowerCase()
  );

  async function syncAllReads() {
    setIsRefreshing(true);
    try {
      await Promise.all([refetchAllReads(), queryClient.invalidateQueries()]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const executeTx: EpayExecuteTxFn = async (
    actionKey,
    successLabel,
    fn,
    onSuccessReset
  ) => {
    try {
      setFeedback(null);
      setBusyAction(actionKey);
      const hash = await fn();
      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }
      await syncAllReads();
      onSuccessReset?.();
      setFeedback({
        type: "success",
        message: successLabel,
        txHash: hash,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractEpayAdminError(err),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const enabledTuple =
    reads?.[1]?.status === "success"
      ? (reads[1].result as readonly [boolean, boolean, boolean, boolean])
      : undefined;

  const usdtEnabled = enabledTuple ? enabledTuple[0] : undefined;
  const eusdEnabled = enabledTuple ? enabledTuple[1] : undefined;
  const ecoinEnabled = enabledTuple ? enabledTuple[2] : undefined;
  const bnbEnabled = enabledTuple ? enabledTuple[3] : undefined;

  const rawNonce = reads?.[2]?.status === "success" ? reads[2].result : 0;
  const operationNonce =
    typeof rawNonce === "bigint" ? Number(rawNonce) : Number(rawNonce || 0);

  const rawFeeBp = reads?.[3]?.status === "success" ? reads[3].result : 1000;
  const feeBp =
    typeof rawFeeBp === "bigint" ? Number(rawFeeBp) : Number(rawFeeBp || 1000);
  const feePercent = (feeBp / 100).toFixed(1);

  const feeCollector =
    reads?.[4]?.status === "success" ? String(reads[4].result) : undefined;
  const activityRegistry =
    reads?.[5]?.status === "success" ? String(reads[5].result) : undefined;
  const usdtAddress =
    reads?.[6]?.status === "success" ? String(reads[6].result) : undefined;
  const eusdAddress =
    reads?.[7]?.status === "success" ? String(reads[7].result) : undefined;
  const ecoinAddress =
    reads?.[8]?.status === "success" ? String(reads[8].result) : undefined;

  const activeCurrenciesCount = [
    usdtEnabled,
    eusdEnabled,
    ecoinEnabled,
    bnbEnabled,
  ].filter(Boolean).length;

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      {/* BARRA SUPERIOR */}
      <div className="w-full max-w-6xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/financial-suite/ePay/agent/register"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Escritório do Agente</span>
        </Link>
        {mounted ? <ConnectButton showBalance={false} /> : null}
      </div>

      {/* GUARD DE ACESSO ON-CHAIN */}
      {!mounted || !isConnected || !isCorrectChain || (!isLoadingReads && !isOwner) ? (
        <EpayAdminAccessGuard
          isConnected={mounted ? isConnected : false}
          isCorrectChain={mounted ? isCorrectChain : false}
          isCheckingPermission={!mounted || isLoadingReads}
          isOwner={isOwner}
          address={address}
          contractOwner={onChainOwner}
          onSwitchChain={() => switchChain?.({ chainId: bsc.id })}
          onDisconnect={() => disconnect()}
        />
      ) : (
        <div className="w-full max-w-6xl space-y-6">
          {/* CABEÇALHO & KPIs GLOBAIS */}
          <div className="rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 ml-1">
                    EPAY AGENT SYSTEM • GOVERNANÇA ON-CHAIN (BSC)
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Painel Administrativo <span className="text-emerald-400">ePay</span>
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Owner autenticado on-chain:{" "}
                  <span className="font-mono text-emerald-300">
                    {shortenAddress(onChainOwner)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={syncAllReads}
                disabled={isRefreshing}
                className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1726] hover:bg-slate-800 border border-slate-700 text-xs font-black text-emerald-300 transition-all cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                <span>Sincronizar Blockchain</span>
              </button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Moedas Ativas no Gateway
                  </div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
                    {activeCurrenciesCount} / 4
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Total de Operações (Nonce)
                  </div>
                  <div className="text-2xl font-black text-white mt-1">
                    {operationNonce.toLocaleString("en-US")}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <Hash className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Taxa do Protocolo
                  </div>
                  <div className="text-2xl font-black text-amber-400 mt-1">
                    {feePercent}%
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                  <Percent className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* FEEDBACK ON-CHAIN */}
          <EpayAdminFeedbackBanner
            feedback={feedback}
            onClose={() => setFeedback(null)}
          />

          {/* PAINÉIS MODULARES */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <EpayTokenControlsPanel
              agentSystemAddress={agentSystemAddress}
              usdtEnabled={usdtEnabled}
              eusdEnabled={eusdEnabled}
              ecoinEnabled={ecoinEnabled}
              bnbEnabled={bnbEnabled}
              busyAction={busyAction}
              executeTx={executeTx}
            />

            <EpayContractIntegrationsPanel
              agentSystemAddress={agentSystemAddress}
              currentFeeCollector={feeCollector}
              currentActivityRegistry={activityRegistry}
              currentOwner={onChainOwner}
              usdtAddress={usdtAddress}
              eusdAddress={eusdAddress}
              ecoinAddress={ecoinAddress}
              busyAction={busyAction}
              onFeedback={setFeedback}
              executeTx={executeTx}
            />
          </div>
        </div>
      )}
    </main>
  );
}
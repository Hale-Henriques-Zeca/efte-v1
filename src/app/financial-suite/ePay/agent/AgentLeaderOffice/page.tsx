"use client";

import React from "react";
import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatUnits } from "viem";
import {
  ArrowLeft,
  Award,
  Crown,
  TrendingUp,
  Users,
} from "lucide-react";

const PRIZE_POOL_ADDRESS =
  "0x73bf2f67714CbBF81B508Bf576dFAD018d8a0De6" as const;
const UNIFIED_REFERRAL_ADDRESS =
  "0xDdeE618CcE539D505B846acE2693c6094b400198" as const;
const EUSD_ADDRESS =
  "0xF7543E5B4735C58a176269202847360aaDfA83C1" as const;

const referralStatsAbi = [
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getNetworkStats",
    outputs: [
      { internalType: "uint256", name: "l1Count", type: "uint256" },
      { internalType: "uint256", name: "l2Count", type: "uint256" },
      { internalType: "uint256", name: "l3Count", type: "uint256" },
      { internalType: "uint256", name: "totalMembers", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "user", type: "address" },
      { internalType: "address", name: "token", type: "address" },
    ],
    name: "getRewardsByLevel",
    outputs: [
      { internalType: "uint256", name: "l1Reward", type: "uint256" },
      { internalType: "uint256", name: "l2Reward", type: "uint256" },
      { internalType: "uint256", name: "l3Reward", type: "uint256" },
      { internalType: "uint256", name: "totalEarned", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

const prizePoolAbi = [
  {
    inputs: [
      { internalType: "address", name: "leader", type: "address" },
      { internalType: "address", name: "token", type: "address" },
    ],
    name: "leaderVolumeScore",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export default function AgentLeaderOfficePage() {
  const { address, isConnected } = useAccount();

  const { data: networkStats } = useReadContract({
    address: UNIFIED_REFERRAL_ADDRESS,
    abi: referralStatsAbi,
    functionName: "getNetworkStats",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const { data: levelRewards } = useReadContract({
    address: UNIFIED_REFERRAL_ADDRESS,
    abi: referralStatsAbi,
    functionName: "getRewardsByLevel",
    args: address ? [address, EUSD_ADDRESS] : undefined,
    query: { enabled: Boolean(address) },
  });

  const { data: leaderScore } = useReadContract({
    address: PRIZE_POOL_ADDRESS,
    abi: prizePoolAbi,
    functionName: "leaderVolumeScore",
    args: address ? [address, EUSD_ADDRESS] : undefined,
    query: { enabled: Boolean(address) },
  });

  const l1Agents = networkStats ? Number(networkStats[0]) : 0;
  const totalTeam = networkStats ? Number(networkStats[3]) : 0;
  const totalReferralEusd = levelRewards
    ? Number(formatUnits(levelRewards[3], 18))
    : 0;
  const scoreFormatted = leaderScore
    ? Number(formatUnits(leaderScore, 18))
    : 0;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <Link
              href="/financial-suite/ePay/agent/register"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Escritório do Agente</span>
            </Link>
            <div className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-amber-400" />
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Escritório do Agent Leader
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Gestão de Agentes recrutados, 1% direto por operação, comissões L1/L2/L3 e Ranking de Prize Pool.
            </p>
          </div>
          <ConnectButton showBalance={false} />
        </div>

        {!isConnected ? (
          <div className="p-10 rounded-3xl bg-slate-900/70 border border-slate-800 text-center text-sm text-slate-400">
            Conecte sua carteira de Agent Leader para visualizar sua rede e prêmios.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-amber-500/30">
              <div className="flex items-center justify-between text-amber-400 mb-2">
                <span className="text-xs font-black uppercase">
                  Agentes Diretos (L1)
                </span>
                <Users className="w-5 h-5" />
              </div>
              <div className="text-3xl font-black text-white">{l1Agents}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                Rede total (L1–L3): {totalTeam} membros
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
              <div className="flex items-center justify-between text-emerald-400 mb-2">
                <span className="text-xs font-black uppercase">
                  Comissões Referral (eUSD)
                </span>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-3xl font-black text-emerald-400">
                ${totalReferralEusd.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                + 1% direto em cada depósito/saque dos seus agentes
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
              <div className="flex items-center justify-between text-cyan-400 mb-2">
                <span className="text-xs font-black uppercase">
                  Volume Score (Prize Pool)
                </span>
                <Award className="w-5 h-5" />
              </div>
              <div className="text-3xl font-black text-cyan-300">
                ${scoreFormatted.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Pontuação acumulada da sua equipe
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
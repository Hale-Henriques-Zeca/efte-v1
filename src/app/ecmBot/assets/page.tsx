"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calculator,
  ExternalLink,
  Fuel,
  History,
  Layers,
  Wallet,
} from "lucide-react";
import { formatUnits, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract } from "wagmi";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
import EdenActivityHistoryPanel from "@/components/edenActivityRegistry/EdenActivityHistoryPanel";
import { useSafeNumberInput } from "../hooks/useSafeNumberInput";
import { INITIAL_BALANCE_MOCK } from "../lib/mockData";

export type AssetSymbol = "USDT" | "EUSD" | "BNB" | "ECOIN";
type GlobalPanelMode = "NONE" | "WALLET" | "CALCULATOR" | "HISTORY";

interface AssetsViewProps {
  capitalBalanceUsd?: number;
  profitBalanceUsd?: number;
  lockedProfitUsd?: number;
  gasRemainingUsd?: number;
  gasCapacityUsd?: number;
  tokenAddresses?: Partial<Record<AssetSymbol, `0x${string}`>>;
  onOpenGasStore?: () => void;
  onDepositWallet?: (asset: AssetSymbol, amount: string, parsed: bigint) => Promise<void> | void;
  onWithdrawWallet?: (
    source: "CAPITAL" | "PROFIT",
    asset: AssetSymbol,
    amount: string,
    parsed: bigint
  ) => Promise<void> | void;
  onMoveProfitToCapital?: (amountUsd: number) => Promise<void> | void;
}

const ERC20_BALANCE_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export default function AssetsView({
  capitalBalanceUsd: propCapital,
  profitBalanceUsd: propProfit,
  lockedProfitUsd: propLockedProfit,
  gasRemainingUsd: propGasRemaining,
  gasCapacityUsd: propGasCapacity,
  tokenAddresses,
  onOpenGasStore,
  onDepositWallet,
  onWithdrawWallet,
  onMoveProfitToCapital,
}: AssetsViewProps) {
  const router = useRouter();
  const { address, isConnected } = useAccount();

  const [globalPanel, setGlobalPanel] = useState<GlobalPanelMode>("NONE");

  const [localBalances, setLocalBalances] = useState({
    capital: propCapital ?? INITIAL_BALANCE_MOCK.capitalBalance,
    profit: propProfit ?? INITIAL_BALANCE_MOCK.profitBalance,
    lockedProfit: propLockedProfit ?? INITIAL_BALANCE_MOCK.lockedProfitBalance,
    gasRemaining: propGasRemaining ?? INITIAL_BALANCE_MOCK.gasRemainingUsd,
    gasCapacity: propGasCapacity ?? INITIAL_BALANCE_MOCK.gasCapacityUsd,
  });

  const capitalBalanceUsd = propCapital ?? localBalances.capital;
  const profitBalanceUsd = propProfit ?? localBalances.profit;
  const lockedProfitUsd = propLockedProfit ?? localBalances.lockedProfit;
  const gasRemainingUsd = propGasRemaining ?? localBalances.gasRemaining;
  const gasCapacityUsd = propGasCapacity ?? localBalances.gasCapacity;

  const [actionMode, setActionMode] = useState<"DEPOSIT" | "WITHDRAW">("DEPOSIT");
  const [withdrawSource, setWithdrawSource] = useState<"CAPITAL" | "PROFIT">("PROFIT");
  const [asset, setAsset] = useState<AssetSymbol>("USDT");
  const [txState, setTxState] = useState<
    "idle" | "wallet" | "confirming" | "success" | "error"
  >("idle");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const amountInput = useSafeNumberInput("100");
  const activeAddr = tokenAddresses?.[asset];

  const { data: nativeBnb } = useBalance({
    address,
    chainId: 56,
    query: { enabled: Boolean(isConnected && address && asset === "BNB") },
  });

  const { data: rawErc20 } = useReadContract({
    address: activeAddr,
    abi: ERC20_BALANCE_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(isConnected && address && asset !== "BNB" && activeAddr) },
  });

  const walletBalance = useMemo(() => {
    if (isConnected && address) {
      if (asset === "BNB" && nativeBnb) {
        return Number(formatUnits(nativeBnb.value, nativeBnb.decimals));
      }
      if (asset !== "BNB" && typeof rawErc20 === "bigint") {
        return Number(formatUnits(rawErc20, 18));
      }
    }
    const mock: Record<AssetSymbol, number> = {
      USDT: 1420.5,
      EUSD: 580.0,
      BNB: 1.85,
      ECOIN: 9400,
    };
    return mock[asset];
  }, [isConnected, address, asset, nativeBnb, rawErc20]);

  const handleOpenGas = () => {
    if (onOpenGasStore) {
      onOpenGasStore();
    } else {
      router.push("/ecmBot/gasHub");
    }
  };

  const setWalletPercent = (pct: number) => {
    const base =
      actionMode === "DEPOSIT"
        ? walletBalance
        : withdrawSource === "PROFIT"
          ? profitBalanceUsd
          : capitalBalanceUsd;
    const calc = (base * pct) / 100;
    amountInput.setValue(calc > 0 ? Number(calc.toFixed(4)).toString() : "0");
  };

  const handleExecute = async () => {
    setStatusMsg(null);
    if (!amountInput.isValid) {
      setStatusMsg("Informe um valor válido.");
      return;
    }

    try {
      setTxState("wallet");
      const parsed = parseUnits(amountInput.normalizedValue, 18);
      setTxState("confirming");

      const numVal = amountInput.numericValue;

      if (actionMode === "DEPOSIT") {
        if (onDepositWallet) {
          await onDepositWallet(asset, amountInput.normalizedValue, parsed);
        } else {
          setLocalBalances((prev) => ({ ...prev, capital: prev.capital + numVal }));
        }
        setStatusMsg(
          `Depósito via carteira conectada confirmado (${amountInput.normalizedValue} ${asset}).`
        );
      } else {
        if (onWithdrawWallet) {
          await onWithdrawWallet(withdrawSource, asset, amountInput.normalizedValue, parsed);
        } else {
          setLocalBalances((prev) =>
            withdrawSource === "PROFIT"
              ? { ...prev, profit: Math.max(0, prev.profit - numVal) }
              : { ...prev, capital: Math.max(0, prev.capital - numVal) }
          );
        }
        setStatusMsg(
          `Saque de ${withdrawSource === "PROFIT" ? "Lucros" : "Capital"} enviado para a carteira conectada.`
        );
      }

      setTxState("success");
      setTimeout(() => setTxState("idle"), 1500);
    } catch {
      setTxState("error");
      setStatusMsg("A operação foi cancelada ou falhou na carteira.");
      setTimeout(() => setTxState("idle"), 1800);
    }
  };

  const handleMoveAllProfit = async () => {
    if (profitBalanceUsd <= 0) return;
    if (onMoveProfitToCapital) {
      await onMoveProfitToCapital(profitBalanceUsd);
    } else {
      setLocalBalances((prev) => ({
        ...prev,
        capital: prev.capital + prev.profit,
        profit: 0,
      }));
    }
    setStatusMsg("Todo o lucro disponível foi movido para Capital.");
  };

  // Quando o utilizador escolhe ver apenas um dos 3 módulos globais nesta tela
  if (globalPanel === "WALLET") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-white rounded-2xl border border-[#0B5ED7]/20 px-4 py-3">
          <button
            type="button"
            onClick={() => setGlobalPanel("NONE")}
            className="text-xs font-bold text-[#0B5ED7] cursor-pointer"
          >
            ← Voltar para Ativos ECM Bot
          </button>
          <Link href="/walletAssets" className="text-xs font-bold text-[#1E9B4B] flex items-center gap-1">
            Abrir /walletAssets <ExternalLink size={13} />
          </Link>
        </div>
        <EpayWalletDashboard />
      </div>
    );
  }

  if (globalPanel === "CALCULATOR") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-white rounded-2xl border border-[#0B5ED7]/20 px-4 py-3">
          <button
            type="button"
            onClick={() => setGlobalPanel("NONE")}
            className="text-xs font-bold text-[#0B5ED7] cursor-pointer"
          >
            ← Voltar para Ativos ECM Bot
          </button>
          <Link href="/calculator" className="text-xs font-bold text-[#1E9B4B] flex items-center gap-1">
            Abrir /calculator <ExternalLink size={13} />
          </Link>
        </div>
        <EpayCalculatorHub />
      </div>
    );
  }

  if (globalPanel === "HISTORY") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-white rounded-2xl border border-[#0B5ED7]/20 px-4 py-3">
          <button
            type="button"
            onClick={() => setGlobalPanel("NONE")}
            className="text-xs font-bold text-[#0B5ED7] cursor-pointer"
          >
            ← Voltar para Ativos ECM Bot
          </button>
          <Link href="/history" className="text-xs font-bold text-[#1E9B4B] flex items-center gap-1">
            Abrir /history <ExternalLink size={13} />
          </Link>
        </div>
        <EdenActivityHistoryPanel />
      </div>
    );
  }

  const gasPct = gasCapacityUsd > 0 ? Math.min(100, (gasRemainingUsd / gasCapacityUsd) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Atalhos Globais EdenKingDom (fora do escopo exclusivo ecmBot) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-[#0B5ED7]/20 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Wallet size={18} className="text-[#0B5ED7]" />
            <div>
              <div className="text-xs font-extrabold text-[#0b1f3b]">Ativos na Carteira</div>
              <div className="text-[11px] text-[#64748b]">/walletAssets</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setGlobalPanel("WALLET")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#0B5ED7]/10 text-[#0B5ED7] cursor-pointer"
            >
              Ver aqui
            </button>
            <Link
              href="/walletAssets"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#0B5ED7] text-white"
            >
              Abrir
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#1E9B4B]/25 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Calculator size={18} className="text-[#1E9B4B]" />
            <div>
              <div className="text-xs font-extrabold text-[#0b1f3b]">Calculadora</div>
              <div className="text-[11px] text-[#64748b]">/calculator</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setGlobalPanel("CALCULATOR")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#1E9B4B]/10 text-[#1E9B4B] cursor-pointer"
            >
              Ver aqui
            </button>
            <Link
              href="/calculator"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#1E9B4B] text-white"
            >
              Abrir
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D4AF37]/50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <History size={18} className="text-[#0b1f3b]" />
            <div>
              <div className="text-xs font-extrabold text-[#0b1f3b]">Histórico Global</div>
              <div className="text-[11px] text-[#64748b]">/history</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setGlobalPanel("HISTORY")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#D4AF37]/20 text-[#0b1f3b] cursor-pointer"
            >
              Ver aqui
            </button>
            <Link
              href="/history"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#0b1f3b] text-[#D4AF37]"
            >
              Abrir
            </Link>
          </div>
        </div>
      </div>

      {/* Resumo de Ativos & Gas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#0B5ED7]/20 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748b]">
            <span>Capital Operacional</span>
            <Layers size={16} className="text-[#0B5ED7]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0b1f3b]">
            ${capitalBalanceUsd.toFixed(2)}
          </div>
          <p className="text-[11px] text-[#64748b]">Alocável em Manual, Semi-Manual e Auto.</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#1E9B4B]/30 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748b]">
            <span>Lucros Realizados (Auto)</span>
            <Wallet size={16} className="text-[#1E9B4B]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1E9B4B]">
            +${profitBalanceUsd.toFixed(2)}
          </div>
          <p className="text-[11px] text-[#D4AF37] font-semibold">
            Travado no Gas Cap: ${lockedProfitUsd.toFixed(2)}
          </p>
        </div>

        <div className="bg-[#0b1f3b] text-white rounded-2xl border border-[#D4AF37]/40 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Fuel size={15} className="text-[#D4AF37]" />
              ecGas (Teto 130%)
            </span>
            <span className="font-bold text-[#7ef2a8]">${gasRemainingUsd.toFixed(2)}</span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              style={{ width: `${gasPct}%` }}
              className="h-full bg-gradient-to-r from-[#0B5ED7] to-[#1E9B4B]"
            />
          </div>
          <button
            type="button"
            onClick={handleOpenGas}
            className="w-full py-2 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#0b1f3b] hover:brightness-110 transition cursor-pointer"
          >
            Expandir ecGas na Loja
          </button>
        </div>
      </div>

      {/* Painel Depósito / Saque Exclusivo via Carteira Conectada */}
      <div className="bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 bg-[#f4f7fb] p-1 rounded-xl border border-[#0B5ED7]/15">
            <button
              type="button"
              onClick={() => setActionMode("DEPOSIT")}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                actionMode === "DEPOSIT" ? "bg-[#0B5ED7] text-white" : "text-[#0b1f3b]"
              }`}
            >
              <ArrowDownLeft size={14} />
              Depositar (Carteira)
            </button>
            <button
              type="button"
              onClick={() => setActionMode("WITHDRAW")}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                actionMode === "WITHDRAW" ? "bg-[#1E9B4B] text-white" : "text-[#0b1f3b]"
              }`}
            >
              <ArrowUpRight size={14} />
              Sacar (Carteira)
            </button>
          </div>

          <div className="text-xs text-[#64748b]">
            Destino/Origem:{" "}
            <strong className="text-[#0b1f3b]">
              {isConnected && address
                ? `${address.slice(0, 6)}...${address.slice(-4)}`
                : "Carteira Conectada (BSC)"}
            </strong>
          </div>
        </div>

        {/* Seleção de Ativo */}
        <div className="grid grid-cols-4 gap-2">
          {(["USDT", "EUSD", "BNB", "ECOIN"] as AssetSymbol[]).map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => setAsset(sym)}
              className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                asset === sym
                  ? "border-[#0B5ED7] bg-[#0B5ED7]/10 text-[#0B5ED7]"
                  : "border-slate-200 text-[#64748b]"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        {actionMode === "WITHDRAW" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setWithdrawSource("PROFIT")}
              className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                withdrawSource === "PROFIT"
                  ? "border-[#1E9B4B] bg-[#1E9B4B]/10 text-[#1E9B4B]"
                  : "border-slate-200 text-[#64748b]"
              }`}
            >
              Sacar Lucros (${profitBalanceUsd.toFixed(2)})
            </button>
            <button
              type="button"
              onClick={() => setWithdrawSource("CAPITAL")}
              className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                withdrawSource === "CAPITAL"
                  ? "border-[#0B5ED7] bg-[#0B5ED7]/10 text-[#0B5ED7]"
                  : "border-slate-200 text-[#64748b]"
              }`}
            >
              Sacar Capital (${capitalBalanceUsd.toFixed(2)})
            </button>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#64748b]">
            <span>Quantidade ({asset})</span>
            <span>
              Saldo carteira: <strong className="text-[#0b1f3b]">{walletBalance.toFixed(4)}</strong>
            </span>
          </div>
          <input
            type="text"
            inputMode="decimal"
            value={amountInput.value}
            onChange={(e) => amountInput.onChange(e.target.value)}
            className="w-full rounded-xl border border-[#0B5ED7]/25 bg-[#f4f7fb] px-4 py-3 text-base font-bold text-[#0b1f3b]"
          />
          <div className="grid grid-cols-4 gap-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setWalletPercent(pct)}
                className="py-1.5 rounded-lg text-xs font-semibold bg-[#0B5ED7]/10 text-[#0B5ED7] cursor-pointer"
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-xl px-4 py-2.5 text-xs font-semibold bg-[#f4f7fb] border border-[#0B5ED7]/20 text-[#0b1f3b]">
            {statusMsg}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!amountInput.isValid || txState === "wallet" || txState === "confirming"}
            onClick={handleExecute}
            className={`flex-1 py-3 rounded-xl text-sm font-extrabold text-white transition disabled:opacity-50 cursor-pointer ${
              actionMode === "DEPOSIT" ? "bg-[#0B5ED7]" : "bg-[#1E9B4B]"
            }`}
          >
            {txState === "wallet"
              ? "Assinando na carteira..."
              : txState === "confirming"
                ? "Processando na BSC..."
                : actionMode === "DEPOSIT"
                  ? `Depositar ${asset} via Carteira`
                  : `Sacar ${withdrawSource === "PROFIT" ? "Lucros" : "Capital"} para Carteira`}
          </button>

          {profitBalanceUsd > 0 && (
            <button
              type="button"
              onClick={handleMoveAllProfit}
              className="px-5 py-3 rounded-xl text-xs font-bold border border-[#D4AF37] text-[#0b1f3b] bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 cursor-pointer"
            >
              Mover Todo Lucro → Capital
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
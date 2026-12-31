"use client";

import React, { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Fuel, Layers, Wallet } from "lucide-react";
import { formatUnits, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { useSafeNumberInput } from "../hooks/useSafeNumberInput";

export type AssetSymbol = "USDT" | "EUSD" | "BNB" | "ECOIN";

interface AssetsViewProps {
  capitalBalanceUsd: number;
  profitBalanceUsd: number;
  lockedProfitUsd: number;
  gasRemainingUsd: number;
  gasCapacityUsd: number;
  tokenAddresses?: Partial<Record<AssetSymbol, `0x${string}`>>;
  onOpenGasStore: () => void;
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
  capitalBalanceUsd,
  profitBalanceUsd,
  lockedProfitUsd,
  gasRemainingUsd,
  gasCapacityUsd,
  tokenAddresses,
  onOpenGasStore,
  onDepositWallet,
  onWithdrawWallet,
  onMoveProfitToCapital,
}: AssetsViewProps) {
  const { address, isConnected } = useAccount();
  const [actionMode, setActionMode] = useState<"DEPOSIT" | "WITHDRAW">("DEPOSIT");
  const [withdrawSource, setWithdrawSource] = useState<"CAPITAL" | "PROFIT">("PROFIT");
  const [asset, setAsset] = useState<AssetSymbol>("USDT");
  const [txState, setTxState] = useState<"idle" | "wallet" | "confirming" | "success" | "error">("idle");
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

      if (actionMode === "DEPOSIT") {
        await onDepositWallet?.(asset, amountInput.normalizedValue, parsed);
        setStatusMsg(`Depósito via carteira conectada confirmado (${amountInput.normalizedValue} ${asset}).`);
      } else {
        await onWithdrawWallet?.(withdrawSource, asset, amountInput.normalizedValue, parsed);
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

  const gasPct = gasCapacityUsd > 0 ? Math.min(100, (gasRemainingUsd / gasCapacityUsd) * 100) : 0;

  return (
    <div className="space-y-5">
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
            onClick={onOpenGasStore}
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
                actionMode === "DEPOSIT"
                  ? "bg-[#0B5ED7] text-white"
                  : "text-[#0b1f3b]"
              }`}
            >
              <ArrowDownLeft size={14} />
              Depositar (Carteira)
            </button>
            <button
              type="button"
              onClick={() => setActionMode("WITHDRAW")}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                actionMode === "WITHDRAW"
                  ? "bg-[#1E9B4B] text-white"
                  : "text-[#0b1f3b]"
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

          {onMoveProfitToCapital && profitBalanceUsd > 0 && (
            <button
              type="button"
              onClick={() => onMoveProfitToCapital(profitBalanceUsd)}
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
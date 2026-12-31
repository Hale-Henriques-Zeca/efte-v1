"use client";

import React, { useMemo, useState } from "react";
import { Flame, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { formatUnits, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { useSafeNumberInput } from "../hooks/useSafeNumberInput";
import { INITIAL_BALANCE_MOCK } from "../lib/mockData";

export type GasPayToken = "USDT" | "EUSD" | "BNB" | "ECOIN";

interface GasHubViewProps {
  gasRemainingUsd?: number;
  gasCapacityUsd?: number;
  walletBalancesMock?: Record<GasPayToken, number>;
  tokenAddresses?: Partial<Record<GasPayToken, `0x${string}`>>;
  onBuyGasDirect?: (params: {
    token: GasPayToken;
    amount: string;
    parsedAmount: bigint;
    capacityAddedUsd: number;
  }) => Promise<void> | void;
}

const GAS_PACKAGES: {
  id: string;
  label: string;
  tier: string;
  amountUsd: number;
  tag: string;
}[] = [
  { id: "starter", label: "Starter Gas", tier: "ECM-1", amountUsd: 50, tag: "Flexível" },
  { id: "pro", label: "Pulse Gas", tier: "ECM-2", amountUsd: 150, tag: "Popular" },
  { id: "whale", label: "Turbo Grid", tier: "ECM-3", amountUsd: 500, tag: "Alto Teto" },
  { id: "institutional", label: "Vault Matrix", tier: "ECM-4", amountUsd: 1000, tag: "Máximo" },
];

const ERC20_BALANCE_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export default function GasHubView({
  gasRemainingUsd: propRemaining,
  gasCapacityUsd: propCapacity,
  walletBalancesMock = { USDT: 640, EUSD: 320, BNB: 1.45, ECOIN: 4200 },
  tokenAddresses,
  onBuyGasDirect,
}: GasHubViewProps) {
  const { address, isConnected } = useAccount();

  const [localGas, setLocalGas] = useState({
    remaining: propRemaining ?? INITIAL_BALANCE_MOCK.gasRemainingUsd,
    capacity: propCapacity ?? INITIAL_BALANCE_MOCK.gasCapacityUsd,
  });

  const gasRemainingUsd = propRemaining ?? localGas.remaining;
  const gasCapacityUsd = propCapacity ?? localGas.capacity;

  const [token, setToken] = useState<GasPayToken>("USDT");
  const [selectedPackageId, setSelectedPackageId] = useState<string>("pro");
  const [txStatus, setTxStatus] = useState<"idle" | "wallet" | "confirming" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);

  const amountInput = useSafeNumberInput("150");

  const activeTokenAddr = tokenAddresses?.[token];

  const { data: nativeBnbBal } = useBalance({
    address,
    chainId: 56,
    query: { enabled: Boolean(isConnected && address && token === "BNB") },
  });

  const { data: rawErc20Bal } = useReadContract({
    address: activeTokenAddr,
    abi: ERC20_BALANCE_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(isConnected && address && token !== "BNB" && activeTokenAddr) },
  });

  const walletBalance = useMemo(() => {
    if (isConnected && address) {
      if (token === "BNB" && nativeBnbBal) {
        return Number(formatUnits(nativeBnbBal.value, nativeBnbBal.decimals));
      }
      if (token !== "BNB" && typeof rawErc20Bal === "bigint") {
        return Number(formatUnits(rawErc20Bal, 18));
      }
    }
    return walletBalancesMock[token] ?? 0;
  }, [isConnected, address, token, nativeBnbBal, rawErc20Bal, walletBalancesMock]);

  const handleSelectPackage = (pkgId: string, amountUsd: number) => {
    setSelectedPackageId(pkgId);
    amountInput.setValue(amountUsd.toString());
  };

  const handlePct = (pct: number) => {
    setSelectedPackageId("custom");
    const next = (walletBalance * pct) / 100;
    amountInput.setValue(next > 0 ? Number(next.toFixed(4)).toString() : "0");
  };

  // Estimativa em USD para o cálculo de 130% / +30% (BNB mockado em $461.28, E-Coin em $0.30)
  const usdEquivalent = useMemo(() => {
    const v = amountInput.numericValue;
    if (token === "BNB") return v * 461.28;
    if (token === "ECOIN") return v * 0.3;
    return v;
  }, [amountInput.numericValue, token]);

  const totalReturn130 = usdEquivalent * 1.3;
  const expectedProfit30 = usdEquivalent * 0.3;

  const handleBuyDirect = async () => {
    setFeedback(null);
    if (!amountInput.isValid) {
      setFeedback("Insira um valor válido maior que zero.");
      return;
    }

    try {
      setTxStatus("wallet");
      const parsedAmount = parseUnits(amountInput.normalizedValue, 18);
      setTxStatus("confirming");

      if (onBuyGasDirect) {
        await onBuyGasDirect({
          token,
          amount: amountInput.normalizedValue,
          parsedAmount,
          capacityAddedUsd: totalReturn130,
        });
      } else {
        setLocalGas((prev) => ({
          remaining: prev.remaining + totalReturn130,
          capacity: prev.capacity + totalReturn130,
        }));
      }

      setTxStatus("success");
      setFeedback(
        `Compra direta via carteira concluída (${amountInput.normalizedValue} ${token}) · Capacidade +$${totalReturn130.toFixed(2)} (130%).`
      );
      setTimeout(() => setTxStatus("idle"), 1600);
    } catch {
      setTxStatus("error");
      setFeedback("Falha ao confirmar a compra na carteira.");
      setTimeout(() => setTxStatus("idle"), 1800);
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner de Status EFTE */}
      <div className="rounded-2xl bg-[#0b1f3b] text-white p-5 border border-[#D4AF37]/40 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
            <Flame size={15} />
            <span>Loja ecGas · Desconto Direto da Carteira</span>
          </div>
          <h1 className="text-xl font-bold">Capacidade & Teto Operacional (130%)</h1>
          <p className="text-xs text-slate-300">
            Sem saldo interno exigido: o pagamento sai direto da tua carteira conectada na BNB Smart Chain.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="bg-white/10 rounded-xl px-4 py-2.5 border border-white/10">
            <span className="text-[11px] text-slate-300 block">ecGas Restante</span>
            <strong className="text-base text-[#7ef2a8]">${gasRemainingUsd.toFixed(2)}</strong>
          </div>
          <div className="bg-white/10 rounded-xl px-4 py-2.5 border border-[#D4AF37]/40">
            <span className="text-[11px] text-slate-300 block">Capacidade Total</span>
            <strong className="text-base text-[#D4AF37]">${gasCapacityUsd.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* Pacotes Flexíveis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {GAS_PACKAGES.map((pkg) => {
          const active = selectedPackageId === pkg.id;
          const cap130 = pkg.amountUsd * 1.3;
          const profit30 = pkg.amountUsd * 0.3;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => handleSelectPackage(pkg.id, pkg.amountUsd)}
              className={`text-left rounded-2xl p-4 border transition bg-white cursor-pointer ${
                active
                  ? "border-[#0B5ED7] ring-2 ring-[#0B5ED7]/20"
                  : "border-[#0B5ED7]/15 hover:border-[#0B5ED7]/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0B5ED7]/10 text-[#0B5ED7]">
                  {pkg.tier} · {pkg.tag}
                </span>
                <Sparkles size={14} className="text-[#D4AF37]" />
              </div>
              <div className="mt-3 font-bold text-sm text-[#0b1f3b]">{pkg.label}</div>
              <div className="text-xl font-extrabold text-[#0b1f3b] mt-0.5">${pkg.amountUsd}</div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Capacidade (130%)</span>
                  <strong className="text-[#0B5ED7]">${cap130.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Lucro base (+30%)</span>
                  <strong className="text-[#1E9B4B]">+${profit30.toFixed(2)}</strong>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Checkout Direto na Carteira */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-base text-[#0b1f3b] flex items-center gap-2">
              <Wallet size={18} className="text-[#0B5ED7]" />
              Compra Flexível de ecGas
            </h2>
            <span className="text-xs font-semibold text-[#64748b]">
              Saldo {token} na carteira:{" "}
              <strong className="text-[#0b1f3b]">
                {walletBalance.toLocaleString("pt-BR", { maximumFractionDigits: 4 })} {token}
              </strong>
            </span>
          </div>

          {/* Seletor de Moeda */}
          <div className="grid grid-cols-4 gap-2">
            {(["USDT", "EUSD", "BNB", "ECOIN"] as GasPayToken[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setToken(t)}
                className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  token === t
                    ? "bg-[#0B5ED7] text-white border-[#0B5ED7]"
                    : "bg-slate-50 text-[#0b1f3b] border-[#0B5ED7]/15 hover:border-[#0B5ED7]/40"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Input + Percentagens */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#64748b] block">
              Valor flexível a descontar da carteira ({token})
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={amountInput.value}
                onChange={(e) => {
                  setSelectedPackageId("custom");
                  amountInput.onChange(e.target.value);
                }}
                placeholder="0.00"
                className="w-full rounded-xl border border-[#0B5ED7]/25 bg-[#f4f7fb] px-4 py-3 text-base font-bold text-[#0b1f3b] focus:outline-none focus:border-[#0B5ED7]"
              />
              <span className="absolute right-4 top-3.5 text-xs font-bold text-[#0B5ED7]">
                {token}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePct(pct)}
                  className="py-1.5 rounded-lg text-xs font-semibold bg-[#0B5ED7]/10 text-[#0B5ED7] hover:bg-[#0B5ED7]/20 transition cursor-pointer"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold border ${
                txStatus === "error"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-[#1E9B4B]/10 text-[#1E9B4B] border-[#1E9B4B]/30"
              }`}
            >
              {feedback}
            </div>
          )}

          <button
            type="button"
            disabled={!amountInput.isValid || txStatus === "wallet" || txStatus === "confirming"}
            onClick={handleBuyDirect}
            className="w-full py-3.5 rounded-xl text-sm font-extrabold bg-gradient-to-r from-[#0B5ED7] to-[#1E9B4B] text-white hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
          >
            {txStatus === "wallet"
              ? "Aguardando assinatura na carteira..."
              : txStatus === "confirming"
                ? "Confirmando na BNB Smart Chain..."
                : `Comprar ecGas Direto com ${token}`}
          </button>
        </div>

        {/* Simulador de Retorno 130% (+30%) */}
        <div className="bg-white rounded-2xl border border-[#D4AF37]/50 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0b1f3b]">
              <ShieldCheck size={16} className="text-[#1E9B4B]" />
              <span>Projeção Real EFTE (130%)</span>
            </div>

            <div className="rounded-xl bg-[#f4f7fb] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Base Estimada (USD)</span>
                <strong className="text-[#0b1f3b]">${usdEquivalent.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Capacidade Total (130%)</span>
                <strong className="text-[#0B5ED7]">${totalReturn130.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Potencial de Lucro (+30%)</span>
                <strong className="text-[#1E9B4B]">+${expectedProfit30.toFixed(2)}</strong>
              </div>
            </div>

            <p className="text-[11px] text-[#64748b] leading-relaxed">
              Roteamento híbrido do GasHub: 20% para referências diretas (L1/L2/L3) e 80% convertidos
              no pool para o split do ecossistema.
            </p>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3 text-[11px] font-semibold text-[#0b1f3b]">
            Sem endereço manual de depósito: usa sempre a carteira conectada.
          </div>
        </div>
      </div>
    </div>
  );
}
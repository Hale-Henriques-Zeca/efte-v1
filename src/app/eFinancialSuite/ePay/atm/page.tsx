"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  ArrowDownUp,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  PauseCircle,
  ShieldCheck,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export default function EpayCryptoAtmPage() {
  const { isConnected } = useAccount();
  const { tokenStatuses } = useEpayAgentSystem();

  const [mode, setMode] = useState<"BUY" | "SELL">("BUY");
  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [selectedAsset, setSelectedAsset] = useState<EpayAssetSymbol>("EUSD");
  const [inputAmount, setInputAmount] = useState("1000");

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const assetPriceUsd = useMemo(() => {
    if (selectedAsset === "EUSD") return eusdPriceUsd;
    if (selectedAsset === "USDT") return usdtPriceUsd;
    if (selectedAsset === "ECOIN") return ecoinPriceUsd;
    return bnbPriceUsd;
  }, [selectedAsset, eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd]);

  const numericInput = Number(inputAmount) || 0;

  // Cálculo em tempo real (taxa de protocolo ePay 10% -> 90% líquido)
  const conversion = useMemo(() => {
    if (mode === "BUY") {
      const usdGross = fiatPerUsd > 0 ? numericInput / fiatPerUsd : 0;
      const cryptoGross = assetPriceUsd > 0 ? usdGross / assetPriceUsd : 0;
      const cryptoNet = cryptoGross * 0.9;
      return {
        usdEquivalent: usdGross,
        netOutput: cryptoNet,
        outputUnit: selectedAsset,
      };
    } else {
      const usdGross = numericInput * assetPriceUsd;
      const fiatGross = usdGross * fiatPerUsd;
      const fiatNet = fiatGross * 0.9;
      return {
        usdEquivalent: usdGross,
        netOutput: fiatNet,
        outputUnit: fiatCurrency,
      };
    }
  }, [
    mode,
    numericInput,
    fiatPerUsd,
    assetPriceUsd,
    selectedAsset,
    fiatCurrency,
  ]);

  const assets: { id: EpayAssetSymbol; label: string; icon: string }[] = [
    { id: "EUSD", label: "eDollar", icon: "/crypto/edollar.png" },
    { id: "USDT", label: "USDT", icon: "/crypto/usdt2.png" },
    { id: "ECOIN", label: "eCoin", icon: "/crypto/ecoin1.png" },
    { id: "BNB", label: "BNB", icon: "/crypto/bnb.png" },
  ];

  const isAssetEnabled = tokenStatuses[selectedAsset];

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-red-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ePay Suite</span>
        </Link>
        <ConnectButton showBalance={false} />
      </div>

      {/* Header com Branding ePay */}
      <div className="w-full max-w-3xl mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex items-center gap-1">
            <span className="w-2 h-5 rounded-sm bg-red-500" />
            <span className="w-2 h-5 rounded-sm bg-amber-500" />
            <span className="w-2 h-5 rounded-sm bg-emerald-500" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-red-400">
            ePay Terminal • Conversão Física ↔ Digital
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          Crypto <span className="text-red-400">ATM</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Terminal de cotação instantânea e autoatendimento de compra e venda de
          ativos digitais na rede ePay.
        </p>
      </div>

      {/* Terminal Card */}
      <div className="w-full max-w-3xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Seletor Compra / Venda */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#040b14] border border-slate-800">
          <button
            type="button"
            onClick={() => setMode("BUY")}
            className={`h-11 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              mode === "BUY"
                ? "bg-emerald-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Comprar Cripto (Cash-In)
          </button>
          <button
            type="button"
            onClick={() => setMode("SELL")}
            className={`h-11 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              mode === "SELL"
                ? "bg-red-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Levantar Dinheiro (Cash-Out)
          </button>
        </div>

        {/* Moeda Fiat + Ativo Digital */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
              Moeda Local ({fiatCurrency})
            </label>
            <CurrencyDropdown
              value={fiatCurrency}
              onChange={setFiatCurrency}
            />
            <div className="text-[11px] text-slate-400 mt-1.5">
              {loadingRates
                ? "Sincronizando câmbio..."
                : `1 USD = ${fiatPerUsd.toFixed(2)} ${fiatCurrency}`}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
              Ativo Digital BSC
            </label>
            <div className="grid grid-cols-2 gap-2">
              {assets.map((asset) => {
                const active = selectedAsset === asset.id;
                const enabled = tokenStatuses[asset.id];
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAsset(asset.id)}
                    className={`h-11 px-3 rounded-xl border flex items-center justify-between text-xs font-black transition-all cursor-pointer ${
                      active
                        ? "bg-amber-500/15 border-amber-400 text-amber-300"
                        : "bg-[#0b1726] border-slate-800 text-slate-300"
                    }`}
                  >
                    <span>{asset.label}</span>
                    {enabled ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <PauseCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Valor de Entrada */}
        <div>
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
            {mode === "BUY"
              ? `Valor a Inserir (${fiatCurrency})`
              : `Quantidade a Converter (${selectedAsset})`}
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              min="0"
              value={inputAmount}
              onChange={(e) => setInputAmount(e.target.value)}
              className="w-full h-12 px-4 pr-20 rounded-xl bg-[#0b1726] border border-slate-800 text-base font-black text-white focus:outline-none focus:border-amber-400"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-amber-400">
              {mode === "BUY" ? fiatCurrency : selectedAsset}
            </span>
          </div>
        </div>

        {/* Resultado Líquido */}
        <div className="p-5 rounded-2xl bg-[#040b14] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ArrowDownUp className="w-3.5 h-3.5 text-amber-400" />
              Valor Líquido a Receber (90%):
            </span>
            <span>USD ${conversion.usdEquivalent.toFixed(2)}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {conversion.netOutput.toFixed(
              conversion.outputUnit === "ECOIN" ? 2 : 4
            )}{" "}
            {conversion.outputUnit}
          </div>
        </div>

        {/* CTA Direcionado ao Fluxo On-Chain */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={
              mode === "BUY"
                ? "/eFinancialSuite/ePay/agent/deposit"
                : "/eFinancialSuite/ePay/agent/withdraw"
            }
            className={`flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              !isAssetEnabled
                ? "bg-slate-800 text-slate-500 pointer-events-none"
                : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>
              {!isAssetEnabled
                ? `${selectedAsset} Pausada On-Chain`
                : isConnected
                ? "Executar Operação via Rede ePay"
                : "Prosseguir para Terminal ePay"}
            </span>
          </Link>
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Liquidação auditada por EPayAgentSystem
          </span>
          <span>Taxa fixa: 10%</span>
        </div>
      </div>
    </main>
  );
}
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  Coins,
  Droplets,
  Flame,
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export type EcoinMarketPairId = "USDT_ECOIN" | "EUSD_ECOIN" | "BNB_ECOIN";

interface MarketPairCard {
  id: EcoinMarketPairId;
  label: string;
  quote: "USDT" | "E-USD" | "BNB";
  engine: string;
  priceUsd: string;
  change24h: string;
  liquidity: string;
  botHref: string;
}

const ECOIN_PAIRS: MarketPairCard[] = [
  {
    id: "USDT_ECOIN",
    label: "USDT / E-Coin",
    quote: "USDT",
    engine: "Infinity CL · BSC",
    priceUsd: "$0.3015",
    change24h: "+4.82%",
    liquidity: "$640,000",
    botHref: "/ecmBot?pair=USDT/E-Coin",
  },
  {
    id: "EUSD_ECOIN",
    label: "E-USD / E-Coin",
    quote: "E-USD",
    engine: "PancakeSwap V2 · BSC",
    priceUsd: "$0.3008",
    change24h: "+3.15%",
    liquidity: "$310,000",
    botHref: "/ecmBot?pair=E-USD/E-Coin",
  },
  {
    id: "BNB_ECOIN",
    label: "BNB / E-Coin",
    quote: "BNB",
    engine: "PancakeSwap V2 · BSC",
    priceUsd: "$0.3022",
    change24h: "+6.41%",
    liquidity: "$415,000",
    botHref: "/ecmBot?pair=BNB/E-Coin",
  },
];

interface EcoinMarketHubProps {
  botHref?: string;
  onSelectPair?: (pairId: EcoinMarketPairId) => void;
}

export default function EcoinMarketHub({
  botHref = "/ecmBot",
  onSelectPair,
}: EcoinMarketHubProps) {
  const [selectedPair, setSelectedPair] = useState<EcoinMarketPairId>("USDT_ECOIN");

  const activePair =
    ECOIN_PAIRS.find((item) => item.id === selectedPair) ?? ECOIN_PAIRS[0];

  const handleSelect = (pairId: EcoinMarketPairId) => {
    setSelectedPair(pairId);
    onSelectPair?.(pairId);
  };

  return (
    <section className="w-full bg-[#020617] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Hero focado exclusivamente em eCoin Market */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#07111e] border border-[#D4AF37]/35 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EdenKingDom Protocol · BNB Smart Chain (56)</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            <span className="text-[#1E9B4B]">eCoin</span>{" "}
            <span className="text-white">&amp;</span>{" "}
            <span className="text-[#D4AF37]">Market</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm text-slate-400">
            Hub dedicado exclusivamente à liquidez, cotação e execução do{" "}
            <strong className="text-white">eCoin (ECOIN)</strong> nos pares
            oficiais da rede, com acesso direto ao motor{" "}
            <strong className="text-[#7ef2a8]">ecmBot</strong>.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={botHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-[#0B5ED7] to-[#1E9B4B] text-white hover:brightness-110 transition shadow-lg shadow-[#0B5ED7]/25"
            >
              <Bot className="w-4 h-4 text-[#D4AF37]" />
              <span>Abrir ecmBot</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/ecmBot/markets"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#07111e] border border-slate-700 hover:border-[#D4AF37]/60 text-slate-200 transition"
            >
              <LineChart className="w-4 h-4 text-[#D4AF37]" />
              <span>Ver Livro de Pares</span>
            </Link>
          </div>
        </div>

        {/* Painel de telemetria eCoin Market */}
        <div className="rounded-3xl bg-[#07111e] border border-slate-800/90 p-5 sm:p-7 space-y-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-[#1E9B4B]" />
              <h2 className="text-lg font-extrabold text-white">
                eCoin Market Overview
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              Par ativo: <strong className="text-[#D4AF37]">{activePair.label}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#040b14] border border-slate-800/90 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#0B5ED7]/15 border border-[#0B5ED7]/40 flex items-center justify-center text-[#5ca1ff]">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Cotação Referência</div>
                <div className="text-lg font-black text-white">{activePair.priceUsd}</div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#040b14] border border-slate-800/90 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#1E9B4B]/15 border border-[#1E9B4B]/40 flex items-center justify-center text-[#7ef2a8]">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Liquidez do Pool</div>
                <div className="text-lg font-black text-white">{activePair.liquidity}</div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#040b14] border border-[#D4AF37]/30 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Variação 24h</div>
                <div className="text-lg font-black text-[#7ef2a8]">{activePair.change24h}</div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 text-center">
            O <strong className="text-slate-200">eCoin Market</strong> concentra
            exclusivamente a profundidade de liquidez e execução do{" "}
            <strong className="text-slate-200">eCoin</strong> — sem módulos
            externos de trading genérico.
          </p>
        </div>

        {/* Seleção dos pares eCoin + CTA direto para ecmBot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ECOIN_PAIRS.map((pair) => {
            const active = pair.id === selectedPair;
            return (
              <div
                key={pair.id}
                onClick={() => handleSelect(pair.id)}
                className={`rounded-2xl p-5 border transition cursor-pointer flex flex-col justify-between gap-4 ${
                  active
                    ? "bg-[#09182c] border-[#0B5ED7] ring-2 ring-[#0B5ED7]/25"
                    : "bg-[#07111e] border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold text-white">
                      {pair.label}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#1E9B4B]/15 text-[#7ef2a8] border border-[#1E9B4B]/30">
                      {pair.change24h}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">{pair.engine}</p>

                  <ul className="space-y-1 text-xs text-slate-300 pt-1">
                    <li>• Cotação atual: {pair.priceUsd}</li>
                    <li>• Liquidez: {pair.liquidity}</li>
                    <li>• Moeda base de aporte: {pair.quote}</li>
                    <li>• Compatível com Manual, Semi-Manual e Auto</li>
                  </ul>
                </div>

                <Link
                  href={botHref}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(pair.id);
                  }}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                    pair.quote === "USDT"
                      ? "bg-[#0B5ED7] hover:bg-[#094db3] text-white"
                      : pair.quote === "E-USD"
                        ? "bg-[#1E9B4B] hover:bg-[#177e3d] text-white"
                        : "bg-[#D4AF37] hover:brightness-110 text-[#0b1f3b]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Operar {pair.quote} no ecmBot</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
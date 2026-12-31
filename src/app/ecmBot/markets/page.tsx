"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK_PAIRS } from "../lib/mockData";
import { MarketPairMock } from "../types/ecmBot";

interface MarketsViewProps {
  pairs?: MarketPairMock[];
  selectedPair?: MarketPairMock;
  onSelectPair?: (pair: MarketPairMock) => void;
  onGoToSetup?: (pair: MarketPairMock) => void;
}

export default function MarketsView({
  pairs = MOCK_PAIRS,
  selectedPair: propSelectedPair,
  onSelectPair,
  onGoToSetup,
}: MarketsViewProps) {
  const router = useRouter();
  const safePairs = pairs.length > 0 ? pairs : MOCK_PAIRS;

  const [internalSelected, setInternalSelected] = useState<MarketPairMock>(
    propSelectedPair ?? safePairs[0]
  );

  const selectedPair = propSelectedPair ?? internalSelected;
  const series = Array.isArray(selectedPair?.series) && selectedPair.series.length > 0
    ? selectedPair.series
    : [0.3];

  const [tradeSide, setTradeSide] = useState<"BUY" | "SELL">("BUY");
  const [tradeAmount, setTradeAmount] = useState("100");

  const maxVal = Math.max(...series);
  const minVal = Math.min(...series);
  const range = Math.max(maxVal - minVal, 0.0001);

  const handleSelect = (pair: MarketPairMock) => {
    setInternalSelected(pair);
    onSelectPair?.(pair);
  };

  const handleGoToSetup = () => {
    if (onGoToSetup) {
      onGoToSetup(selectedPair);
    } else {
      router.push("/ecmBot/bot");
    }
  };

  const price = selectedPair.priceUsd > 0 ? selectedPair.priceUsd : 0.3;

  return (
    <div className="space-y-5">
      {/* Lista dos 3 Pares */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {safePairs.map((p) => {
          const active = p.id === selectedPair.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelect(p)}
              className={`text-left rounded-2xl p-4 border transition bg-white cursor-pointer ${
                active
                  ? "border-[#0B5ED7] ring-2 ring-[#0B5ED7]/20"
                  : "border-[#0B5ED7]/15 hover:border-[#0B5ED7]/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#0b1f3b]">{p.pair}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B5ED7]/10 text-[#0B5ED7] font-medium">
                  {p.poolType}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-lg font-bold">${p.priceUsd.toFixed(4)}</span>
                <span className="text-xs font-semibold text-[#1E9B4B]">
                  +{p.change24h.toFixed(2)}%
                </span>
              </div>
              <p className="text-[11px] text-[#64748b] mt-1">
                Investe em: <strong>{p.quoteAsset}</strong>
              </p>
            </button>
          );
        })}
      </div>

      {/* Gráfico + Trade Direto */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-[#0b1f3b]">
                {selectedPair.pair} · Gráfico Mock
              </h2>
              <p className="text-xs text-[#64748b]">
                Liquidez: ${selectedPair.liquidityUsd.toLocaleString()} · Vol 24h: $
                {selectedPair.volume24hUsd.toLocaleString()}
              </p>
            </div>
            <span className="text-sm font-bold text-[#1E9B4B]">
              1 E-Coin = ${price.toFixed(4)}
            </span>
          </div>

          {/* Mini SVG Chart */}
          <div className="h-44 rounded-xl bg-[#0b1f3b] p-4 flex items-end gap-2">
            {series.map((val, idx) => {
              const heightPct = Math.max(18, Math.round(((val - minVal) / range) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full rounded-t-md bg-gradient-to-t from-[#0B5ED7] via-[#1E9B4B] to-[#D4AF37]"
                  />
                  <span className="text-[10px] text-slate-300">T{idx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTradeSide("BUY")}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  tradeSide === "BUY" ? "bg-[#1E9B4B] text-white" : "text-[#64748b]"
                }`}
              >
                Comprar E-Coin
              </button>
              <button
                type="button"
                onClick={() => setTradeSide("SELL")}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  tradeSide === "SELL" ? "bg-[#0B5ED7] text-white" : "text-[#64748b]"
                }`}
              >
                Vender E-Coin
              </button>
            </div>

            <label className="block text-xs font-medium text-[#64748b]">
              Valor em {selectedPair.quoteAsset}
              <input
                type="number"
                value={tradeAmount}
                onChange={(e) => setTradeAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
              />
            </label>

            <div className="text-xs text-[#64748b] flex justify-between">
              <span>Estimativa (mock):</span>
              <span className="font-semibold text-[#0b1f3b]">
                {tradeSide === "BUY"
                  ? `${((Number(tradeAmount) || 0) / price).toFixed(2)} E-Coin`
                  : `${((Number(tradeAmount) || 0) * price).toFixed(2)} ${selectedPair.quoteAsset}`}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleGoToSetup}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#0B5ED7] hover:bg-[#094db3] text-white transition cursor-pointer"
            >
              Configurar ECM Bot ({selectedPair.quoteAsset})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
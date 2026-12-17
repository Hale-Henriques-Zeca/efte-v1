"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { ArrowLeftRight, Delete } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

export type SmartFinanceMode = "converter" | "calculator" | "market";

interface Props {
  activeMode: SmartFinanceMode;
}

const CRYPTO_CODES = new Set(["BTC", "ETH", "BNB", "USDT", "E-COIN", "EUSD"]);

const ASSET_ICONS: Record<string, string> = {
  "E-COIN": "/crypto/ecoin1.png",
  "eDollar (EUSD)": "/crypto/edollar.png",
  USDT: "/crypto/usdt2.png",
  BNB: "/crypto/bnb.png",
  BTC: "/crypto/btc1.png",
  ETH: "/crypto/eth.png",
};

const ECOIN_REF_KEY = "ekd_market_ecoin_ref_24h";
const EUSD_REF_KEY = "ekd_market_eusd_ref_24h";

interface MarketItem {
  symbol: string;
  price: number;
  change: number;
  icon: string;
}

function safeEvaluate(expr: string): string {
  const cleaned = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
  if (!cleaned || !/^[0-9+\-*/.%()]+$/.test(cleaned)) {
    return "Error";
  }
  try {
    const withPercent = cleaned.replace(/(\d+(\.\d+)?)%/g, "($1/100)");
    const value = Function(`"use strict"; return (${withPercent})`)();
    if (typeof value !== "number" || !Number.isFinite(value)) return "Error";
    return Number(value.toPrecision(10)).toString();
  } catch {
    return "Error";
  }
}

function getStoredRefChange(key: string, currentPrice: number): number {
  if (typeof window === "undefined" || !currentPrice || currentPrice <= 0) {
    return 0;
  }
  try {
    const now = Date.now();
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as { price: number; ts: number };
      const ageMs = now - (parsed.ts || 0);
      // Mantém referência por 24h; depois renova
      if (parsed.price > 0 && ageMs < 24 * 60 * 60 * 1000) {
        return ((currentPrice - parsed.price) / parsed.price) * 100;
      }
    }
    localStorage.setItem(key, JSON.stringify({ price: currentPrice, ts: now }));
  } catch {
    // ignora erros de storage
  }
  return 0;
}

export default function EKDSmartFinanceTool({ activeMode }: Props) {
  // ====== CONVERTER STATE ======
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("MZN");
  const [amount, setAmount] = useState<string>("");

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd: fromFiatPerUsd,
    loadingRates: loadingFrom,
  } = useEpayLiveRates(fromCurrency);

  const { fiatPerUsd: toFiatPerUsd, loadingRates: loadingTo } =
    useEpayLiveRates(toCurrency);

  const [extraCryptoUsd, setExtraCryptoUsd] = useState<Record<string, number>>({
    BTC: 0,
    ETH: 0,
  });
  const [marketData, setMarketData] = useState<MarketItem[]>([]);
  const [rateHistory, setRateHistory] = useState<
    { label: string; value: number }[]
  >([]);

  // Busca BTC / ETH / BNB (Binance) + variação real 24h de USDT (CoinGecko) + E-COIN / EUSD ao vivo
  useEffect(() => {
    let active = true;

    async function fetchMarket() {
      try {
        const [btcRes, ethRes, bnbRes, cgRes] = await Promise.all([
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=BNBUSDT"),
          fetch(
            "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd&include_24hr_change=true"
          ).catch(() => null),
        ]);

        if (!active) return;

        const btcJson = btcRes.ok ? await btcRes.json() : null;
        const ethJson = ethRes.ok ? await ethRes.json() : null;
        const bnbJson = bnbRes.ok ? await bnbRes.json() : null;
        const cgJson = cgRes && cgRes.ok ? await cgRes.json() : null;

        const btcPrice = Number(btcJson?.lastPrice || 0);
        const ethPrice = Number(ethJson?.lastPrice || 0);
        const bnbPrice = Number(bnbJson?.lastPrice || bnbPriceUsd);

        const usdtLivePrice = Number(cgJson?.tether?.usd || usdtPriceUsd);
        const usdtChange24h = Number(
          Number(cgJson?.tether?.usd_24h_change ?? 0).toFixed(2)
        );

        const ecoinChange24h = Number(
          getStoredRefChange(ECOIN_REF_KEY, ecoinPriceUsd).toFixed(3)
        );
        const eusdChange24h = Number(
          getStoredRefChange(EUSD_REF_KEY, eusdPriceUsd).toFixed(3)
        );

        setExtraCryptoUsd({ BTC: btcPrice, ETH: ethPrice });

        setMarketData([
          {
            symbol: "E-COIN",
            price: ecoinPriceUsd,
            change: ecoinChange24h,
            icon: ASSET_ICONS["E-COIN"],
          },
          {
            symbol: "eDollar (EUSD)",
            price: eusdPriceUsd,
            change: eusdChange24h,
            icon: ASSET_ICONS["eDollar (EUSD)"],
          },
          {
            symbol: "USDT",
            price: usdtLivePrice,
            change: usdtChange24h,
            icon: ASSET_ICONS.USDT,
          },
          {
            symbol: "BNB",
            price: bnbPrice,
            change: Number(Number(bnbJson?.priceChangePercent || 0).toFixed(2)),
            icon: ASSET_ICONS.BNB,
          },
          {
            symbol: "BTC",
            price: btcPrice,
            change: Number(Number(btcJson?.priceChangePercent || 0).toFixed(2)),
            icon: ASSET_ICONS.BTC,
          },
          {
            symbol: "ETH",
            price: ethPrice,
            change: Number(Number(ethJson?.priceChangePercent || 0).toFixed(2)),
            icon: ASSET_ICONS.ETH,
          },
        ]);
      } catch {
        // Fallback silencioso
      }
    }

    void fetchMarket();
    const interval = setInterval(() => void fetchMarket(), 15_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [ecoinPriceUsd, eusdPriceUsd, usdtPriceUsd, bnbPriceUsd]);

  const getUsdValue = (code: string, fiatRate: number) => {
    if (code === "USD") return 1;
    if (code === "USDT") return usdtPriceUsd;
    if (code === "EUSD") return eusdPriceUsd;
    if (code === "E-COIN") return ecoinPriceUsd;
    if (code === "BNB") return bnbPriceUsd;
    if (code === "BTC") return extraCryptoUsd.BTC || 0;
    if (code === "ETH") return extraCryptoUsd.ETH || 0;
    return fiatRate > 0 ? 1 / fiatRate : 1;
  };

  const rate = useMemo(() => {
    const fromUsd = getUsdValue(fromCurrency, fromFiatPerUsd);
    const toUsd = getUsdValue(toCurrency, toFiatPerUsd);
    if (!fromUsd || !toUsd) return null;
    return fromUsd / toUsd;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fromCurrency,
    toCurrency,
    fromFiatPerUsd,
    toFiatPerUsd,
    ecoinPriceUsd,
    eusdPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    extraCryptoUsd,
  ]);

  // Reinicia histórico ao trocar de par
  useEffect(() => {
    setRateHistory([]);
  }, [fromCurrency, toCurrency]);

  // Guarda pontos reais da taxa durante a sessão (sem valores simulados)
  useEffect(() => {
    if (rate === null || !Number.isFinite(rate)) return;
    const label = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setRateHistory((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].value === rate) return prev;
      const next = [...prev, { label, value: rate }];
      return next.slice(-12);
    });
  }, [rate]);

  const converted = useMemo(() => {
    const n = parseFloat(amount);
    if (!Number.isFinite(n) || rate === null) return null;
    return n * rate;
  }, [amount, rate]);

  const chartData = {
    labels: rateHistory.length > 0 ? rateHistory.map((p) => p.label) : ["Agora"],
    datasets: [
      {
        fill: true,
        label: `${fromCurrency} → ${toCurrency}`,
        data:
          rateHistory.length > 0
            ? rateHistory.map((p) => p.value)
            : [rate ?? 0],
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245, 158, 11, 0.12)",
        tension: 0.35,
      },
    ],
  };

  // ====== CALCULATOR STATE ======
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");

  const handleKey = (key: string) => {
    if (key === "C") {
      setExpression("");
      setResult("");
      return;
    }
    if (key === "DEL") {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (key === "=") {
      setResult(safeEvaluate(expression));
      return;
    }
    if (result === "Error") {
      setResult("");
      setExpression(key);
      return;
    }
    setExpression((prev) => prev + key);
  };

  const calculatorKeys = [
    "C", "DEL", "%", "÷",
    "7", "8", "9", "-",
    "4", "5", "6", "+",
    "1", "2", "3", "×",
    "0", ".", "=",
  ];

  const isLoadingRate = loadingFrom || loadingTo;

  return (
    <motion.div
      key={activeMode}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 shadow-2xl"
    >
      {/* MODO CONVERTER */}
      {activeMode === "converter" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                ePay Live FX • On-Chain
              </span>
              <h3 className="text-lg font-black text-white">
                Conversor de Moedas
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#040b14] border border-slate-800 text-slate-400">
              {new Date().toLocaleDateString()}
            </span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[140px]">
              <CurrencyDropdown
                value={fromCurrency}
                onChange={setFromCurrency}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setFromCurrency(toCurrency);
                setToCurrency(fromCurrency);
              }}
              className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 transition cursor-pointer"
              title="Inverter moedas"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex-1 min-w-[140px]">
              <CurrencyDropdown value={toCurrency} onChange={setToCurrency} />
            </div>
          </div>

          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Informe o montante..."
            className="w-full bg-[#040b14] border border-slate-800 p-3.5 rounded-xl text-xl font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-500/50"
          />

          <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80 flex items-baseline justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase text-slate-400">
              Resultado estimado
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
              {isLoadingRate
                ? "..."
                : converted !== null
                ? converted.toLocaleString("en-US", {
                    maximumFractionDigits:
                      CRYPTO_CODES.has(toCurrency) ||
                      (converted > 0 && converted < 0.01)
                        ? 6
                        : 2,
                  })
                : "—"}{" "}
              <span className="text-sm text-amber-300">{toCurrency}</span>
            </div>
          </div>

          <div className="h-44 pt-2">
            <Line
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148,163,184,0.08)" },
                  },
                  y: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148,163,184,0.08)" },
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* MODO CALCULATOR */}
      {activeMode === "calculator" && (
        <div className="max-w-sm mx-auto space-y-4">
          <div className="pb-2 border-b border-slate-800/80">
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-400">
              ePay Quick Math
            </span>
            <h3 className="text-lg font-black text-white">Calculadora</h3>
          </div>

          <div className="bg-[#040b14] border border-slate-800 rounded-2xl p-4 text-right min-h-[86px] flex flex-col justify-between">
            <div className="text-slate-400 text-xs font-mono break-all min-h-[16px]">
              {expression || "0"}
            </div>
            <div className="text-3xl font-black font-mono text-amber-400 break-all">
              {result || "0"}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {calculatorKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKey(key)}
                className={`py-3.5 rounded-xl text-base font-black font-mono transition cursor-pointer flex items-center justify-center ${
                  key === "="
                    ? "col-span-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:from-amber-400 hover:to-yellow-400"
                    : key === "C"
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30"
                    : key === "DEL"
                    ? "bg-slate-800/80 text-slate-200 hover:bg-slate-700"
                    : ["%", "÷", "-", "+", "×"].includes(key)
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/25 hover:bg-amber-500/25"
                    : "bg-[#040b14] border border-slate-800 text-white hover:border-slate-600"
                }`}
              >
                {key === "DEL" ? <Delete className="w-4 h-4" /> : key}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODO MARKET */}
      {activeMode === "market" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Live Market Feed
              </span>
              <h3 className="text-lg font-black text-white">
                Painel de Mercado
              </h3>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5">Ativo</th>
                  <th className="py-2.5">Preço (USD)</th>
                  <th className="py-2.5 text-right">Variação (24h)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {marketData.map((coin) => (
                  <tr key={coin.symbol} className="hover:bg-white/5">
                    <td className="py-3 font-sans font-bold text-white">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={coin.icon}
                          alt={coin.symbol}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/crypto/usdt2.png";
                          }}
                          className="w-7 h-7 rounded-full object-contain bg-black/50 p-0.5 border border-slate-800 shrink-0"
                        />
                        <span>{coin.symbol}</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-200">
                      $
                      {coin.price < 0.01
                        ? coin.price.toFixed(6)
                        : coin.price.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 4,
                          })}
                    </td>
                    <td
                      className={`py-3 text-right font-bold ${
                        coin.change > 0
                          ? "text-emerald-400"
                          : coin.change < 0
                          ? "text-rose-400"
                          : "text-slate-400"
                      }`}
                    >
                      {coin.change > 0 ? "+" : ""}
                      {coin.change}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
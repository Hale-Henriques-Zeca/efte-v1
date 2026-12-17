"use client";

import { useEffect, useState } from "react";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";

export interface MarketStatItem {
  label: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  isNegative?: boolean;
}

export interface LiveCoinRow {
  rank: number;
  symbol: string;
  name: string;
  icon: string;
  priceUsd: number;
  priceFormatted: string;
  change24h: number;
  changeFormatted: string;
  marketCap: string;
  volume24h: string;
  chart: "up" | "down" | "flat";
  comingSoon?: boolean;
}

export interface TrendingSection {
  title: string;
  subtitle: string;
  coins: {
    name: string;
    symbol: string;
    icon: string;
    price: string;
    change: string;
    changeNum: number;
    comingSoon?: boolean;
  }[];
}

const ECOIN_REF_KEY = "ekd_overview_ecoin_ref_24h";
const EUSD_REF_KEY = "ekd_overview_eusd_ref_24h";

function getStoredRefChange(key: string, currentPrice: number): number {
  if (typeof window === "undefined" || !currentPrice || currentPrice <= 0) {
    return 0;
  }
  try {
    const now = Date.now();
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as { price: number; ts: number };
      if (parsed.price > 0 && now - (parsed.ts || 0) < 24 * 60 * 60 * 1000) {
        return ((currentPrice - parsed.price) / parsed.price) * 100;
      }
    }
    localStorage.setItem(key, JSON.stringify({ price: currentPrice, ts: now }));
  } catch {
    // ignora erros de storage
  }
  return 0;
}

function formatUsdPrice(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return "—";
  if (val < 0.01) return `$${val.toFixed(6)}`;
  return `$${val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: val < 10 ? 4 : 2,
  })}`;
}

function formatCompactUsd(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return "—";
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
  return `$${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function formatChange(num: number): string {
  const fixed = Math.abs(num) < 0.01 && num !== 0 ? num.toFixed(3) : num.toFixed(2);
  return `${num > 0 ? "+" : ""}${fixed}%`;
}

function getTrend(change: number): "up" | "down" | "flat" {
  if (change > 0.01) return "up";
  if (change < -0.01) return "down";
  return "flat";
}

export function useLiveMarketOverview() {
  const { ecoinPriceUsd, bnbPriceUsd, usdtPriceUsd, eusdPriceUsd } =
    useEpayLiveRates("USD");

  const [stats, setStats] = useState<MarketStatItem[]>([
    { label: "Market Cap", value: "—" },
    { label: "24H Volume", value: "—" },
    { label: "BTC Dominance", value: "—" },
    { label: "Active Coins", value: "—" },
    { label: "E-Coin Live", value: formatUsdPrice(ecoinPriceUsd) },
  ]);

  const [topCoins, setTopCoins] = useState<LiveCoinRow[]>([]);
  const [trendingSections, setTrendingSections] = useState<TrendingSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchAll() {
      try {
        const [
          btcRes,
          ethRes,
          bnbRes,
          xrpRes,
          solRes,
          cgGlobalRes,
          cgUsdtRes,
        ] = await Promise.allSettled([
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=BNBUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=XRPUSDT"),
          fetch("https://api.binance.com/api/v3/ticker/24hr?symbol=SOLUSDT"),
          fetch("https://api.coingecko.com/api/v3/global"),
          fetch(
            "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true"
          ),
        ]);

        if (!active) return;

        const parseJson = async (r: PromiseSettledResult<Response>) => {
          if (r.status === "fulfilled" && r.value.ok) {
            return r.value.json();
          }
          return null;
        };

        const [btc, eth, bnb, xrp, sol, cgGlobal, cgUsdt] = await Promise.all([
          parseJson(btcRes),
          parseJson(ethRes),
          parseJson(bnbRes),
          parseJson(xrpRes),
          parseJson(solRes),
          parseJson(cgGlobalRes),
          parseJson(cgUsdtRes),
        ]);

        const ecoinChange = getStoredRefChange(ECOIN_REF_KEY, ecoinPriceUsd);
        const eusdChange = getStoredRefChange(EUSD_REF_KEY, eusdPriceUsd);

        const btcPrice = Number(btc?.lastPrice || 0);
        const btcChange = Number(btc?.priceChangePercent || 0);
        const btcVol = Number(btc?.quoteVolume || 0);

        const ethPrice = Number(eth?.lastPrice || 0);
        const ethChange = Number(eth?.priceChangePercent || 0);
        const ethVol = Number(eth?.quoteVolume || 0);

        const bnbPrice = Number(bnb?.lastPrice || bnbPriceUsd);
        const bnbChange = Number(bnb?.priceChangePercent || 0);
        const bnbVol = Number(bnb?.quoteVolume || 0);

        const xrpPrice = Number(xrp?.lastPrice || 0);
        const xrpChange = Number(xrp?.priceChangePercent || 0);
        const xrpVol = Number(xrp?.quoteVolume || 0);

        const solPrice = Number(sol?.lastPrice || 0);
        const solChange = Number(sol?.priceChangePercent || 0);

        const usdtPrice = Number(cgUsdt?.tether?.usd || usdtPriceUsd);
        const usdtChange = Number(cgUsdt?.tether?.usd_24h_change ?? 0);
        const usdtCap = Number(cgUsdt?.tether?.usd_market_cap || 0);
        const usdtVol = Number(cgUsdt?.tether?.usd_24h_vol || 0);

        // Métricas globais reais da CoinGecko
        const gData = cgGlobal?.data;
        const totalCap = Number(gData?.total_market_cap?.usd || 0);
        const totalVol = Number(gData?.total_volume?.usd || 0);
        const capChange = Number(gData?.market_cap_change_percentage_24h_usd || 0);
        const btcDom = Number(gData?.market_cap_percentage?.btc || 0);
        const activeCoins = Number(gData?.active_cryptocurrencies || 0);

        setStats([
          {
            label: "Market Cap",
            value: totalCap > 0 ? formatCompactUsd(totalCap) : "—",
            change: totalCap > 0 ? formatChange(capChange) : undefined,
            isPositive: capChange > 0,
            isNegative: capChange < 0,
          },
          {
            label: "24H Volume",
            value: totalVol > 0 ? formatCompactUsd(totalVol) : "—",
          },
          {
            label: "BTC Dominance",
            value: btcDom > 0 ? `${btcDom.toFixed(2)}%` : "—",
          },
          {
            label: "Active Coins",
            value: activeCoins > 0 ? activeCoins.toLocaleString("en-US") : "—",
          },
          {
            label: "E-Coin Live",
            value: formatUsdPrice(ecoinPriceUsd),
            change: formatChange(ecoinChange),
            isPositive: ecoinChange > 0,
            isNegative: ecoinChange < 0,
          },
        ]);

        const rows: LiveCoinRow[] = [
          {
            rank: 1,
            symbol: "E-Coin",
            name: "EdenKingDom Coin",
            icon: "/coins/ecoin1.png",
            priceUsd: ecoinPriceUsd,
            priceFormatted: formatUsdPrice(ecoinPriceUsd),
            change24h: ecoinChange,
            changeFormatted: formatChange(ecoinChange),
            marketCap: "On-Chain BSC",
            volume24h: "CorporateSwap",
            chart: getTrend(ecoinChange),
          },
          {
            rank: 2,
            symbol: "BTC",
            name: "Bitcoin",
            icon: "/coins/btc1.png",
            priceUsd: btcPrice,
            priceFormatted: formatUsdPrice(btcPrice),
            change24h: btcChange,
            changeFormatted: formatChange(btcChange),
            marketCap: "Binance Live",
            volume24h: formatCompactUsd(btcVol),
            chart: getTrend(btcChange),
          },
          {
            rank: 3,
            symbol: "ETH",
            name: "Ethereum",
            icon: "/coins/eth.png",
            priceUsd: ethPrice,
            priceFormatted: formatUsdPrice(ethPrice),
            change24h: ethChange,
            changeFormatted: formatChange(ethChange),
            marketCap: "Binance Live",
            volume24h: formatCompactUsd(ethVol),
            chart: getTrend(ethChange),
          },
          {
            rank: 4,
            symbol: "USDT",
            name: "Tether",
            icon: "/coins/usdt2.png",
            priceUsd: usdtPrice,
            priceFormatted: formatUsdPrice(usdtPrice),
            change24h: usdtChange,
            changeFormatted: formatChange(usdtChange),
            marketCap: usdtCap > 0 ? formatCompactUsd(usdtCap) : "Stablecoin",
            volume24h: usdtVol > 0 ? formatCompactUsd(usdtVol) : "—",
            chart: getTrend(usdtChange),
          },
          {
            rank: 5,
            symbol: "XRP",
            name: "XRP",
            icon: "/coins/bnb1.png",
            priceUsd: xrpPrice,
            priceFormatted: formatUsdPrice(xrpPrice),
            change24h: xrpChange,
            changeFormatted: formatChange(xrpChange),
            marketCap: "Binance Live",
            volume24h: formatCompactUsd(xrpVol),
            chart: getTrend(xrpChange),
          },
          {
            rank: 6,
            symbol: "BNB",
            name: "BNB",
            icon: "/coins/bnb1.png",
            priceUsd: bnbPrice,
            priceFormatted: formatUsdPrice(bnbPrice),
            change24h: bnbChange,
            changeFormatted: formatChange(bnbChange),
            marketCap: "Binance Live",
            volume24h: formatCompactUsd(bnbVol),
            chart: getTrend(bnbChange),
          },
        ];

        setTopCoins(rows);

        const gainersPool = [
          {
            name: "EdenKingDom Coin",
            symbol: "E-Coin",
            icon: "/coins/ecoin1.png",
            price: formatUsdPrice(ecoinPriceUsd),
            change: formatChange(ecoinChange),
            changeNum: ecoinChange,
          },
          {
            name: "Bitcoin",
            symbol: "BTC",
            icon: "/coins/btc1.png",
            price: formatUsdPrice(btcPrice),
            change: formatChange(btcChange),
            changeNum: btcChange,
          },
          {
            name: "Ethereum",
            symbol: "ETH",
            icon: "/coins/eth.png",
            price: formatUsdPrice(ethPrice),
            change: formatChange(ethChange),
            changeNum: ethChange,
          },
          {
            name: "BNB",
            symbol: "BNB",
            icon: "/coins/bnb1.png",
            price: formatUsdPrice(bnbPrice),
            change: formatChange(bnbChange),
            changeNum: bnbChange,
          },
          {
            name: "Solana",
            symbol: "SOL",
            icon: "/coins/solana-logo.png",
            price: formatUsdPrice(solPrice),
            change: formatChange(solChange),
            changeNum: solChange,
          },
        ].sort((a, b) => b.changeNum - a.changeNum);

        setTrendingSections([
          {
            title: "Moedas Quentes",
            subtitle: "Tokens mais negociados ao vivo",
            coins: [
              {
                name: "EdenKingDom Coin",
                symbol: "E-Coin",
                icon: "/coins/ecoin1.png",
                price: formatUsdPrice(ecoinPriceUsd),
                change: formatChange(ecoinChange),
                changeNum: ecoinChange,
              },
              {
                name: "Bitcoin",
                symbol: "BTC",
                icon: "/coins/btc1.png",
                price: formatUsdPrice(btcPrice),
                change: formatChange(btcChange),
                changeNum: btcChange,
              },
              {
                name: "Solana",
                symbol: "SOL",
                icon: "/coins/solana-logo.png",
                price: formatUsdPrice(solPrice),
                change: formatChange(solChange),
                changeNum: solChange,
              },
            ],
          },
          {
            title: "Top Ganhadores",
            subtitle: "Maiores altas das últimas 24h",
            coins: gainersPool.slice(0, 3),
          },
          {
            title: "Ecossistema EFTE Exchange",
            subtitle: "Tokens EdenKingDom & roadmap",
            coins: [
              {
                name: "EdenKingDom Coin",
                symbol: "E-Coin",
                icon: "/coins/ecoin1.png",
                price: formatUsdPrice(ecoinPriceUsd),
                change: formatChange(ecoinChange),
                changeNum: ecoinChange,
              },
              {
                name: "EdenKingDom USD",
                symbol: "E-USD",
                icon: "/coins/eusd1.png",
                price: formatUsdPrice(eusdPriceUsd),
                change: formatChange(eusdChange),
                changeNum: eusdChange,
              },
              {
                name: "EdenKingDom Genesis",
                symbol: "E-Genesis",
                icon: "/coins/egenesis.png",
                price: "Em breve",
                change: "EKD Blockchain",
                changeNum: 0,
                comingSoon: true,
              },
            ],
          },
        ]);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchAll();
    const interval = setInterval(() => void fetchAll(), 20_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [ecoinPriceUsd, bnbPriceUsd, usdtPriceUsd, eusdPriceUsd]);

  return { stats, topCoins, trendingSections, loading };
}
"use client";

import MiniChart from "./MiniChart";
import { LiveCoinRow } from "./useLiveMarketOverview";

interface Props {
  coins: LiveCoinRow[];
}

export default function MarketCardsMobile({ coins }: Props) {
  return (
    <div className="md:hidden space-y-4">
      {coins.map((coin) => (
        <div
          key={coin.symbol}
          className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-4"
        >
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2.5">
              <img
                src={coin.icon}
                alt={coin.symbol}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "/coins/usdt2.png";
                }}
                className="w-7 h-7 rounded-full object-contain bg-black/40 p-0.5 shrink-0"
              />
              <div>
                <p className="text-white font-semibold">
                  {coin.name}
                  <span className="ml-2 text-xs text-gray-400">
                    {coin.symbol}
                  </span>
                </p>
                <p className="text-sm text-gray-400 font-mono">
                  {coin.priceFormatted}
                </p>
              </div>
            </div>

            <p
              className={`text-sm font-mono font-semibold ${
                coin.change24h > 0
                  ? "text-emerald-400"
                  : coin.change24h < 0
                  ? "text-rose-400"
                  : "text-gray-400"
              }`}
            >
              {coin.changeFormatted}
            </p>
          </div>

          <div className="my-3">
            <MiniChart trend={coin.chart} />
          </div>

          <div className="mt-3 text-xs text-gray-400 flex justify-between">
            <span>Cap: {coin.marketCap}</span>
            <span>Vol: {coin.volume24h}</span>
          </div>

          <button className="mt-3 w-full text-sm text-blue-400 border border-blue-400/30 rounded-lg py-1">
            Trade
          </button>
        </div>
      ))}
    </div>
  );
}
"use client";

import { TrendingSection } from "./useLiveMarketOverview";

interface Props {
  sections: TrendingSection[];
}

export default function MarketTrending({ sections }: Props) {
  return (
    <div className="grid md:grid-cols-3 gap-6 mt-14">
      {sections.map((section, i) => (
        <div
          key={i}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6"
        >
          <h4 className="text-lg font-semibold text-white">{section.title}</h4>
          <p className="text-sm text-gray-400 mb-4">{section.subtitle}</p>

          <div className="space-y-3">
            {section.coins.map((coin, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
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
                    <p className="text-white text-sm font-medium">
                      {coin.name}
                    </p>
                    <p className="text-xs text-gray-400">{coin.symbol}</p>
                  </div>
                </div>

                <div className="text-right">
                  {coin.comingSoon ? (
                    <>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300">
                        Em breve
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {coin.change}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-white font-mono">
                        {coin.price}
                      </p>
                      <p
                        className={`text-xs font-mono ${
                          coin.changeNum > 0
                            ? "text-emerald-400"
                            : coin.changeNum < 0
                            ? "text-rose-400"
                            : "text-gray-400"
                        }`}
                      >
                        {coin.change}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
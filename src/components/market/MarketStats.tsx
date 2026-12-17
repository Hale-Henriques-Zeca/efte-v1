"use client";

import { motion } from "framer-motion";
import { MarketStatItem } from "./useLiveMarketOverview";

interface Props {
  stats: MarketStatItem[];
}

export default function MarketStats({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-4 text-center"
        >
          <p className="text-xs text-gray-400">{stat.label}</p>
          <p className="text-lg font-semibold text-white font-mono">
            {stat.value}
          </p>
          {stat.change && (
            <p
              className={`text-xs font-mono ${
                stat.isPositive
                  ? "text-emerald-400"
                  : stat.isNegative
                  ? "text-rose-400"
                  : "text-gray-400"
              }`}
            >
              {stat.change}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
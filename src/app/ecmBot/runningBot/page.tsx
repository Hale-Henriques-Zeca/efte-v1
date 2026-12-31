"use client";

import React, { useState } from "react";
import { INITIAL_RUNNING_BOTS } from "../lib/mockData";
import { RunningBotMock } from "../types/ecmBot";

interface RunningBotViewProps {
  bots?: RunningBotMock[];
  onTakeProfit?: (botId: string) => void;
  onStopBot?: (botId: string) => void;
}

export default function RunningBotView({
  bots: propBots,
  onTakeProfit,
  onStopBot,
}: RunningBotViewProps) {
  const [localBots, setLocalBots] = useState<RunningBotMock[]>(INITIAL_RUNNING_BOTS);
  const bots = propBots ?? localBots;

  const [subTab, setSubTab] = useState<"RUNNING" | "STOPPED" | "LOGS">("RUNNING");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const runningBots = bots.filter((b) => b.status === "RUNNING");
  const stoppedBots = bots.filter((b) => b.status === "STOPPED");

  const handleTakeProfit = (botId: string) => {
    const target = bots.find((b) => b.id === botId);
    if (onTakeProfit) {
      onTakeProfit(botId);
    } else {
      setLocalBots((prev) =>
        prev.map((b) =>
          b.id === botId
            ? {
                ...b,
                realizedProfit: b.realizedProfit + b.unrealizedPnL,
                unrealizedPnL: 0,
              }
            : b
        )
      );
    }
    if (target) {
      setStatusMsg(`Take Profit realizado em ${target.pair} (+$${target.unrealizedPnL.toFixed(2)}).`);
    }
  };

  const handleStopBot = (botId: string) => {
    const target = bots.find((b) => b.id === botId);
    if (onStopBot) {
      onStopBot(botId);
    } else {
      setLocalBots((prev) =>
        prev.map((b) => (b.id === botId ? { ...b, status: "STOPPED" } : b))
      );
    }
    if (target) {
      setStatusMsg(`Bot ${target.pair} parado/fechado.`);
    }
  };

  return (
    <div className="space-y-4">
      {statusMsg && (
        <div className="rounded-xl bg-[#1E9B4B]/10 border border-[#1E9B4B]/30 px-4 py-2.5 text-xs font-semibold text-[#1E9B4B]">
          {statusMsg}
        </div>
      )}

      <div className="flex gap-2 border-b border-[#0B5ED7]/15 pb-3">
        {(
          [
            { id: "RUNNING", label: `Em execução (${runningBots.length})` },
            { id: "STOPPED", label: `Parado (${stoppedBots.length})` },
            { id: "LOGS", label: "Registro" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              subTab === t.id ? "bg-[#0B5ED7] text-white" : "bg-white text-[#64748b]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "LOGS" ? (
        <div className="bg-white rounded-2xl border border-[#0B5ED7]/15 p-4 text-xs space-y-2">
          {bots.map((b) => (
            <div key={b.id} className="flex justify-between border-b last:border-0 pb-2">
              <span>
                <strong>{b.pair}</strong> · {b.mode} · Entrada ${b.entryPrice.toFixed(4)}
              </span>
              <span className="text-[#1E9B4B] font-semibold">
                Lucro realizado: +${b.realizedProfit.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {(subTab === "RUNNING" ? runningBots : stoppedBots).map((bot) => (
            <div
              key={bot.id}
              className="bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-sm text-[#0b1f3b]">{bot.pair}</span>
                  <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-[#0B5ED7]/10 text-[#0B5ED7] font-semibold">
                    {bot.mode}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    bot.status === "RUNNING"
                      ? "bg-[#1E9B4B]/15 text-[#1E9B4B]"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {bot.status === "RUNNING" ? "Executando" : "Parado"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[#64748b]">E-Coin Comprado</span>
                  <div className="font-bold text-sm mt-0.5">{bot.ecoinBought.toFixed(2)}</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[#64748b]">Alocado ({bot.quoteAsset})</span>
                  <div className="font-bold text-sm mt-0.5">{bot.quoteAllocated.toFixed(2)}</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[#64748b]">Marco de Entrada</span>
                  <div className="font-bold text-sm mt-0.5">${bot.entryPrice.toFixed(4)}</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[#64748b]">Lucro Realizado</span>
                  <div className="font-bold text-sm mt-0.5 text-[#1E9B4B]">
                    +${bot.realizedProfit.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="text-xs text-[#64748b]">
                  Take Profit Alvo: <strong>${bot.takeProfitTarget.toFixed(4)}</strong> · PnL
                  Aberto: <strong className="text-[#1E9B4B]">+${bot.unrealizedPnL.toFixed(2)}</strong>
                </div>

                {bot.status === "RUNNING" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleTakeProfit(bot.id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E9B4B] text-white cursor-pointer"
                    >
                      Take Profit → Saldos
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStopBot(bot.id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold border border-red-500 text-red-600 cursor-pointer"
                    >
                      Parar / Fechar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
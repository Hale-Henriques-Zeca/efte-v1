"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BOT_MODE_INFO,
  INITIAL_BALANCE_MOCK,
  INITIAL_BOT_SETUP,
  MOCK_PAIRS,
} from "../lib/mockData";
import { BotMode, BotSetupConfig, MarketPairMock } from "../types/ecmBot";

interface BotSetupViewProps {
  selectedPair?: MarketPairMock;
  hasGas?: boolean;
  setup?: BotSetupConfig;
  onChangeSetup?: (next: BotSetupConfig) => void;
  onLaunchBot?: () => void;
  onOpenGasHub?: () => void;
}

const MODES: BotMode[] = ["MANUAL", "SEMI_MANUAL", "AUTO"];

export default function BotSetupView({
  selectedPair = MOCK_PAIRS[0],
  hasGas = INITIAL_BALANCE_MOCK.gasRemainingUsd > 0,
  setup: controlledSetup,
  onChangeSetup,
  onLaunchBot,
  onOpenGasHub,
}: BotSetupViewProps) {
  const router = useRouter();
  const [internalSetup, setInternalSetup] = useState<BotSetupConfig>({
    ...INITIAL_BOT_SETUP,
    pair: selectedPair.pair,
    quoteAsset: selectedPair.quoteAsset,
  });
  const [infoModalMode, setInfoModalMode] = useState<BotMode | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const setup = controlledSetup ?? internalSetup;

  const updateSetup = (next: BotSetupConfig) => {
    if (onChangeSetup) {
      onChangeSetup(next);
    } else {
      setInternalSetup(next);
    }
  };

  const handleOpenGas = () => {
    if (onOpenGasHub) {
      onOpenGasHub();
    } else {
      router.push("/ecmBot/gasHub");
    }
  };

  const handleLaunch = () => {
    if (!hasGas || setup.amount <= 0) return;
    if (onLaunchBot) {
      onLaunchBot();
    } else {
      setFeedback(
        `Setup ${BOT_MODE_INFO[setup.mode].title} validado para ${setup.amount} ${selectedPair.quoteAsset} (modo rota direta).`
      );
      router.push("/ecmBot/runningBot");
    }
  };

  return (
    <div className="space-y-5">
      {/* Aviso de elegibilidade de ecGas */}
      {!hasGas && (
        <div className="rounded-2xl border border-[#D4AF37] bg-[#D4AF37]/15 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#0b1f3b]">
              Setups bloqueados: sem saldo de ecGas
            </p>
            <p className="text-xs text-[#64748b]">
              Antes de lançar qualquer modalidade, o motor exige capacidade de gás ativa.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenGas}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0b1f3b] text-[#D4AF37] cursor-pointer"
          >
            Ir para Gas Hub
          </button>
        </div>
      )}

      {/* Seleção das 3 Modalidades com botão ? */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {MODES.map((mode) => {
          const info = BOT_MODE_INFO[mode];
          const active = setup.mode === mode;
          return (
            <div
              key={mode}
              className={`rounded-2xl bg-white p-4 border transition ${
                active ? "border-[#0B5ED7] ring-2 ring-[#0B5ED7]/20" : "border-[#0B5ED7]/15"
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => updateSetup({ ...setup, mode })}
                  className="text-left font-bold text-sm text-[#0b1f3b] cursor-pointer"
                >
                  {info.title}
                </button>
                <button
                  type="button"
                  aria-label={`Ajuda ${info.title}`}
                  onClick={() => setInfoModalMode(mode)}
                  className="w-6 h-6 rounded-full border border-[#0B5ED7]/40 text-[#0B5ED7] text-xs font-bold flex items-center justify-center hover:bg-[#0B5ED7] hover:text-white transition cursor-pointer"
                >
                  ?
                </button>
              </div>
              <p className="text-[11px] text-[#64748b] mt-2">{info.summary}</p>
              <button
                type="button"
                onClick={() => updateSetup({ ...setup, mode })}
                className={`mt-3 w-full py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  active ? "bg-[#0B5ED7] text-white" : "bg-slate-100 text-[#0b1f3b]"
                }`}
              >
                {active ? "Selecionado" : "Escolher"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Formulário de Setup (travado se !hasGas) */}
      <div
        className={`bg-white rounded-2xl border border-[#0B5ED7]/15 p-5 space-y-4 ${
          !hasGas ? "opacity-60 pointer-events-none select-none" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base">
            Setup ECM Bot · {selectedPair.pair}
          </h3>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#1E9B4B]/15 text-[#1E9B4B]">
            Moeda de investimento: {selectedPair.quoteAsset}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-[#64748b]">
            Capital a alocar ({selectedPair.quoteAsset})
            <input
              type="number"
              value={setup.amount}
              onChange={(e) => updateSetup({ ...setup, amount: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
            />
          </label>

          <label className="block text-xs font-medium text-[#64748b]">
            Take Profit / Lucro mínimo (%)
            <input
              type="number"
              step="0.1"
              value={setup.minProfitPercent}
              onChange={(e) =>
                updateSetup({ ...setup, minProfitPercent: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={setup.autoCompoundEnabled}
              onChange={(e) =>
                updateSetup({ ...setup, autoCompoundEnabled: e.target.checked })
              }
            />
            Auto-Compound (30%)
          </label>
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={setup.autoGasRepurchaseEnabled}
              onChange={(e) =>
                updateSetup({ ...setup, autoGasRepurchaseEnabled: e.target.checked })
              }
            />
            Auto-Gas Repurchase (10%)
          </label>
        </div>

        {feedback && (
          <div className="rounded-xl bg-[#1E9B4B]/10 border border-[#1E9B4B]/30 px-3 py-2 text-xs font-semibold text-[#1E9B4B]">
            {feedback}
          </div>
        )}

        <button
          type="button"
          onClick={handleLaunch}
          disabled={!hasGas || setup.amount <= 0}
          className="w-full py-3 rounded-xl text-sm font-bold bg-[#1E9B4B] hover:bg-[#177e3d] text-white transition disabled:opacity-50 cursor-pointer"
        >
          Lançar Bot em {selectedPair.quoteAsset} → Running
        </button>
      </div>

      {/* Modal ? da modalidade */}
      {infoModalMode && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 border border-[#0B5ED7]/20">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base">
                {BOT_MODE_INFO[infoModalMode].title} ·{" "}
                <span className="text-xs text-[#0B5ED7]">
                  {BOT_MODE_INFO[infoModalMode].badge}
                </span>
              </h4>
              <button
                type="button"
                onClick={() => setInfoModalMode(null)}
                className="text-sm font-bold text-[#64748b] cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#0b1f3b]">{BOT_MODE_INFO[infoModalMode].summary}</p>
            <ul className="space-y-1.5 text-xs text-[#64748b] list-disc pl-4">
              {BOT_MODE_INFO[infoModalMode].details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setInfoModalMode(null)}
              className="w-full py-2 rounded-xl text-xs font-bold bg-[#0B5ED7] text-white cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
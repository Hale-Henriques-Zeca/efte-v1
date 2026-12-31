"use client";

import React, { useState } from "react";
import { BalanceStateMock } from "../types/ecmBot";

interface BalancesViewProps {
  balances: BalanceStateMock;
  onMoveProfitToCapital: (amount: number) => void;
  onWithdrawCapital: (amount: number) => void;
  onWithdrawProfit: (amount: number) => void;
}

export default function BalancesView({
  balances,
  onMoveProfitToCapital,
  onWithdrawCapital,
  onWithdrawProfit,
}: BalancesViewProps) {
  const [moveAmt, setMoveAmt] = useState("20");
  const [withdrawCapAmt, setWithdrawCapAmt] = useState("100");
  const [withdrawProfAmt, setWithdrawProfAmt] = useState("20");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Lado 1: Lucros (auto dos contratos + Gas Cap) */}
      <div className="bg-white rounded-2xl border border-[#1E9B4B]/40 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Lucros (Auto / Contratos)</h2>
          <span className="text-xs font-bold text-[#1E9B4B]">
            +${balances.profitBalance.toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 p-3 text-xs flex justify-between">
          <span>Lucro Travado (Gas Cap)</span>
          <strong>${balances.lockedProfitBalance.toFixed(2)}</strong>
        </div>

        <div className="space-y-2">
          <label className="block text-xs text-[#64748b]">
            Mover lucro para Capital
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                value={moveAmt}
                onChange={(e) => setMoveAmt(e.target.value)}
                className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold"
              />
              <button
                onClick={() => onMoveProfitToCapital(Number(moveAmt) || 0)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B5ED7] text-white"
              >
                Mover
              </button>
            </div>
          </label>

          <label className="block text-xs text-[#64748b]">
            Sacar Lucros
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                value={withdrawProfAmt}
                onChange={(e) => setWithdrawProfAmt(e.target.value)}
                className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold"
              />
              <button
                onClick={() => onWithdrawProfit(Number(withdrawProfAmt) || 0)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E9B4B] text-white"
              >
                Sacar
              </button>
            </div>
          </label>
        </div>
      </div>

      {/* Lado 2: Capital */}
      <div className="bg-white rounded-2xl border border-[#0B5ED7]/30 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Capital</h2>
          <span className="text-xs font-bold text-[#0B5ED7]">
            ${balances.capitalBalance.toFixed(2)}
          </span>
        </div>

        <p className="text-xs text-[#64748b]">
          Capital disponível para alocar em bots Manual, Semi-Manual ou Automático.
        </p>

        <label className="block text-xs text-[#64748b]">
          Sacar Capital
          <div className="mt-1 flex gap-2">
            <input
              type="number"
              value={withdrawCapAmt}
              onChange={(e) => setWithdrawCapAmt(e.target.value)}
              className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold"
            />
            <button
              onClick={() => onWithdrawCapital(Number(withdrawCapAmt) || 0)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0b1f3b] text-white"
            >
              Sacar Capital
            </button>
          </div>
        </label>
      </div>
    </div>
  );
}
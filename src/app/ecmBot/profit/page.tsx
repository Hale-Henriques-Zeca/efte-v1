"use client";

import React, { useState } from "react";
import { INITIAL_BALANCE_MOCK } from "../lib/mockData";
import { BalanceStateMock } from "../types/ecmBot";

interface BalancesViewProps {
  balances?: BalanceStateMock;
  onMoveProfitToCapital?: (amount: number) => void;
  onWithdrawCapital?: (amount: number) => void;
  onWithdrawProfit?: (amount: number) => void;
}

export default function BalancesView({
  balances: propBalances,
  onMoveProfitToCapital,
  onWithdrawCapital,
  onWithdrawProfit,
}: BalancesViewProps) {
  const [localBalances, setLocalBalances] = useState<BalanceStateMock>(INITIAL_BALANCE_MOCK);
  const balances = propBalances ?? localBalances;

  const [moveAmt, setMoveAmt] = useState("20");
  const [withdrawCapAmt, setWithdrawCapAmt] = useState("100");
  const [withdrawProfAmt, setWithdrawProfAmt] = useState("20");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleMove = () => {
    const amount = Number(moveAmt) || 0;
    const valid = Math.min(amount, balances.profitBalance);
    if (valid <= 0) return;

    if (onMoveProfitToCapital) {
      onMoveProfitToCapital(valid);
    } else {
      setLocalBalances((prev) => ({
        ...prev,
        profitBalance: prev.profitBalance - valid,
        capitalBalance: prev.capitalBalance + valid,
      }));
    }
    setStatusMsg(`Movido $${valid.toFixed(2)} de Lucros para Capital.`);
  };

  const handleWithdrawProfit = () => {
    const amount = Number(withdrawProfAmt) || 0;
    const valid = Math.min(amount, balances.profitBalance);
    if (valid <= 0) return;

    if (onWithdrawProfit) {
      onWithdrawProfit(valid);
    } else {
      setLocalBalances((prev) => ({
        ...prev,
        profitBalance: prev.profitBalance - valid,
      }));
    }
    setStatusMsg(`Saque de Lucros ($${valid.toFixed(2)}) processado para a carteira.`);
  };

  const handleWithdrawCapital = () => {
    const amount = Number(withdrawCapAmt) || 0;
    const valid = Math.min(amount, balances.capitalBalance);
    if (valid <= 0) return;

    if (onWithdrawCapital) {
      onWithdrawCapital(valid);
    } else {
      setLocalBalances((prev) => ({
        ...prev,
        capitalBalance: prev.capitalBalance - valid,
      }));
    }
    setStatusMsg(`Saque de Capital ($${valid.toFixed(2)}) processado para a carteira.`);
  };

  return (
    <div className="space-y-4">
      {statusMsg && (
        <div className="rounded-xl bg-[#1E9B4B]/10 border border-[#1E9B4B]/30 px-4 py-2.5 text-xs font-semibold text-[#1E9B4B]">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Lado 1: Lucros (auto dos contratos + Gas Cap) */}
        <div className="bg-white rounded-2xl border border-[#1E9B4B]/40 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#0b1f3b]">Lucros (Auto / Contratos)</h2>
            <span className="text-xs font-bold text-[#1E9B4B]">
              +${balances.profitBalance.toFixed(2)}
            </span>
          </div>

          <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 p-3 text-xs flex justify-between text-[#0b1f3b]">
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
                  className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
                />
                <button
                  type="button"
                  onClick={handleMove}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B5ED7] text-white cursor-pointer"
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
                  className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
                />
                <button
                  type="button"
                  onClick={handleWithdrawProfit}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E9B4B] text-white cursor-pointer"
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
            <h2 className="font-bold text-base text-[#0b1f3b]">Capital</h2>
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
                className="flex-1 rounded-xl border border-[#0B5ED7]/25 px-3 py-2 text-sm font-semibold text-[#0b1f3b]"
              />
              <button
                type="button"
                onClick={handleWithdrawCapital}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0b1f3b] text-white cursor-pointer"
              >
                Sacar Capital
              </button>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
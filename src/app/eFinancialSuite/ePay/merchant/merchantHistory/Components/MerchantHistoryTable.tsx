"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, History } from "lucide-react";
import { formatUnits } from "viem";
import { useEpayMerchant } from "@/hooks/ePayMerchant/useEpayMerchant";

export default function MerchantHistoryTable() {
  const { clientHistory, merchantHistory, loading } = useEpayMerchant();
  const [tab, setTab] = useState<"client" | "merchant">("client");

  const activeList = tab === "client" ? clientHistory : merchantHistory;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay/merchant"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao ePay Merchant
        </Link>

        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTab("client")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === "client"
                ? "bg-[#D4AF37] text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pagamentos Efetuados ({clientHistory.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("merchant")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === "merchant"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Recebimentos Comerciais ({merchantHistory.length})
          </button>
        </div>
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center gap-2.5">
          <History className="w-5 h-5 text-[#D4AF37]" />
          <h1 className="text-lg font-bold text-white">
            {tab === "client"
              ? "Histórico de Pagamentos Efetuados (Cliente)"
              : "Histórico de Recebimentos na Carteira (Comerciante)"}
          </h1>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">
            A carregar registos da blockchain...
          </div>
        ) : activeList.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Nenhuma operação registada nesta categoria até ao momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                  <th className="py-3.5 px-4">ID / Data</th>
                  <th className="py-3.5 px-4">
                    {tab === "client" ? "Comerciante" : "Cliente"}
                  </th>
                  <th className="py-3.5 px-4">Valor Nominal</th>
                  <th className="py-3.5 px-4">
                    {tab === "client" ? "Taxa Cliente (0.05%)" : "Taxa Merchant (0.0001%)"}
                  </th>
                  <th className="py-3.5 px-4">
                    {tab === "client" ? "Total Debitado" : "Líquido Recebido (99.9999%)"}
                  </th>
                  <th className="py-3.5 px-4">Referência</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activeList.map((tx) => {
                  const counterparty = tab === "client" ? tx.merchant : tx.client;
                  const feeShown = tab === "client" ? tx.clientFee : tx.merchantFee;
                  const finalShown =
                    tab === "client" ? tx.totalClientDebited : tx.merchantNetReceived;

                  return (
                    <tr key={tx.paymentId.toString()} className="hover:bg-slate-950/40">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {tab === "client" ? (
                            <ArrowUpRight className="w-4 h-4 text-amber-400" />
                          ) : (
                            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                          )}
                          <div>
                            <p className="font-bold text-white">#{tx.paymentId.toString()}</p>
                            <p className="text-[11px] text-slate-400">
                              {new Date(tx.timestamp * 1000).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {counterparty.slice(0, 6)}...{counterparty.slice(-4)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {Number(formatUnits(tx.payAmount, 18)).toFixed(4)} {tx.tokenSymbol}
                      </td>
                      <td className="py-3.5 px-4 text-amber-400">
                        {Number(formatUnits(feeShown, 18)).toFixed(6)} {tx.tokenSymbol}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">
                        {Number(formatUnits(finalShown, 18)).toFixed(6)} {tx.tokenSymbol}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {tx.referenceMemo || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Send,
  Wallet,
  Store,
  Loader2,
  Info,
} from "lucide-react";
import {
  useEpayMerchant,
  MerchantTokenSymbol,
  TOKEN_META,
} from "@/hooks/ePayMerchant/useEpayMerchant";

const TOKENS: MerchantTokenSymbol[] = ["USDT", "EUSD", "ECOIN", "BNB"];

export default function PayMerchantForm() {
  const { simulatePayment, executePayMerchant, txPending, isConnected } = useEpayMerchant();

  const [selectedToken, setSelectedToken] = useState<MerchantTokenSymbol>("USDT");
  const [merchantAddress, setMerchantAddress] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [referenceMemo, setReferenceMemo] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const sim = simulatePayment(selectedToken, amountInput);

  const handleSetMaxSafe = () => {
    const safeVal = Number(sim.maxPayableFormatted);
    if (safeVal > 0) {
      setAmountInput(safeVal.toFixed(6).replace(/\.?0+$/, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await executePayMerchant(merchantAddress.trim(), selectedToken, amountInput, referenceMemo);
      setFeedback({
        type: "success",
        text: `Pagamento de ${amountInput} ${selectedToken} enviado diretamente para a carteira do comerciante!`,
      });
      setAmountInput("");
      setReferenceMemo("");
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.shortMessage || err?.message || "Falha ao processar pagamento.",
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/eFinancialSuite/ePay/merchant"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao ePay Merchant
        </Link>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Paga Fácil • Liquidação Direta
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl"
      >
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Store className="w-5 h-5 text-[#D4AF37]" /> Pagar ao Comerciante
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            O valor nominal vai direto para a carteira do comerciante (99.9999% líquido). A sua
            taxa de 0.05% é cobrada sobre o saldo restante na carteira.
          </p>
        </div>

        {/* Seleção de Moeda + Saldo Disponível */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Selecione a Moeda</span>
            <span className="text-slate-300 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#D4AF37]" />
              Saldo:{" "}
              <strong className="text-white">
                {Number(sim.availableBalanceFormatted).toFixed(4)} {selectedToken}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {TOKENS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => setSelectedToken(sym)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  selectedToken === sym
                    ? "bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]"
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Endereço do Comerciante */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">
            Endereço Blockchain da Carteira do Comerciante
          </label>
          <input
            type="text"
            required
            placeholder="0x..."
            value={merchantAddress}
            onChange={(e) => setMerchantAddress(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white outline-none font-mono"
          />
        </div>

        {/* Valor a Pagar + Botão Máximo com Taxa */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Valor a Enviar ao Comerciante ({selectedToken})
            </label>
            <button
              type="button"
              onClick={handleSetMaxSafe}
              className="text-[11px] font-semibold text-[#D4AF37] hover:underline"
            >
              Máx. c/ Taxa: {Number(sim.maxPayableFormatted).toFixed(4)} {selectedToken}
            </button>
          </div>

          <div className="relative">
            <input
              type="number"
              step="any"
              min="0"
              required
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className={`w-full bg-slate-950 border rounded-xl px-4 py-3 text-base font-semibold text-white outline-none ${
                sim.exceedsTotalWithFee
                  ? "border-red-500 focus:border-red-400"
                  : "border-slate-800 focus:border-[#D4AF37]"
              }`}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
              {TOKEN_META[selectedToken].label.split(" ")[0]}
            </span>
          </div>
        </div>

        {/* Alerta em tempo real se valor + 0.05% exceder o saldo */}
        {sim.warningMessage && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-300 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-200">Saldo insuficiente para a taxa no restante</p>
              <p className="mt-0.5">{sim.warningMessage}</p>
            </div>
          </div>
        )}

        {/* Referência / Descrição */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">
            Referência / Fatura (Opcional)
          </label>
          <input
            type="text"
            placeholder="Ex: Pagamento Loja #104"
            value={referenceMemo}
            onChange={(e) => setReferenceMemo(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
          />
        </div>

        {/* Resumo Detalhado de Taxas e Liquidação */}
        {sim.payAmountWei > 0n && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400 font-semibold pb-1 border-b border-slate-800/80">
              <Info className="w-3.5 h-3.5 text-[#D4AF37]" /> Detalhamento da Operação
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Valor enviado ao Comerciante:</span>
              <span className="text-white font-semibold">
                {amountInput} {selectedToken}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Taxa Cliente (0.05% do saldo restante):</span>
              <span className="text-amber-400">
                +{Number(sim.clientFeeFormatted).toFixed(6)} {selectedToken}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total debitado da sua carteira:</span>
              <span className="text-white font-bold">
                {Number(sim.totalRequiredFormatted).toFixed(6)} {selectedToken}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Saldo restante após operação:</span>
              <span className="text-slate-300">
                {Number(sim.remainingAfterFormatted).toFixed(6)} {selectedToken}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-800/80 flex justify-between">
              <span className="text-slate-400">
                Comerciante recebe líquido (99.9999% • taxa 0.0001%):
              </span>
              <span className="text-emerald-400 font-bold">
                {Number(sim.merchantNetReceivedFormatted).toFixed(6)} {selectedToken}
              </span>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`flex items-center gap-2.5 p-3.5 rounded-xl text-xs border ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!isConnected || !sim.canSubmit || txPending}
          className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] to-amber-500 text-slate-950 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
        >
          {txPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Processando na Blockchain...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" /> Confirmar Pagamento ao Comerciante
            </>
          )}
        </button>
      </form>
    </div>
  );
}
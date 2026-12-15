"use client";

import Link from "next/link";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import ReferralQRScanner from "@/components/EdenKingDomReferralSystem/ReferralQRScanner";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Check,
  Copy,
  Loader2,
  MapPin,
  PauseCircle,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { AgentBalanceCheckViewProps } from "../types";

export default function MobileAgentBalanceCheck(
  props: AgentBalanceCheckViewProps
) {
  const {
    queryInput,
    setQueryInput,
    fiatCurrency,
    setFiatCurrency,
    fiatPerUsd,
    loadingRates,
    searching,
    error,
    showScanner,
    setShowScanner,
    resolvedAgent,
    balances,
    totalLiquidityUsd,
    totalLiquidityLocal,
    copiedWallet,
    handleSearch,
    handleQrScanned,
    handleCopyWallet,
    handleRefreshBalances,
  } = props;

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020813] text-slate-100 px-4 py-5 pb-24 space-y-4"
    >
      {/* Cabeçalho Mobile */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/eFinancialSuite/ePay/agent"
          className="h-9 px-3 rounded-xl bg-[#07111e] border border-slate-800 text-xs font-bold text-slate-300 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
          <span>Portal Agente</span>
        </Link>

        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-black text-emerald-300 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          BEP-20 Live
        </span>
      </div>

      {/* Card de Busca + Seletor de Moeda Local */}
      <div className="bg-[#07111e] border border-emerald-500/25 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
              Verificador de Liquidez ePay
            </span>
            <h1 className="text-base font-black text-white">
              SALDO DO AGENTE
            </h1>
          </div>

          <div className="flex flex-col items-end gap-1">
            <CurrencyDropdown
              value={fiatCurrency}
              onChange={setFiatCurrency}
            />
            <span className="text-[9px] font-mono text-amber-300">
              {loadingRates
                ? "..."
                : fiatPerUsd > 0
                ? `1 USD = ${fiatPerUsd.toFixed(2)} ${fiatCurrency}`
                : fiatCurrency}
            </span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSearch();
          }}
          className="space-y-2"
        >
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="ID do Agente (ex: CRYPTO) ou 0x..."
            className="w-full h-11 px-3.5 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-mono text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowScanner((prev) => !prev)}
              className="h-10 rounded-xl bg-[#0b1726] border border-slate-700 text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              <span>{showScanner ? "Fechar QR" : "Ler QR Code"}</span>
            </button>

            <button
              type="submit"
              disabled={!queryInput.trim() || searching}
              className="h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{searching ? "Buscando..." : "Buscar"}</span>
            </button>
          </div>
        </form>

        {showScanner && (
          <div className="pt-1">
            <ReferralQRScanner onScan={handleQrScanned} />
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[11px] font-bold text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Resultado Mobile */}
      {resolvedAgent ? (
        <div className="space-y-3">
          {/* Identificação + Total */}
          <div className="bg-gradient-to-b from-[#071724] to-[#081f1b] border border-emerald-500/35 rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-[11px] font-mono font-black text-amber-300">
                ID: {resolvedAgent.agentId}
              </span>

              <button
                type="button"
                onClick={() => void handleRefreshBalances()}
                disabled={searching}
                className="h-7 px-2.5 rounded-lg bg-[#040b14] border border-slate-800 text-[10px] font-bold text-emerald-400 flex items-center gap-1"
              >
                <RefreshCw
                  className={`w-3 h-3 ${searching ? "animate-spin" : ""}`}
                />
                <span>Atualizar</span>
              </button>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                {resolvedAgent.isRegisteredAgent && (
                  <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <h2 className="text-base font-black text-white truncate">
                  {resolvedAgent.tradingName}
                </h2>
              </div>

              {(resolvedAgent.city || resolvedAgent.province) && (
                <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-emerald-400" />
                  <span>
                    {resolvedAgent.city}
                    {resolvedAgent.province
                      ? ` • ${resolvedAgent.province}`
                      : ""}
                  </span>
                </p>
              )}
            </div>

            <div className="p-3 rounded-2xl bg-[#040b14] border border-slate-800 flex items-center justify-between gap-2">
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">
                  Liquidez Total (4 Moedas)
                </span>
                <div className="text-lg font-black text-emerald-400">
                  ${totalLiquidityUsd.toFixed(2)} USD
                </div>
                <div className="text-xs font-bold text-amber-300">
                  {loadingRates
                    ? "Calculando..."
                    : fiatPerUsd > 0
                    ? `≈ ${totalLiquidityLocal.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ${fiatCurrency}`
                    : `-- ${fiatCurrency}`}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyWallet}
                className="h-9 px-3 rounded-xl bg-[#0b1726] border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1.5 shrink-0"
              >
                {copiedWallet ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Copiar 0x</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Lista das 4 Moedas BEP20 */}
          <div className="grid grid-cols-1 gap-2.5">
            {balances.map((item) => {
              const paused = !item.isActiveOnChain;
              return (
                <div
                  key={item.symbol}
                  className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                    paused
                      ? "bg-[#080d16] border-rose-500/30 opacity-75"
                      : item.hasLiquidity
                      ? "bg-[#07111e] border-emerald-500/40"
                      : "bg-[#07111e] border-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.icon}
                      alt={item.label}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          "/crypto/usdt2.png";
                      }}
                      className="w-9 h-9 rounded-full object-contain bg-black/50 p-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-white">
                          {item.label}
                        </span>
                        {paused ? (
                          <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400">
                            <PauseCircle className="w-2.5 h-2.5" />
                            Pausada
                          </span>
                        ) : item.hasLiquidity ? (
                          <span className="inline-flex items-center gap-1 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Disponível
                          </span>
                        ) : (
                          <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            0.00
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-mono font-black text-emerald-300 truncate">
                        {item.balance.toLocaleString("en-US", {
                          minimumFractionDigits: item.decimalsDisplay,
                          maximumFractionDigits: item.decimalsDisplay,
                        })}{" "}
                        {item.symbol}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-slate-200">
                      ${item.valueUsd.toFixed(2)}
                    </div>
                    <div className="text-[11px] font-black text-amber-300">
                      {loadingRates
                        ? "..."
                        : fiatPerUsd > 0
                        ? `${item.valueLocal.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} ${fiatCurrency}`
                        : `-- ${fiatCurrency}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        !searching &&
        !error && (
          <div className="bg-[#07111e] border border-dashed border-slate-800 rounded-3xl p-8 text-center space-y-2">
            <Wallet className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs font-bold text-white">
              Consulte a Liquidez do Agente
            </p>
            <p className="text-[11px] text-slate-400">
              Escolha a sua moeda local, cole o ID do Agente ou escaneie o QR
              Code para conferir o saldo disponível em eDollar, USDT, eCoin e
              BNB.
            </p>
          </div>
        )
      )}
    </div>
  );
}
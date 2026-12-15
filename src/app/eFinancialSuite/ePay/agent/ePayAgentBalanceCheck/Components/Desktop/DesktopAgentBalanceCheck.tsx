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
  ExternalLink,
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

export default function DesktopAgentBalanceCheck(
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
    lastUpdated,
    handleSearch,
    handleQrScanned,
    handleCopyWallet,
    handleRefreshBalances,
  } = props;

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020813] text-slate-100 pt-24 lg:pt-28 px-8 pb-12"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Cabeçalho */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/80 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/eFinancialSuite/ePay/agent"
              className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-400" />
              <span>Voltar ao Portal Agente</span>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Verificador On-Chain de Liquidez BEP-20
                </span>
              </div>
              <h1 className="text-lg font-black text-white">
                CONSULTA DE SALDO E LIQUIDEZ DO AGENTE ePay
              </h1>
            </div>
          </div>

          {/* Seletor Dinâmico de Moeda Local */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-[#040b14] border border-slate-800 rounded-xl px-3 py-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Moeda Local:
              </span>
              <CurrencyDropdown
                value={fiatCurrency}
                onChange={setFiatCurrency}
              />
              <span className="text-[11px] font-mono font-bold text-amber-300">
                {loadingRates
                  ? "..."
                  : fiatPerUsd > 0
                  ? `1 USD = ${fiatPerUsd.toFixed(2)} ${fiatCurrency}`
                  : fiatCurrency}
              </span>
            </div>

            <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-bold text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>BSC Live</span>
            </div>
          </div>
        </div>

        {/* Caixa de Pesquisa por ID do Agente, Endereço 0x ou QR Code */}
        <div className="bg-[#07111e] border border-slate-800/90 rounded-3xl p-6 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black uppercase tracking-wider text-slate-300">
              Cole o ID do Agente (ex: CRYPTO), endereço 0x... ou escaneie o QR
              Code
            </label>
            <button
              type="button"
              onClick={() => setShowScanner((prev) => !prev)}
              className="h-9 px-3.5 rounded-xl bg-[#0b1726] hover:border-emerald-500/50 border border-slate-700 text-xs font-bold text-emerald-300 flex items-center gap-2 transition cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>
                {showScanner ? "Fechar Leitor QR" : "Escanear QR Code"}
              </span>
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSearch();
            }}
            className="flex gap-3"
          >
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Digite o ID do Agente (ex: CRYPTO) ou cole a carteira 0x..."
              className="flex-1 h-12 px-4 rounded-xl bg-[#040b14] border border-slate-800 text-sm font-mono text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!queryInput.trim() || searching}
              className="h-12 px-7 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition shadow-lg cursor-pointer disabled:opacity-40"
            >
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{searching ? "Consultando..." : "Buscar Liquidez"}</span>
            </button>
          </form>

          {showScanner && (
            <div className="pt-2">
              <ReferralQRScanner onScan={handleQrScanned} />
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Resultado da Consulta */}
        {resolvedAgent && (
          <div className="space-y-5">
            {/* Cartão de Identidade do Agente + Resumo Total */}
            <div className="bg-gradient-to-r from-[#071724] to-[#081f1b] border border-emerald-500/35 rounded-3xl p-6 flex items-center justify-between gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-xs font-mono font-black text-amber-300">
                    ID: {resolvedAgent.agentId}
                  </span>
                  {resolvedAgent.isRegisteredAgent && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[11px] font-black text-emerald-300">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Agente Verificado ePay
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-black text-white">
                  {resolvedAgent.tradingName}
                </h2>

                {(resolvedAgent.city || resolvedAgent.province) && (
                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {resolvedAgent.city}
                      {resolvedAgent.province
                        ? ` • ${resolvedAgent.province}`
                        : ""}
                    </span>
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs font-mono text-emerald-400">
                    {resolvedAgent.walletAddress}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWallet}
                    className="p-1.5 rounded-lg bg-[#040b14] border border-slate-800 text-slate-300 hover:text-emerald-400 cursor-pointer"
                    title="Copiar endereço"
                  >
                    {copiedWallet ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={`https://bscscan.com/address/${resolvedAgent.walletAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-[#040b14] border border-slate-800 text-slate-300 hover:text-amber-300"
                    title="Ver no BscScan"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Resumo Total de Liquidez */}
              <div className="text-right space-y-1 bg-[#040b14]/80 border border-slate-800 rounded-2xl px-6 py-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  Liquidez Total Disponível (4 Moedas)
                </span>
                <div className="text-2xl font-black text-emerald-400">
                  $
                  {totalLiquidityUsd.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  USD
                </div>
                <div className="text-sm font-bold text-amber-300">
                  {loadingRates
                    ? "Calculando câmbio..."
                    : fiatPerUsd > 0
                    ? `≈ ${totalLiquidityLocal.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ${fiatCurrency}`
                    : `-- ${fiatCurrency}`}
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  {lastUpdated && (
                    <span className="text-[10px] text-slate-500">
                      Atualizado às {lastUpdated}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleRefreshBalances()}
                    disabled={searching}
                    className="text-[10px] font-bold text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${searching ? "animate-spin" : ""}`}
                    />
                    <span>Atualizar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Grid das 4 Moedas BEP20 */}
            <div className="grid grid-cols-4 gap-4">
              {balances.map((item) => {
                const paused = !item.isActiveOnChain;
                return (
                  <div
                    key={item.symbol}
                    className={`rounded-3xl border p-5 flex flex-col justify-between space-y-4 transition-all ${
                      paused
                        ? "bg-[#080d16] border-rose-500/30 opacity-75"
                        : item.hasLiquidity
                        ? "bg-[#07111e] border-emerald-500/40 shadow-lg shadow-emerald-950/30"
                        : "bg-[#07111e] border-slate-800/90"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.icon}
                          alt={item.label}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/crypto/usdt2.png";
                          }}
                          className="w-9 h-9 rounded-full object-contain bg-black/50 p-1 border border-slate-800"
                        />
                        <div>
                          <div className="text-sm font-black text-white">
                            {item.label}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            BEP-20
                          </div>
                        </div>
                      </div>

                      {paused ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400">
                          <PauseCircle className="w-2.5 h-2.5" />
                          Pausada
                        </span>
                      ) : item.hasLiquidity ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Disponível
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                          Sem Saldo
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-400">
                        Saldo na Carteira
                      </div>
                      <div className="text-xl font-mono font-black text-white truncate">
                        {item.balance.toLocaleString("en-US", {
                          minimumFractionDigits: item.decimalsDisplay,
                          maximumFractionDigits: item.decimalsDisplay,
                        })}{" "}
                        <span className="text-xs text-emerald-400">
                          {item.symbol}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Equivalente USD:</span>
                        <span className="font-bold text-slate-200">
                          ${item.valueUsd.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          Moeda Local ({fiatCurrency}):
                        </span>
                        <span className="font-black text-amber-300">
                          {loadingRates
                            ? "..."
                            : fiatPerUsd > 0
                            ? `${item.valueLocal.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })} ${fiatCurrency}`
                            : `-- ${fiatCurrency}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!resolvedAgent && !searching && !error && (
          <div className="bg-[#07111e] border border-dashed border-slate-800 rounded-3xl p-12 text-center space-y-3">
            <Wallet className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-sm font-black text-white">
              Verifique a Liquidez Antes de Operar
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Selecione a sua <strong>moeda local</strong> acima, insira o{" "}
              <strong>ID do Agente</strong> (ex:{" "}
              <span className="text-amber-300 font-mono">CRYPTO</span>), leia o{" "}
              <strong>QR Code</strong> ou cole o endereço{" "}
              <span className="text-emerald-400 font-mono">0x...</span> para ver
              instantaneamente os saldos reais de{" "}
              <strong>eDollar, USDT, eCoin e BNB</strong> na rede BEP20.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
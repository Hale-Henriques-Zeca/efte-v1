"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createPublicClient, fallback, http, isAddress } from "viem";
import { bsc } from "wagmi/chains";
import { createClient } from "@supabase/supabase-js";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import ReferralQRScanner from "@/components/EdenKingDomReferralSystem/ReferralQRScanner";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  PauseCircle,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const REFERRAL_CODE_REGISTRY_ADDRESS =
  "0xA9C50af92A1deBE4Ba433c63876bC0901cF6cE54" as `0x${string}`;

const bscReader = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

// Filtra apenas moedas Fiat da lista oficial
const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export default function AgentClientDepositPage() {
  const { address, isConnected } = useAccount();
  const {
    executeAgentDepositToClient,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    isPending,
    stepStatus,
  } = useEpayAgentSystem();

  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [selectedAsset, setSelectedAsset] = useState<EpayAssetSymbol>("EUSD");
  const [clientCode, setClientCode] = useState("");
  const [clientWallet, setClientWallet] = useState("");
  const [resolvingCode, setResolvingCode] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [localAmount, setLocalAmount] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  // Se a moeda atualmente selecionada estiver pausada on-chain, alterna automaticamente para a primeira moeda ativa
  useEffect(() => {
    if (loadingTokenStatuses) return;
    if (!tokenStatuses[selectedAsset]) {
      const order: EpayAssetSymbol[] = ["EUSD", "USDT", "ECOIN", "BNB"];
      const firstActive = order.find((sym) => tokenStatuses[sym]);
      if (firstActive) {
        setSelectedAsset(firstActive);
      }
    }
  }, [tokenStatuses, loadingTokenStatuses, selectedAsset]);

  const isSelectedAssetEnabled = tokenStatuses[selectedAsset];
  const anyAssetEnabled = Object.values(tokenStatuses).some(Boolean);

  const selectedCurrencyMeta = useMemo(
    () =>
      FIAT_CURRENCIES.find((c) => c.code === fiatCurrency) ||
      FIAT_CURRENCIES[0],
    [fiatCurrency]
  );

  // Cotação ao vivo do ativo selecionado em USD
  const assetPriceUsd = useMemo(() => {
    if (selectedAsset === "EUSD") return eusdPriceUsd; // 1.00 USD fixo
    if (selectedAsset === "USDT") return usdtPriceUsd; // Preço de mercado USDT
    if (selectedAsset === "ECOIN") return ecoinPriceUsd; // CorporateSwap / PancakeSwap
    return bnbPriceUsd; // BNB de mercado
  }, [selectedAsset, eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd]);

  const parsedLocal = Number(localAmount) || 0;
  const usdEquivalent = fiatPerUsd > 0 ? parsedLocal / fiatPerUsd : 0;
  const cryptoGross = assetPriceUsd > 0 ? usdEquivalent / assetPriceUsd : 0;
  const clientNetCrypto = cryptoGross * 0.9; // 90% vai direto ao cliente
  const agentCommissionUsd = usdEquivalent * 0.05; // 5% creditado ao agente

  // Consulta direta on-chain no ReferralCodeRegistry via RPCs públicos BSC
  const queryCodeOnChain = async (codeToLookup: string): Promise<string> => {
    try {
      const owner = await bscReader.readContract({
        address: REFERRAL_CODE_REGISTRY_ADDRESS,
        abi: referralCodeRegistryAbi,
        functionName: "resolveCode",
        args: [codeToLookup],
      });
      return owner as string;
    } catch {
      return ZERO_ADDRESS;
    }
  };

  // Resolve Código / ID do Cliente (On-chain ReferralCodeRegistry -> fallback Supabase)
  const handleResolveClientCode = async () => {
    const rawCode = clientCode.trim();
    if (!rawCode) return;

    setErrorMsg(null);
    setResolvingCode(true);

    try {
      if (isAddress(rawCode)) {
        setClientWallet(rawCode);
        return;
      }

      let owner = await queryCodeOnChain(rawCode);
      if (!owner || owner === ZERO_ADDRESS) {
        owner = await queryCodeOnChain(rawCode.toUpperCase());
      }
      if (!owner || owner === ZERO_ADDRESS) {
        owner = await queryCodeOnChain(rawCode.toLowerCase());
      }

      if (owner && owner !== ZERO_ADDRESS && isAddress(owner)) {
        setClientWallet(owner);
        return;
      }

      const { data: userRow } = await supabase
        .from("epay_agents")
        .select("wallet_address")
        .ilike("agent_id", rawCode)
        .maybeSingle();

      if (userRow?.wallet_address && isAddress(userRow.wallet_address)) {
        setClientWallet(userRow.wallet_address);
        return;
      }

      setErrorMsg(
        "Código / ID do cliente não encontrado on-chain nem no diretório ePay."
      );
    } catch (err) {
      console.error("Erro ao buscar código do cliente:", err);
      setErrorMsg("Erro ao consultar o código do cliente na blockchain.");
    } finally {
      setResolvingCode(false);
    }
  };

  // Trata leitura do QR Code
  const handleQrScanned = async (scannedValue: string) => {
    setShowScanner(false);
    setErrorMsg(null);

    const clean = scannedValue.trim();
    if (isAddress(clean)) {
      setClientWallet(clean);
      return;
    }

    try {
      const url = new URL(clean);
      const refParam = url.searchParams.get("ref");
      const codeParam = url.searchParams.get("code");

      if (refParam && isAddress(refParam)) {
        setClientWallet(refParam);
        return;
      }
      if (codeParam) {
        setClientCode(codeParam.toUpperCase());
        const resolved = await queryCodeOnChain(codeParam.toUpperCase());
        if (resolved && resolved !== ZERO_ADDRESS && isAddress(resolved)) {
          setClientWallet(resolved);
          return;
        }
      }
    } catch {
      setClientCode(clean.toUpperCase());
      const resolved = await queryCodeOnChain(clean.toUpperCase());
      if (resolved && resolved !== ZERO_ADDRESS && isAddress(resolved)) {
        setClientWallet(resolved);
        return;
      }
    }

    setErrorMsg("QR Code lido, mas não contém um endereço 0x ou código válido.");
  };

  const handleConfirmAgentDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setTxHash(null);

    try {
      if (!isConnected || !address) {
        throw new Error("Conecte a carteira do Agente para executar o depósito.");
      }

      if (!isSelectedAssetEnabled) {
        throw new Error(
          `A moeda ${selectedAsset} está pausada no contrato EPayAgentSystem. Selecione outra moeda ativa.`
        );
      }

      const targetWallet = clientWallet.trim();
      if (!isAddress(targetWallet)) {
        throw new Error(
          "Busque o código do cliente, escaneie o QR Code ou insira a carteira 0x... válida."
        );
      }

      if (cryptoGross <= 0) {
        throw new Error("Informe um valor válido em moeda local.");
      }

      const res = await executeAgentDepositToClient({
        clientAddress: targetWallet as `0x${string}`,
        asset: selectedAsset,
        usdAmount: cryptoGross.toFixed(6),
      });

      setTxHash(res.hash);
      setLocalAmount("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao processar depósito on-chain."
      );
    }
  };

  const destinationAssets = [
    {
      id: "EUSD" as const,
      label: "eDollar",
      sub: `$${eusdPriceUsd.toFixed(2)}`,
      icon: "/crypto/edollar.png",
      enabled: tokenStatuses.EUSD,
    },
    {
      id: "USDT" as const,
      label: "USDT",
      sub: `$${usdtPriceUsd.toFixed(4)}`,
      icon: "/crypto/usdt2.png",
      enabled: tokenStatuses.USDT,
    },
    {
      id: "ECOIN" as const,
      label: "eCoin",
      sub: `$${ecoinPriceUsd.toFixed(6)}`,
      icon: "/crypto/ecoin1.png",
      enabled: tokenStatuses.ECOIN,
    },
    {
      id: "BNB" as const,
      label: "BNB",
      sub: `$${bnbPriceUsd.toFixed(2)}`,
      icon: "/crypto/bnb.png",
      enabled: tokenStatuses.BNB,
    },
  ];

  const activeCount = destinationAssets.filter((a) => a.enabled).length;

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-2xl mb-6 flex items-center justify-between">
        <Link
          href="/financial-suite/ePay/agent/register"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Escritório do Agente</span>
        </Link>
        <ConnectButton showBalance={false} />
      </div>

      <form
        onSubmit={handleConfirmAgentDeposit}
        className="w-full max-w-2xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-10 shadow-2xl space-y-6"
      >
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 ml-1">
              EPAY AGENT GATEWAY • CASH-IN AUTÔNOMO
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white">
            DEPÓSITO PARA O CLIENTE
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Receba em moeda local do cliente e envie ativos digitais diretamente da sua carteira de Agente com liquidação instantânea na Binance Smart Chain (BSC).
          </p>
        </div>

        {/* Moeda Local + 4 Moedas de Destino com Status On-Chain */}
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              • MOEDA LOCAL ({selectedCurrencyMeta?.name})
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <CurrencyDropdown
                value={fiatCurrency}
                onChange={setFiatCurrency}
              />
              <span className="text-xs font-bold text-slate-400">
                {loadingRates
                  ? "Atualizando câmbio..."
                  : `1 USD = ${fiatPerUsd.toFixed(2)} ${fiatCurrency}`}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                MOEDA DE DESTINO (STATUS ON-CHAIN)
              </label>

              <button
                type="button"
                onClick={refreshTokenStatuses}
                className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-emerald-400 transition-colors"
                title="Atualizar status das moedas no contrato EPayAgentSystem"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    loadingTokenStatuses
                      ? "bg-amber-400 animate-pulse"
                      : anyAssetEnabled
                      ? "bg-emerald-400"
                      : "bg-rose-500"
                  }`}
                />
                <span>
                  {loadingTokenStatuses
                    ? "Lendo contrato..."
                    : `${activeCount}/4 Ativas na BSC`}
                </span>
                <RefreshCw
                  className={`w-3 h-3 ${
                    loadingTokenStatuses ? "animate-spin" : ""
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {destinationAssets.map((item) => {
                const active = selectedAsset === item.id;
                const paused = !item.enabled;

                return (
                  <button
                    type="button"
                    key={item.id}
                    disabled={paused}
                    onClick={() => {
                      if (paused) return;
                      setErrorMsg(null);
                      setSelectedAsset(item.id);
                    }}
                    className={`relative h-20 px-3 pt-2 pb-2 rounded-xl border flex flex-col justify-between text-left transition-all ${
                      paused
                        ? "bg-[#080d16] border-rose-500/30 text-slate-500 opacity-65 cursor-not-allowed"
                        : active
                        ? "bg-emerald-500/15 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-950/50"
                        : "bg-[#0b1726] border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {/* Badge de Status On-Chain */}
                    <div className="w-full flex items-center justify-between">
                      {paused ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400">
                          <PauseCircle className="w-2.5 h-2.5" />
                          Pausada
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Ativa
                        </span>
                      )}
                    </div>

                    {/* Ícone + Nome + Preço */}
                    <div className="flex items-center gap-2 min-w-0 w-full">
                      <img
                        src={item.icon}
                        alt={item.label}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "/crypto/usdt2.png";
                        }}
                        className={`w-6 h-6 rounded-full object-contain shrink-0 bg-black/40 p-0.5 ${
                          paused ? "grayscale" : ""
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">
                          {item.label}
                        </div>
                        <div className="text-[10px] opacity-80 truncate">
                          {item.sub}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {!loadingTokenStatuses && !anyAssetEnabled && (
              <div className="mt-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>
                  Todas as moedas estão temporariamente pausadas no contrato EPayAgentSystem. Aguarde a reativação pelo administrador.
                </span>
              </div>
            )}

            {!loadingTokenStatuses &&
              anyAssetEnabled &&
              !isSelectedAssetEnabled && (
                <div className="mt-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs font-bold text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>
                    A moeda {selectedAsset} encontra-se pausada on-chain. Escolha uma moeda marcada como ATIVA para continuar.
                  </span>
                </div>
              )}
          </div>
        </div>

        {/* Busca por Código On-Chain + Carteira 0x + Scanner QR Code / Upload */}
        <div className="space-y-3 rounded-2xl bg-[#040b14] border border-slate-800/80 p-4">
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
            IDENTIFICAÇÃO DO CLIENTE EPAY (CÓDIGO ON-CHAIN, QR CODE OU CARTEIRA)
          </label>

          <div className="flex gap-2">
            <input
              type="text"
              value={clientCode}
              onChange={(e) => setClientCode(e.target.value.toUpperCase())}
              placeholder="Código / ID do Cliente (Ex: CRYPTO)"
              className="flex-1 h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              disabled={!clientCode.trim() || resolvingCode}
              onClick={handleResolveClientCode}
              className="px-4 h-11 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black transition-all flex items-center gap-1.5 disabled:opacity-40 shrink-0"
            >
              {resolvingCode ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
              <span>Buscar</span>
            </button>
          </div>

          <input
            type="text"
            value={clientWallet}
            onChange={(e) => setClientWallet(e.target.value)}
            placeholder="Endereço da carteira do cliente 0x..."
            className="w-full h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-emerald-300 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />

          <button
            type="button"
            onClick={() => setShowScanner((prev) => !prev)}
            className="w-full h-10 rounded-xl border border-slate-700/80 bg-[#0b1726] hover:border-emerald-500/50 text-xs font-bold text-slate-300 hover:text-emerald-300 transition-all flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4 text-emerald-400" />
            <span>
              {showScanner
                ? "Fechar Leitor QR Code"
                : "Escanear QR Code ou Fazer Upload da Imagem"}
            </span>
          </button>

          {showScanner && (
            <div className="pt-2">
              <ReferralQRScanner onScan={handleQrScanned} />
            </div>
          )}
        </div>

        {/* Valor em Moeda Local */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
            VALOR RECEBIDO EM MOEDA LOCAL ({fiatCurrency})
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              min="0"
              value={localAmount}
              onChange={(e) => setLocalAmount(e.target.value)}
              placeholder="Ex: 630"
              className="w-full h-12 px-4 pr-16 rounded-xl bg-[#0b1726] border border-slate-800 text-base font-black text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
              {fiatCurrency}
            </span>
          </div>
        </div>

        {/* Conversão em Tempo Real */}
        <div className="rounded-2xl bg-[#040b14] border border-slate-800/80 p-4">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3">
            <span>CONVERSÃO EM TEMPO REAL & LIQUIDAÇÃO</span>
            <span className="text-amber-400">
              1 {selectedAsset} = $
              {assetPriceUsd.toFixed(
                selectedAsset === "ECOIN"
                  ? 7
                  : selectedAsset === "USDT"
                  ? 4
                  : 2
              )}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-[#091524]">
              <div className="text-[10px] text-slate-400">Moeda Local</div>
              <div className="text-sm font-black text-white mt-0.5">
                {parsedLocal.toFixed(2)} {fiatCurrency}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#091524]">
              <div className="text-[10px] text-slate-400">USD Equivalent</div>
              <div className="text-sm font-black text-amber-400 mt-0.5">
                ${usdEquivalent.toFixed(2)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#091524]">
              <div className="text-[10px] text-slate-400">
                Cliente Recebe (90%)
              </div>
              <div className="text-sm font-black text-emerald-400 mt-0.5">
                {clientNetCrypto.toFixed(selectedAsset === "ECOIN" ? 2 : 4)}{" "}
                {selectedAsset}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/70 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Sua comissão creditada (5%):
            </span>
            <span className="font-black text-emerald-400">
              +${agentCommissionUsd.toFixed(4)} USD
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300">
            {errorMsg}
          </div>
        )}

        {txHash && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Depósito ao cliente liquidado on-chain!</span>
            </div>
            <a
              href={`https://bscscan.com/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline font-black"
            >
              <span>BscScan</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <button
          type="submit"
          disabled={
            isPending ||
            !isConnected ||
            !anyAssetEnabled ||
            !isSelectedAssetEnabled
          }
          className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{stepStatus || "Processando transação..."}</span>
            </>
          ) : !anyAssetEnabled ? (
            <span>Depósitos Temporariamente Pausados</span>
          ) : !isSelectedAssetEnabled ? (
            <span>Moeda {selectedAsset} Pausada On-Chain</span>
          ) : (
            <span>Confirmar Depósito para o Cliente</span>
          )}
        </button>
      </form>
    </main>
  );
}
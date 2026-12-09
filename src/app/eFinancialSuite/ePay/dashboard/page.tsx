"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount, useBalance, useReadContracts } from "wagmi";
import { bsc } from "wagmi/chains";
import { formatUnits } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createClient } from "@supabase/supabase-js";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import { EPAY_TOKENS } from "@/lib/contracts/ePayHubContracts";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Fingerprint,
  History,
  Layers,
  Loader2,
  MapPin,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const erc20BalanceAbi = [
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

type UnifiedTransaction = {
  id: string;
  type: "CASH_IN" | "CASH_OUT" | "P2P_TRANSFER" | "MERCHANT_PAY";
  rail: "DATABASE" | "ONCHAIN";
  asset: string;
  amount: number;
  status: string;
  counterparty?: string;
  created_at: string;
};

export default function EpayGeneralDashboardPage() {
  const { address, isConnected } = useAccount();

  // Identificador da conta (Carteira conectada ou ID/Email/Telefone da conta ePay)
  const [accountIdentifier, setAccountIdentifier] = useState("");
  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [copiedId, setCopiedId] = useState(false);

  // Estado da Conta Database (ePay Geral — Saldo Fiat & Histórico Unificado)
  const [dbFiatBalanceUsd, setDbFiatBalanceUsd] = useState<number>(0);
  const [dbAccountId, setDbAccountId] = useState<string>("");
  const [kycVerified, setKycVerified] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<UnifiedTransaction[]>([]);
  const [loadingDb, setLoadingDb] = useState<boolean>(false);

  // Transferência Rápida Interna ePay (Database P2P sem taxa de gás)
  const [showQuickSend, setShowQuickSend] = useState(false);
  const [recipientId, setRecipientId] = useState("");
  const [sendAmountLocal, setSendAmountLocal] = useState("");
  const [sendingP2P, setSendingP2P] = useState(false);
  const [p2pFeedback, setP2pFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  // Leitura dos saldos On-Chain BSC (quando carteira conectada)
  const { data: bnbBalanceData, refetch: refetchBnb } = useBalance({
    address,
    chainId: bsc.id,
    query: { enabled: Boolean(address) },
  });

  const { data: tokenReads, refetch: refetchTokens } = useReadContracts({
    contracts: address
      ? [
          {
            address: EPAY_TOKENS.EUSD,
            abi: erc20BalanceAbi,
            functionName: "balanceOf",
            args: [address],
            chainId: bsc.id,
          },
          {
            address: EPAY_TOKENS.USDT,
            abi: erc20BalanceAbi,
            functionName: "balanceOf",
            args: [address],
            chainId: bsc.id,
          },
          {
            address: EPAY_TOKENS.ECOIN,
            abi: erc20BalanceAbi,
            functionName: "balanceOf",
            args: [address],
            chainId: bsc.id,
          },
        ]
      : [],
    query: { enabled: Boolean(address), refetchInterval: 15_000 },
  });

  const eusdBalance =
    tokenReads?.[0]?.status === "success"
      ? Number(formatUnits(tokenReads[0].result as bigint, 18))
      : 0;
  const usdtBalance =
    tokenReads?.[1]?.status === "success"
      ? Number(formatUnits(tokenReads[1].result as bigint, 18))
      : 0;
  const ecoinBalance =
    tokenReads?.[2]?.status === "success"
      ? Number(formatUnits(tokenReads[2].result as bigint, 18))
      : 0;
  const bnbBalance = bnbBalanceData
    ? Number(formatUnits(bnbBalanceData.value, 18))
    : 0;

  // Valor total On-Chain em USD
  const onChainTotalUsd = useMemo(() => {
    return (
      eusdBalance * eusdPriceUsd +
      usdtBalance * usdtPriceUsd +
      ecoinBalance * ecoinPriceUsd +
      bnbBalance * bnbPriceUsd
    );
  }, [
    eusdBalance,
    eusdPriceUsd,
    usdtBalance,
    usdtPriceUsd,
    ecoinBalance,
    ecoinPriceUsd,
    bnbBalance,
    bnbPriceUsd,
  ]);

  // Património Global Híbrido (Conta Database ePay + Carteira On-Chain)
  const combinedTotalUsd = dbFiatBalanceUsd + onChainTotalUsd;
  const combinedTotalLocal = combinedTotalUsd * fiatPerUsd;

  const activeAccountKey = useMemo(() => {
    if (address) return address.toLowerCase();
    return accountIdentifier.trim().toLowerCase();
  }, [address, accountIdentifier]);

  // Carrega dados da conta Database ePay (saldos internos + histórico)
  const loadDatabaseAccount = useCallback(async () => {
    if (!activeAccountKey) {
      setDbFiatBalanceUsd(0);
      setDbAccountId("");
      setKycVerified(false);
      setTransactions([]);
      return;
    }

    setLoadingDb(true);
    try {
      // 1. Consulta conta geral ePay (epay_accounts)
      const { data: accountRow } = await supabase
        .from("epay_accounts")
        .select("account_id, fiat_balance_usd, kyc_verified")
        .or(
          `wallet_address.ilike.${activeAccountKey},account_id.ilike.${activeAccountKey}`
        )
        .maybeSingle();

      if (accountRow) {
        setDbFiatBalanceUsd(Number(accountRow.fiat_balance_usd) || 0);
        setDbAccountId(accountRow.account_id || "");
        setKycVerified(Boolean(accountRow.kyc_verified));
      } else {
        // Fallback para perfil existente em epay_agents caso ainda não tenha epay_accounts
        const { data: agentRow } = await supabase
          .from("epay_agents")
          .select("agent_id, kyc_verified")
          .ilike("wallet_address", activeAccountKey)
          .maybeSingle();

        setDbAccountId(
          agentRow?.agent_id ||
            `EPAY-${activeAccountKey.slice(2, 8).toUpperCase()}`
        );
        setKycVerified(Boolean(agentRow?.kyc_verified));
      }

      // 2. Consulta extrato unificado (epay_transactions)
      const { data: txRows } = await supabase
        .from("epay_transactions")
        .select("id, type, rail, asset, amount, status, counterparty, created_at")
        .or(
          `sender_key.ilike.${activeAccountKey},receiver_key.ilike.${activeAccountKey}`
        )
        .order("created_at", { ascending: false })
        .limit(10);

      if (txRows && Array.isArray(txRows)) {
        setTransactions(txRows as UnifiedTransaction[]);
      }
    } catch {
      // Mantém estado resiliente caso as tabelas ainda estejam sendo provisionadas
    } finally {
      setLoadingDb(false);
    }
  }, [activeAccountKey]);

  useEffect(() => {
    loadDatabaseAccount();
  }, [loadDatabaseAccount]);

  const handleSyncAll = async () => {
    await Promise.all([
      loadDatabaseAccount(),
      address ? refetchBnb() : Promise.resolve(),
      address ? refetchTokens() : Promise.resolve(),
    ]);
  };

  const handleCopyAccountId = () => {
    const idToCopy = dbAccountId || address || "";
    if (!idToCopy) return;
    navigator.clipboard.writeText(idToCopy);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Envio Instantâneo P2P via Database ePay (Sem gás, instantâneo entre contas ePay)
  const handleInternalP2PSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setP2pFeedback(null);

    const target = recipientId.trim();
    const amountLocalNum = Number(sendAmountLocal);

    if (!activeAccountKey) {
      setP2pFeedback({
        type: "error",
        text: "Conecte sua carteira ou informe seu ID ePay para enviar.",
      });
      return;
    }
    if (!target) {
      setP2pFeedback({
        type: "error",
        text: "Informe o ID ePay, telefone ou carteira do destinatário.",
      });
      return;
    }
    if (!Number.isFinite(amountLocalNum) || amountLocalNum <= 0) {
      setP2pFeedback({
        type: "error",
        text: "Informe um valor válido para transferência.",
      });
      return;
    }

    const amountUsd = fiatPerUsd > 0 ? amountLocalNum / fiatPerUsd : 0;
    if (amountUsd > dbFiatBalanceUsd) {
      setP2pFeedback({
        type: "error",
        text: "Saldo Fiat insuficiente na conta digital ePay. Deposite via Agente ePay ou Crypto ATM.",
      });
      return;
    }

    setSendingP2P(true);
    try {
      const { error } = await supabase.rpc("epay_internal_transfer", {
        p_sender: activeAccountKey,
        p_receiver: target.toLowerCase(),
        p_amount_usd: amountUsd,
        p_local_currency: fiatCurrency,
        p_local_amount: amountLocalNum,
      });

      if (error) throw error;

      setSendAmountLocal("");
      setRecipientId("");
      setP2pFeedback({
        type: "success",
        text: `Transferência instantânea de ${amountLocalNum.toFixed(
          2
        )} ${fiatCurrency} enviada com sucesso!`,
      });
      await loadDatabaseAccount();
    } catch {
      setP2pFeedback({
        type: "error",
        text: "Não foi possível concluir a transferência interna agora. Verifique se o destinatário possui conta ePay ativa.",
      });
    } finally {
      setSendingP2P(false);
    }
  };

  const selectedCurrencyObj = useMemo(
    () => currencies.find((c) => c.code === fiatCurrency),
    [fiatCurrency]
  );

  const web3Assets = [
    {
      symbol: "E-USD",
      name: "eDollar",
      balance: eusdBalance,
      usdValue: eusdBalance * eusdPriceUsd,
      icon: "/crypto/edollar.png",
      decimals: 2,
    },
    {
      symbol: "USDT",
      name: "Tether USD",
      balance: usdtBalance,
      usdValue: usdtBalance * usdtPriceUsd,
      icon: "/crypto/usdt2.png",
      decimals: 2,
    },
    {
      symbol: "eCoin",
      name: "EdenKingDom Coin",
      balance: ecoinBalance,
      usdValue: ecoinBalance * ecoinPriceUsd,
      icon: "/crypto/ecoin1.png",
      decimals: 2,
    },
    {
      symbol: "BNB",
      name: "BNB Smart Chain",
      balance: bnbBalance,
      usdValue: bnbBalance * bnbPriceUsd,
      icon: "/crypto/bnb.png",
      decimals: 4,
    },
  ];

  const quickModules = [
    {
      title: "Agente ePay",
      sub: "Depósito & Levantamento",
      href: "/eFinancialSuite/ePay/agent/register",
      icon: Building2,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    },
    {
      title: "Merchant ePay",
      sub: "Pagar / Cobrar QR Code",
      href: "/eFinancialSuite/ePay/merchant",
      icon: Store,
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    },
    {
      title: "Crypto ATM",
      sub: "Conversão Fiat ↔ Cripto",
      href: "/eFinancialSuite/ePay/atm",
      icon: CreditCard,
      accent: "text-red-400 bg-red-500/10 border-red-500/30",
    },
    {
      title: "Encontrar Agente",
      sub: "Rede Presencial Próxima",
      href: "/eFinancialSuite/ePay/find-agent",
      icon: MapPin,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    },
    {
      title: "Web3 ID",
      sub: "Passaporte ePay",
      href: "/eFinancialSuite/ePay/identity",
      icon: Fingerprint,
      accent: "text-orange-400 bg-orange-500/10 border-orange-500/30",
    },
    {
      title: "KYC Center",
      sub: kycVerified ? "Conta Verificada" : "Aumentar Limites",
      href: "/eFinancialSuite/ePay/kyc",
      icon: ShieldCheck,
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
    },
  ];

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      {/* BARRA SUPERIOR */}
      <div className="w-full max-w-6xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ePay Suite</span>
        </Link>

        <div className="flex items-center gap-3">
          <CurrencyDropdown value={fiatCurrency} onChange={setFiatCurrency} />
          <ConnectButton showBalance={false} />
        </div>
      </div>

      {/* CABEÇALHO & IDENTIDADE VISUAL EPAY SUITE */}
      <div className="w-full max-w-6xl mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-5 rounded-sm bg-red-500" />
              <span className="w-2 h-5 rounded-sm bg-amber-500" />
              <span className="w-2 h-5 rounded-sm bg-emerald-500" />
            </div>
            <span className="text-xs font-black tracking-widest uppercase text-amber-400">
              ePay Personal Dashboard • Conta Híbrida (Fiat + Web3)
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            Personal <span className="text-amber-400">Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Gerencie seu saldo em moeda local ({selectedCurrencyObj?.name || fiatCurrency}),
            transferências instantâneas e ativos digitais num só lugar.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncAll}
          disabled={loadingDb}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#07111e] hover:bg-slate-800 border border-slate-800 text-xs font-black text-emerald-300 transition-all cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loadingDb ? "animate-spin" : ""}`}
          />
          <span>Atualizar Saldos</span>
        </button>
      </div>

      {/* ACESSO POR ID / TELEFONE QUANDO CARTEIRA WEB3 NÃO ESTÁ CONECTADA */}
      {!isConnected && (
        <div className="w-full max-w-6xl mb-6 rounded-2xl bg-[#07111e] border border-amber-500/30 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-300">
            <strong className="text-amber-400">Modo Conta Digital ePay:</strong>{" "}
            Conecte sua carteira Web3 ou insira o seu <strong>ID ePay</strong>{" "}
            para consultar seu saldo Fiat e extrato da base de dados.
          </div>
          <div className="flex w-full sm:w-auto gap-2">
            <input
              type="text"
              value={accountIdentifier}
              onChange={(e) => setAccountIdentifier(e.target.value)}
              placeholder="Ex: EPAY-849201 ou 0x..."
              className="flex-1 sm:w-56 h-10 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={loadDatabaseAccount}
              className="px-4 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer"
            >
              Aceder
            </button>
          </div>
        </div>
      )}

      {/* CARTÃO DE PATRIMÓNIO CONSOLIDADO + AÇÕES RÁPIDAS */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#091526] via-[#07111e] to-[#040a12] border border-slate-800/90 p-6 sm:p-8 shadow-2xl flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                PATRIMÓNIO TOTAL CONSOLIDADO ({fiatCurrency})
              </span>
              <div className="text-3xl sm:text-5xl font-black text-white mt-1 tracking-tight">
                {combinedTotalLocal.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-lg sm:text-2xl text-amber-400">
                  {fiatCurrency}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-400 mt-1">
                ≈ ${combinedTotalUsd.toFixed(2)} USD{" "}
                {!loadingRates && (
                  <span className="text-slate-500">
                    • 1 USD = {fiatPerUsd.toFixed(2)} {fiatCurrency}
                  </span>
                )}
              </div>
            </div>

            {(dbAccountId || address) && (
              <button
                type="button"
                onClick={handleCopyAccountId}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 border border-slate-800 hover:border-amber-400/50 text-[11px] font-mono text-emerald-300 cursor-pointer"
                title="Copiar identificador da conta ePay"
              >
                <span>
                  {dbAccountId ||
                    `${address?.slice(0, 6)}...${address?.slice(-4)}`}
                </span>
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            )}
          </div>

          {/* Sub-saldos: Conta Fiat Database vs Carteira Web3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80">
              <div className="flex items-center justify-between text-[10px] font-black uppercase text-amber-400">
                <span>Conta Digital ePay (Database)</span>
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {(dbFiatBalanceUsd * fiatPerUsd).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                {fiatCurrency}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                ${dbFiatBalanceUsd.toFixed(2)} USD • Transferência P2P 0% gás
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/80">
              <div className="flex items-center justify-between text-[10px] font-black uppercase text-emerald-400">
                <span>Carteira Web3 (BSC On-Chain)</span>
                <Wallet className="w-3.5 h-3.5" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {(onChainTotalUsd * fiatPerUsd).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                {fiatCurrency}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                ${onChainTotalUsd.toFixed(2)} USD • Custódia própria 100%
              </div>
            </div>
          </div>

          {/* Botões de Operação Principal */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <Link
              href="/eFinancialSuite/ePay/agent/deposit"
              className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Depositar</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowQuickSend((prev) => !prev)}
              className="h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Enviar</span>
            </button>

            <Link
              href="/eFinancialSuite/ePay/agent/AgentWithdraw"
              className="h-11 rounded-xl bg-[#0b1726] hover:bg-slate-800 border border-slate-700 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
            >
              <ArrowUpRight className="w-4 h-4 text-red-400" />
              <span>Levantar</span>
            </Link>
          </div>
        </div>

        {/* Coluna Direita: Transferência P2P Rápida ou Ativos Web3 */}
        <div className="lg:col-span-5 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 shadow-2xl flex flex-col justify-between space-y-4">
          {showQuickSend ? (
            <form onSubmit={handleInternalP2PSend} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Envio Instantâneo ePay (Database P2P)
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuickSend(false)}
                  className="text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
                >
                  Ver Ativos
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                  ID ePay, Telefone ou Carteira Destino
                </label>
                <input
                  type="text"
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  placeholder="Ex: EPAY-901234 ou +25884..."
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                  Valor ({fiatCurrency})
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={sendAmountLocal}
                  onChange={(e) => setSendAmountLocal(e.target.value)}
                  placeholder="Ex: 500"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-sm font-black text-amber-400 focus:outline-none focus:border-amber-400"
                />
              </div>

              {p2pFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold border ${
                    p2pFeedback.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/40 text-rose-300"
                  }`}
                >
                  {p2pFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={sendingP2P}
                className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                {sendingP2P ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Confirmar Envio Instantâneo</span>
              </button>
            </form>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Portfólio Digital (BSC Mainnet)
                </span>
                <Link
                  href="/eFinancialSuite/ePay/merchant"
                  className="inline-flex items-center gap-1 text-[11px] font-black text-amber-400 hover:underline"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Receber QR</span>
                </Link>
              </div>

              <div className="space-y-2.5">
                {web3Assets.map((asset) => (
                  <div
                    key={asset.symbol}
                    className="p-3 rounded-2xl bg-[#040b14] border border-slate-800/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={asset.icon}
                        alt={asset.name}
                        className="w-8 h-8 rounded-full object-contain bg-black/40 p-0.5"
                      />
                      <div>
                        <div className="text-xs font-black text-white">
                          {asset.symbol}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {asset.name}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-black text-white">
                        {asset.balance.toFixed(asset.decimals)} {asset.symbol}
                      </div>
                      <div className="text-[10px] text-emerald-400">
                        ${asset.usdValue.toFixed(2)} USD
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ATALHOS RÁPIDOS DOS MÓDULOS EPAY SUITE */}
      <div className="w-full max-w-6xl mb-6">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
          SERVIÇOS INTEGRADOS EPAY SUITE
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="p-4 rounded-2xl bg-[#07111e] hover:bg-[#0b1726] border border-slate-800/90 hover:border-amber-400/40 transition-all flex flex-col justify-between gap-3 group"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${mod.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white group-hover:text-amber-400 transition-colors">
                    {mod.title}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {mod.sub}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* EXTRATO UNIFICADO (DATABASE + ON-CHAIN) */}
      <div className="w-full max-w-6xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
            <History className="w-4 h-4 text-emerald-400" />
            <span>Histórico Unificado de Transações</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Database ePay & BNB Smart Chain
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-[#040b14] border border-dashed border-slate-800">
            <p className="text-xs font-bold text-slate-400">
              Nenhuma movimentação registada ainda nesta conta.
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Realize um depósito via Agente ePay, compra no Crypto ATM ou
              transferência P2P para visualizar o extrato em tempo real.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                      tx.rail === "ONCHAIN"
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {tx.rail}
                  </span>
                  <div>
                    <div className="font-black text-white">{tx.type}</div>
                    <div className="text-[11px] text-slate-400">
                      {tx.counterparty
                        ? `Contraparte: ${tx.counterparty}`
                        : new Date(tx.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-emerald-400">
                    {Number(tx.amount).toFixed(2)} {tx.asset}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    {tx.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
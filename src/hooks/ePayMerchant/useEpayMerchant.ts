"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { parseUnits, formatUnits, isAddress } from "viem";
import {
  EPAY_MERCHANT_CONTRACTS,
  EPAY_MERCHANT_SYSTEM_ABI,
  EPAY_MERCHANT_PRIZE_POOL_ABI,
  EPAY_MERCHANT_COMMISSION_REGISTER_ABI,
  ERC20_MINIMAL_ABI,
} from "@/lib/contracts/epayMerchant";

export type MerchantTokenSymbol = "USDT" | "EUSD" | "ECOIN" | "BNB";

export interface MerchantPaymentHistoryItem {
  paymentId: bigint;
  client: string;
  merchant: string;
  token: string;
  tokenSymbol: MerchantTokenSymbol;
  payAmount: bigint;
  clientFee: bigint;
  totalClientDebited: bigint;
  merchantFee: bigint;
  merchantNetReceived: bigint;
  timestamp: number;
  referenceMemo: string;
}

export const TOKEN_META: Record<
  MerchantTokenSymbol,
  { address: `0x${string}`; decimals: number; label: string }
> = {
  USDT: { address: EPAY_MERCHANT_CONTRACTS.USDT, decimals: 18, label: "USDT (Tether)" },
  EUSD: { address: EPAY_MERCHANT_CONTRACTS.EUSD, decimals: 18, label: "eDollar (E-USD)" },
  ECOIN: { address: EPAY_MERCHANT_CONTRACTS.ECOIN, decimals: 18, label: "eCoin (ECOIN)" },
  BNB: { address: EPAY_MERCHANT_CONTRACTS.NATIVE_BNB, decimals: 18, label: "BNB (Smart Chain)" },
};

const FEE_DENOMINATOR = 1_000_000n;
const CLIENT_FEE_PPM = 500n;   // 0.05%
const MERCHANT_FEE_PPM = 1n;   // 0.0001%

export function resolveTokenSymbol(tokenAddress: string): MerchantTokenSymbol {
  const addr = tokenAddress.toLowerCase();
  if (addr === EPAY_MERCHANT_CONTRACTS.NATIVE_BNB.toLowerCase()) return "BNB";
  if (addr === EPAY_MERCHANT_CONTRACTS.USDT.toLowerCase()) return "USDT";
  if (addr === EPAY_MERCHANT_CONTRACTS.EUSD.toLowerCase()) return "EUSD";
  return "ECOIN";
}

export function useEpayMerchant() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [balances, setBalances] = useState<Record<MerchantTokenSymbol, bigint>>({
    USDT: 0n,
    EUSD: 0n,
    ECOIN: 0n,
    BNB: 0n,
  });

  const [isMerchant, setIsMerchant] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [boundLeader, setBoundLeader] = useState<string>(EPAY_MERCHANT_CONTRACTS.NATIVE_BNB);

  const [prizePending, setPrizePending] = useState<Record<MerchantTokenSymbol, bigint>>({
    USDT: 0n,
    EUSD: 0n,
    ECOIN: 0n,
    BNB: 0n,
  });
  const [userScores, setUserScores] = useState<Record<MerchantTokenSymbol, bigint>>({
    USDT: 0n,
    EUSD: 0n,
    ECOIN: 0n,
    BNB: 0n,
  });

  const [commissionBalances, setCommissionBalances] = useState<Record<MerchantTokenSymbol, bigint>>({
    USDT: 0n,
    EUSD: 0n,
    ECOIN: 0n,
    BNB: 0n,
  });

  const [clientHistory, setClientHistory] = useState<MerchantPaymentHistoryItem[]>([]);
  const [merchantHistory, setMerchantHistory] = useState<MerchantPaymentHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [txPending, setTxPending] = useState(false);

  const refreshAll = useCallback(async () => {
    if (!publicClient || !address) return;
    setLoading(true);
    try {
      const [bnbBal, usdtBal, eusdBal, ecoinBal] = await Promise.all([
        publicClient.getBalance({ address }),
        publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.USDT,
          abi: ERC20_MINIMAL_ABI,
          functionName: "balanceOf",
          args: [address],
        }).catch(() => 0n),
        publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.EUSD,
          abi: ERC20_MINIMAL_ABI,
          functionName: "balanceOf",
          args: [address],
        }).catch(() => 0n),
        publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.ECOIN,
          abi: ERC20_MINIMAL_ABI,
          functionName: "balanceOf",
          args: [address],
        }).catch(() => 0n),
      ]);

      setBalances({
        BNB: bnbBal,
        USDT: usdtBal as bigint,
        EUSD: eusdBal as bigint,
        ECOIN: ecoinBal as bigint,
      });

      if (EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM !== EPAY_MERCHANT_CONTRACTS.NATIVE_BNB) {
        const [registered, name, leader, rawClientHist, rawMerchantHist] = await Promise.all([
          publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "isRegisteredMerchant",
            args: [address],
          }).catch(() => false),
          publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "merchantBusinessName",
            args: [address],
          }).catch(() => ""),
          publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "merchantLeaderOf",
            args: [address],
          }).catch(() => EPAY_MERCHANT_CONTRACTS.NATIVE_BNB),
          publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "getClientPayments",
            args: [address, 0n, 50n],
          }).catch(() => []),
          publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "getMerchantPayments",
            args: [address, 0n, 50n],
          }).catch(() => []),
        ]);

        setIsMerchant(Boolean(registered));
        setBusinessName(String(name || ""));
        setBoundLeader(String(leader || EPAY_MERCHANT_CONTRACTS.NATIVE_BNB));

        const mapHistory = (list: any[]): MerchantPaymentHistoryItem[] =>
          list.map((item) => ({
            paymentId: BigInt(item.paymentId),
            client: item.client,
            merchant: item.merchant,
            token: item.token,
            tokenSymbol: resolveTokenSymbol(item.token),
            payAmount: BigInt(item.payAmount),
            clientFee: BigInt(item.clientFee),
            totalClientDebited: BigInt(item.totalClientDebited),
            merchantFee: BigInt(item.merchantFee),
            merchantNetReceived: BigInt(item.merchantNetReceived),
            timestamp: Number(item.timestamp),
            referenceMemo: item.referenceMemo || "",
          }));

        setClientHistory(mapHistory(rawClientHist as any[]));
        setMerchantHistory(mapHistory(rawMerchantHist as any[]));
      }

      if (EPAY_MERCHANT_CONTRACTS.PRIZE_POOL !== EPAY_MERCHANT_CONTRACTS.NATIVE_BNB) {
        const symbols: MerchantTokenSymbol[] = ["USDT", "EUSD", "ECOIN", "BNB"];
        const prizeResults = await Promise.all(
          symbols.map((sym) =>
            Promise.all([
              publicClient.readContract({
                address: EPAY_MERCHANT_CONTRACTS.PRIZE_POOL,
                abi: EPAY_MERCHANT_PRIZE_POOL_ABI,
                functionName: "pendingPrize",
                args: [address, TOKEN_META[sym].address],
              }).catch(() => 0n),
              publicClient.readContract({
                address: EPAY_MERCHANT_CONTRACTS.PRIZE_POOL,
                abi: EPAY_MERCHANT_PRIZE_POOL_ABI,
                functionName: "participantInfo",
                args: [address, TOKEN_META[sym].address],
              }).catch(() => [0n, 0n, 0n]),
            ])
          )
        );

        const nextPrizes: Record<MerchantTokenSymbol, bigint> = { USDT: 0n, EUSD: 0n, ECOIN: 0n, BNB: 0n };
        const nextScores: Record<MerchantTokenSymbol, bigint> = { USDT: 0n, EUSD: 0n, ECOIN: 0n, BNB: 0n };

        symbols.forEach((sym, i) => {
          nextPrizes[sym] = prizeResults[i][0] as bigint;
          const infoTuple = prizeResults[i][1] as [bigint, bigint, bigint];
          nextScores[sym] = infoTuple?.[0] ?? 0n;
        });

        setPrizePending(nextPrizes);
        setUserScores(nextScores);
      }

      if (EPAY_MERCHANT_CONTRACTS.COMMISSION_REGISTER !== EPAY_MERCHANT_CONTRACTS.NATIVE_BNB) {
        const commTuple = (await publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.COMMISSION_REGISTER,
          abi: EPAY_MERCHANT_COMMISSION_REGISTER_ABI,
          functionName: "getMerchantBalances",
          args: [
            address,
            EPAY_MERCHANT_CONTRACTS.USDT,
            EPAY_MERCHANT_CONTRACTS.EUSD,
            EPAY_MERCHANT_CONTRACTS.ECOIN,
          ],
        }).catch(() => [0n, 0n, 0n, 0n])) as [bigint, bigint, bigint, bigint];

        setCommissionBalances({
          USDT: commTuple[0] ?? 0n,
          EUSD: commTuple[1] ?? 0n,
          ECOIN: commTuple[2] ?? 0n,
          BNB: commTuple[3] ?? 0n,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [publicClient, address]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  /**
   * Simulador em tempo real para o input de pagamento ao comerciante:
   * - Lê o saldo na moeda escolhida
   * - Calcula 0.05% descontado do saldo restante
   * - Calcula quanto cabe no máximo (maxPayableAmount) para sobrar saldo para a taxa
   */
  const simulatePayment = useCallback(
    (symbol: MerchantTokenSymbol, rawAmountInput: string) => {
      const meta = TOKEN_META[symbol];
      const availableBalance = balances[symbol] ?? 0n;
      const maxPayableWei = (availableBalance * FEE_DENOMINATOR) / (FEE_DENOMINATOR + CLIENT_FEE_PPM);

      let payAmountWei = 0n;
      let parseError = false;
      try {
        if (rawAmountInput && Number(rawAmountInput) > 0) {
          payAmountWei = parseUnits(rawAmountInput, meta.decimals);
        }
      } catch {
        parseError = true;
      }

      const clientFeeWei = (payAmountWei * CLIENT_FEE_PPM) / FEE_DENOMINATOR; // 0.05%
      const totalRequiredWei = payAmountWei + clientFeeWei;
      const merchantFeeWei = (payAmountWei * MERCHANT_FEE_PPM) / FEE_DENOMINATOR; // 0.0001%
      const merchantNetReceivedWei = payAmountWei - merchantFeeWei; // 99.9999%

      const exceedsTotalWithFee = payAmountWei > 0n && totalRequiredWei > availableBalance;
      const remainingAfterWei =
        !exceedsTotalWithFee && availableBalance >= totalRequiredWei
          ? availableBalance - totalRequiredWei
          : 0n;

      return {
        availableBalanceWei: availableBalance,
        availableBalanceFormatted: formatUnits(availableBalance, meta.decimals),
        maxPayableWei,
        maxPayableFormatted: formatUnits(maxPayableWei, meta.decimals),
        payAmountWei,
        clientFeeWei,
        clientFeeFormatted: formatUnits(clientFeeWei, meta.decimals),
        totalRequiredWei,
        totalRequiredFormatted: formatUnits(totalRequiredWei, meta.decimals),
        merchantFeeWei,
        merchantFeeFormatted: formatUnits(merchantFeeWei, meta.decimals),
        merchantNetReceivedWei,
        merchantNetReceivedFormatted: formatUnits(merchantNetReceivedWei, meta.decimals),
        remainingAfterWei,
        remainingAfterFormatted: formatUnits(remainingAfterWei, meta.decimals),
        exceedsTotalWithFee,
        parseError,
        canSubmit: !parseError && payAmountWei > 0n && !exceedsTotalWithFee,
        warningMessage: exceedsTotalWithFee
          ? `Saldo insuficiente para cobrir a taxa de 0.05% no restante! Para pagar o comerciante e cobrir a taxa de serviço (${formatUnits(
              clientFeeWei,
              meta.decimals
            )} ${symbol}), o valor máximo permitido com o seu saldo atual é ${Number(
              formatUnits(maxPayableWei, meta.decimals)
            ).toFixed(6)} ${symbol}.`
          : null,
      };
    },
    [balances]
  );

  const executePayMerchant = useCallback(
    async (
      merchantAddress: string,
      symbol: MerchantTokenSymbol,
      rawAmount: string,
      referenceMemo: string
    ) => {
      if (!walletClient || !publicClient || !address) throw new Error("Carteira não conectada");
      if (!isAddress(merchantAddress)) throw new Error("Endereço do comerciante inválido");

      const sim = simulatePayment(symbol, rawAmount);
      if (!sim.canSubmit) {
        throw new Error(sim.warningMessage || "Valor inválido para pagamento");
      }

      const meta = TOKEN_META[symbol];
      setTxPending(true);
      try {
        if (symbol === "BNB") {
          const hash = await walletClient.writeContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "payMerchant",
            args: [merchantAddress as `0x${string}`, meta.address, sim.payAmountWei, referenceMemo],
            value: sim.totalRequiredWei,
          });
          await publicClient.waitForTransactionReceipt({ hash });
        } else {
          const currentAllowance = (await publicClient.readContract({
            address: meta.address,
            abi: ERC20_MINIMAL_ABI,
            functionName: "allowance",
            args: [address, EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM],
          })) as bigint;

          if (currentAllowance < sim.totalRequiredWei) {
            const approveHash = await walletClient.writeContract({
              address: meta.address,
              abi: ERC20_MINIMAL_ABI,
              functionName: "approve",
              args: [EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM, sim.totalRequiredWei],
            });
            await publicClient.waitForTransactionReceipt({ hash: approveHash });
          }

          const payHash = await walletClient.writeContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: "payMerchant",
            args: [merchantAddress as `0x${string}`, meta.address, sim.payAmountWei, referenceMemo],
          });
          await publicClient.waitForTransactionReceipt({ hash: payHash });
        }

        await refreshAll();
      } finally {
        setTxPending(false);
      }
    },
    [walletClient, publicClient, address, simulatePayment, refreshAll]
  );

  const registerMerchantAccount = useCallback(
    async (name: string, leaderAddr?: string) => {
      if (!walletClient || !publicClient) throw new Error("Carteira não conectada");
      const leader =
        leaderAddr && isAddress(leaderAddr)
          ? (leaderAddr as `0x${string}`)
          : EPAY_MERCHANT_CONTRACTS.NATIVE_BNB;

      setTxPending(true);
      try {
        const hash = await walletClient.writeContract({
          address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
          abi: EPAY_MERCHANT_SYSTEM_ABI,
          functionName: "registerMerchant",
          args: [name, leader],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        await refreshAll();
      } finally {
        setTxPending(false);
      }
    },
    [walletClient, publicClient, refreshAll]
  );

  const bindLeader = useCallback(
    async (leaderAddr: string) => {
      if (!walletClient || !publicClient) throw new Error("Carteira não conectada");
      if (!isAddress(leaderAddr)) throw new Error("Endereço do Merchant Leader inválido");

      setTxPending(true);
      try {
        const hash = await walletClient.writeContract({
          address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
          abi: EPAY_MERCHANT_SYSTEM_ABI,
          functionName: "bindMerchantLeader",
          args: [leaderAddr as `0x${string}`],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        await refreshAll();
      } finally {
        setTxPending(false);
      }
    },
    [walletClient, publicClient, refreshAll]
  );

  const claimMerchantPrize = useCallback(
    async (symbol: MerchantTokenSymbol) => {
      if (!walletClient || !publicClient) throw new Error("Carteira não conectada");
      setTxPending(true);
      try {
        const hash = await walletClient.writeContract({
          address: EPAY_MERCHANT_CONTRACTS.PRIZE_POOL,
          abi: EPAY_MERCHANT_PRIZE_POOL_ABI,
          functionName: "claimPrize",
          args: [TOKEN_META[symbol].address],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        await refreshAll();
      } finally {
        setTxPending(false);
      }
    },
    [walletClient, publicClient, refreshAll]
  );

  const claimMerchantCommission = useCallback(
    async (symbol: MerchantTokenSymbol) => {
      if (!walletClient || !publicClient) throw new Error("Carteira não conectada");
      setTxPending(true);
      try {
        const hash = await walletClient.writeContract({
          address: EPAY_MERCHANT_CONTRACTS.COMMISSION_REGISTER,
          abi: EPAY_MERCHANT_COMMISSION_REGISTER_ABI,
          functionName: "claimCommission",
          args: [TOKEN_META[symbol].address],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        await refreshAll();
      } finally {
        setTxPending(false);
      }
    },
    [walletClient, publicClient, refreshAll]
  );

  const hasBoundLeader = useMemo(
    () =>
      Boolean(boundLeader) &&
      boundLeader.toLowerCase() !== EPAY_MERCHANT_CONTRACTS.NATIVE_BNB.toLowerCase(),
    [boundLeader]
  );

  return {
    address,
    isConnected,
    loading,
    txPending,
    balances,
    isMerchant,
    businessName,
    boundLeader,
    hasBoundLeader,
    prizePending,
    userScores,
    commissionBalances,
    clientHistory,
    merchantHistory,
    simulatePayment,
    executePayMerchant,
    registerMerchantAccount,
    bindLeader,
    claimMerchantPrize,
    claimMerchantCommission,
    refreshAll,
  };
}
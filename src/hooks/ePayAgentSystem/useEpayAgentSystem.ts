"use client";

import { useCallback, useEffect, useState } from "react";
import { createPublicClient, fallback, http, isAddress, parseUnits } from "viem";
import { bsc } from "wagmi/chains";
import {
  useAccount,
  usePublicClient,
  useWriteContract,
} from "wagmi";
import {
  EPAY_HUB_CONTRACTS,
  EPAY_TOKENS,
} from "@/lib/contracts/ePayHubContracts";
import {
  epayAgentSystemAbi,
  erc20ApproveAbi,
} from "@/lib/abis/ePayAgentSystem/epayAgentSystemAbi";

export type EpayAssetSymbol = "EUSD" | "ECOIN" | "USDT" | "BNB";

export type TokenStatusMap = Record<EpayAssetSymbol, boolean>;

// Cliente público de fallback para ler o status on-chain mesmo antes da carteira conectar
const bscStatusReader = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

export function useEpayAgentSystem() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [stepStatus, setStepStatus] = useState<string>("");
  const [isPending, setIsPending] = useState(false);

  const [tokenStatuses, setTokenStatuses] = useState<TokenStatusMap>({
    EUSD: true,
    USDT: true,
    ECOIN: true,
    BNB: true,
  });
  const [loadingTokenStatuses, setLoadingTokenStatuses] = useState(true);

  const refreshTokenStatuses = useCallback(async () => {
    const agentSystemAddress = EPAY_HUB_CONTRACTS.EPayAgentSystem;
    const reader = publicClient ?? bscStatusReader;

    try {
      const [usdtActive, eusdActive, ecoinActive, bnbActive] =
        await reader.readContract({
          address: agentSystemAddress,
          abi: epayAgentSystemAbi,
          functionName: "getEnabledTokens",
        });

      setTokenStatuses({
        USDT: Boolean(usdtActive),
        EUSD: Boolean(eusdActive),
        ECOIN: Boolean(ecoinActive),
        BNB: Boolean(bnbActive),
      });
    } catch {
      // Fallback caso o proxy ainda não tenha a view em lote: consulta individualmente
      try {
        const [usdtActive, eusdActive, ecoinActive, bnbActive] =
          await Promise.all([
            reader.readContract({
              address: agentSystemAddress,
              abi: epayAgentSystemAbi,
              functionName: "isTokenEnabled",
              args: [EPAY_TOKENS.USDT],
            }),
            reader.readContract({
              address: agentSystemAddress,
              abi: epayAgentSystemAbi,
              functionName: "isTokenEnabled",
              args: [EPAY_TOKENS.EUSD],
            }),
            reader.readContract({
              address: agentSystemAddress,
              abi: epayAgentSystemAbi,
              functionName: "isTokenEnabled",
              args: [EPAY_TOKENS.ECOIN],
            }),
            reader.readContract({
              address: agentSystemAddress,
              abi: epayAgentSystemAbi,
              functionName: "isTokenEnabled",
              args: [EPAY_TOKENS.BNB],
            }),
          ]);

        setTokenStatuses({
          USDT: Boolean(usdtActive),
          EUSD: Boolean(eusdActive),
          ECOIN: Boolean(ecoinActive),
          BNB: Boolean(bnbActive),
        });
      } catch (err) {
        console.error("Erro ao ler status das moedas no EPayAgentSystem:", err);
      }
    } finally {
      setLoadingTokenStatuses(false);
    }
  }, [publicClient]);

  useEffect(() => {
    refreshTokenStatuses();
    const interval = setInterval(refreshTokenStatuses, 15_000);
    return () => clearInterval(interval);
  }, [refreshTokenStatuses]);

  const executeAgentDepositToClient = async ({
    clientAddress,
    asset,
    usdAmount,
  }: {
    clientAddress: `0x${string}`;
    asset: EpayAssetSymbol;
    usdAmount: string;
  }) => {
    if (!address || !publicClient) {
      throw new Error("Conecte a carteira oficial do Agente.");
    }
    if (!isAddress(clientAddress)) {
      throw new Error("Endereço da carteira do cliente inválido.");
    }
    if (clientAddress.toLowerCase() === address.toLowerCase()) {
      throw new Error("O Agente não pode depositar para a própria carteira.");
    }

    const numeric = Number(usdAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      throw new Error("Valor inválido para depósito.");
    }

    const agentSystemAddress = EPAY_HUB_CONTRACTS.EPayAgentSystem;
    const tokenAddress = EPAY_TOKENS[asset];
    const grossWei = parseUnits(numeric.toFixed(6), 18);

    setIsPending(true);
    try {
      // 1. Verifica on-chain em tempo real se a moeda está ativa no EPayAgentSystem
      const enabled = await publicClient.readContract({
        address: agentSystemAddress,
        abi: epayAgentSystemAbi,
        functionName: "isTokenEnabled",
        args: [tokenAddress],
      });

      setTokenStatuses((prev) => ({ ...prev, [asset]: Boolean(enabled) }));

      if (!enabled) {
        throw new Error(
          `Operações em ${asset} estão pausadas no contrato EPayAgentSystem.`
        );
      }

      // 2. Se for ERC20 (eDollar, eCoin, USDT), verifica saldo e aprova allowance
      if (asset !== "BNB") {
        setStepStatus("Verificando saldo e permissão do token...");
        const balance = await publicClient.readContract({
          address: tokenAddress,
          abi: erc20ApproveAbi,
          functionName: "balanceOf",
          args: [address],
        });

        if (balance < grossWei) {
          throw new Error(`Saldo insuficiente de ${asset} na carteira do Agente.`);
        }

        const currentAllowance = await publicClient.readContract({
          address: tokenAddress,
          abi: erc20ApproveAbi,
          functionName: "allowance",
          args: [address, agentSystemAddress],
        });

        if (currentAllowance < grossWei) {
          setStepStatus(`Aprovando ${asset} no EPayAgentSystem...`);
          const approveHash = await writeContractAsync({
            address: tokenAddress,
            abi: erc20ApproveAbi,
            functionName: "approve",
            args: [agentSystemAddress, grossWei],
          });
          await publicClient.waitForTransactionReceipt({ hash: approveHash });
        }
      }

      // 3. Executa depositToClient on-chain (90% Cliente + 10% Split Ecossistema/Leader)
      setStepStatus("Confirmando depósito on-chain para o cliente...");
      const depositHash = await writeContractAsync({
        address: agentSystemAddress,
        abi: epayAgentSystemAbi,
        functionName: "depositToClient",
        args: [clientAddress, tokenAddress, grossWei],
        value: asset === "BNB" ? grossWei : 0n,
      });

      const receipt = await publicClient.waitForTransactionReceipt({
        hash: depositHash,
      });

      setStepStatus("");
      return {
        hash: depositHash,
        receipt,
        grossWei,
      };
    } finally {
      setIsPending(false);
    }
  };

  return {
    executeAgentDepositToClient,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    isPending,
    stepStatus,
  };
}
"use client";

import { createPublicClient, fallback, http } from "viem";
import { bsc } from "wagmi/chains";
import { useWalletClient } from "wagmi";
import { CONTRACTS } from "@/lib/contracts/contracts";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";

const bscPublicClient = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

export function useReferralCodeRegistry() {
  const { data: walletClient } = useWalletClient();

  // Registrar um novo código
  async function registerCode(code: string) {
    if (!walletClient) throw new Error("Wallet not connected");

    const hash = await walletClient.writeContract({
      address: CONTRACTS.REFERRAL_CODE_REGISTRY,
      abi: referralCodeRegistryAbi,
      functionName: "registerCode",
      args: [code],
      chain: bsc,
    });

    return bscPublicClient.waitForTransactionReceipt({ hash });
  }

  // Resolver código para endereço (via RPCs públicos oficiais da BSC)
  async function resolveCode(code: string) {
    return bscPublicClient.readContract({
      address: CONTRACTS.REFERRAL_CODE_REGISTRY,
      abi: referralCodeRegistryAbi,
      functionName: "resolveCode",
      args: [code],
    });
  }

  // Obter lista completa de códigos do usuário
  async function getMyCodes(address: `0x${string}`) {
    return bscPublicClient.readContract({
      address: CONTRACTS.REFERRAL_CODE_REGISTRY,
      abi: referralCodeRegistryAbi,
      functionName: "getMyCodes",
      args: [address],
    });
  }

  return {
    registerCode,
    resolveCode,
    getMyCodes,
  };
}
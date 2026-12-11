"use client";

import { useState } from "react";
import { createPublicClient, fallback, http, isAddress } from "viem";
import { bsc } from "wagmi/chains";
import { createClient } from "@supabase/supabase-js";
import ReferralQRScanner from "@/components/EdenKingDomReferralSystem/ReferralQRScanner";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";
import { Loader2, QrCode, Search } from "lucide-react";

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

interface ClientIdentifierInputProps {
  clientCode: string;
  onClientCodeChange: (val: string) => void;
  clientWallet: string;
  onClientWalletChange: (val: string) => void;
  onError: (msg: string | null) => void;
}

export default function ClientIdentifierInput({
  clientCode,
  onClientCodeChange,
  clientWallet,
  onClientWalletChange,
  onError,
}: ClientIdentifierInputProps) {
  const [resolvingCode, setResolvingCode] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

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

  const handleResolveClientCode = async () => {
    const rawCode = clientCode.trim();
    if (!rawCode) return;

    onError(null);
    setResolvingCode(true);

    try {
      if (isAddress(rawCode)) {
        onClientWalletChange(rawCode);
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
        onClientWalletChange(owner);
        return;
      }

      const { data: userRow } = await supabase
        .from("epay_agents")
        .select("wallet_address")
        .ilike("agent_id", rawCode)
        .maybeSingle();

      if (userRow?.wallet_address && isAddress(userRow.wallet_address)) {
        onClientWalletChange(userRow.wallet_address);
        return;
      }

      onError(
        "Código / ID do cliente não encontrado on-chain nem no diretório ePay."
      );
    } catch {
      onError("Erro ao consultar o código do cliente na blockchain.");
    } finally {
      setResolvingCode(false);
    }
  };

  const handleQrScanned = async (scannedValue: string) => {
    setShowScanner(false);
    onError(null);

    const clean = scannedValue.trim();
    if (isAddress(clean)) {
      onClientWalletChange(clean);
      return;
    }

    try {
      const url = new URL(clean);
      const refParam = url.searchParams.get("ref");
      const codeParam = url.searchParams.get("code");

      if (refParam && isAddress(refParam)) {
        onClientWalletChange(refParam);
        return;
      }
      if (codeParam) {
        onClientCodeChange(codeParam.toUpperCase());
        const resolved = await queryCodeOnChain(codeParam.toUpperCase());
        if (resolved && resolved !== ZERO_ADDRESS && isAddress(resolved)) {
          onClientWalletChange(resolved);
          return;
        }
      }
    } catch {
      onClientCodeChange(clean.toUpperCase());
      const resolved = await queryCodeOnChain(clean.toUpperCase());
      if (resolved && resolved !== ZERO_ADDRESS && isAddress(resolved)) {
        onClientWalletChange(resolved);
        return;
      }
    }

    onError("QR Code lido, mas não contém um endereço 0x ou código válido.");
  };

  return (
    <div className="space-y-3 rounded-2xl bg-[#040b14] border border-slate-800/80 p-4">
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
        IDENTIFICAÇÃO DO CLIENTE EPAY (CÓDIGO ON-CHAIN, QR CODE OU CARTEIRA)
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          value={clientCode}
          onChange={(e) => onClientCodeChange(e.target.value.toUpperCase())}
          placeholder="Código / ID do Cliente (Ex: CRYPTO)"
          className="flex-1 h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="button"
          disabled={!clientCode.trim() || resolvingCode}
          onClick={handleResolveClientCode}
          className="px-4 h-11 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black transition-all flex items-center gap-1.5 disabled:opacity-40 shrink-0 cursor-pointer"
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
        onChange={(e) => onClientWalletChange(e.target.value)}
        placeholder="Endereço da carteira do cliente 0x..."
        className="w-full h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-emerald-300 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
      />

      <button
        type="button"
        onClick={() => setShowScanner((prev) => !prev)}
        className="w-full h-10 rounded-xl border border-slate-700/80 bg-[#0b1726] hover:border-emerald-500/50 text-xs font-bold text-slate-300 hover:text-emerald-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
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
  );
}
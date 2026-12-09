"use client";

import { useEffect, useState } from "react";
import { createPublicClient, fallback, http, isAddress } from "viem";
import { bsc } from "wagmi/chains";
import { createClient } from "@supabase/supabase-js";
import ReferralQRScanner from "@/components/EdenKingDomReferralSystem/ReferralQRScanner";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  QrCode,
  Search,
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

export interface ResolvedEpayAgent {
  agent_id: string;
  trading_name: string;
  full_name: string;
  phone: string;
  city: string;
  province: string;
  address: string;
  wallet_address: string;
  is_active: boolean;
}

interface AgentSelectorProps {
  value: string;
  onChange: (val: string) => void;
  onAgentResolved?: (agent: ResolvedEpayAgent | null) => void;
}

export default function AgentSelector({
  value,
  onChange,
  onAgentResolved,
}: AgentSelectorProps) {
  const [agentWallet, setAgentWallet] = useState("");
  const [agent, setAgent] = useState<ResolvedEpayAgent | null>(null);
  const [resolving, setResolving] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  // Busca dados completos do agente no Supabase por ID ou por carteira 0x
  const fetchAgentRecord = async (params: {
    code?: string;
    wallet?: string;
  }): Promise<ResolvedEpayAgent | null> => {
    if (params.wallet && isAddress(params.wallet)) {
      const { data } = await supabase
        .from("epay_agents")
        .select(
          "agent_id, trading_name, full_name, phone, city, province, address, wallet_address, is_active"
        )
        .ilike("wallet_address", params.wallet)
        .eq("is_active", true)
        .maybeSingle();

      if (data && isAddress(data.wallet_address)) {
        return data as ResolvedEpayAgent;
      }
    }

    if (params.code) {
      const { data } = await supabase
        .from("epay_agents")
        .select(
          "agent_id, trading_name, full_name, phone, city, province, address, wallet_address, is_active"
        )
        .ilike("agent_id", params.code)
        .eq("is_active", true)
        .maybeSingle();

      if (data && isAddress(data.wallet_address)) {
        return data as ResolvedEpayAgent;
      }
    }

    return null;
  };

  // Se vier ?agentId=... na URL, resolve automaticamente uma única vez
  useEffect(() => {
    const initial = value.trim();
    if (initial && !agent && !agentWallet && !resolving) {
      void executeSearch(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearResolvedState = () => {
    setAgent(null);
    setAgentWallet("");
    setErrorMsg(null);
    onAgentResolved?.(null);
  };

  const executeSearch = async (rawInput?: string) => {
    const query = (rawInput ?? value).trim();
    if (!query) return;

    setErrorMsg(null);
    setAgent(null);
    onAgentResolved?.(null);
    setResolving(true);

    try {
      // 1. Caso o utilizador tenha inserido diretamente um endereço 0x...
      if (isAddress(query)) {
        setAgentWallet(query);
        const foundByWallet = await fetchAgentRecord({ wallet: query });
        if (foundByWallet) {
          setAgent(foundByWallet);
          onAgentResolved?.(foundByWallet);
        } else {
          setAgentWallet("");
          setErrorMsg(
            "Carteira 0x válida, mas não pertence a nenhum Agente ePay ativo."
          );
        }
        return;
      }

      // 2. Consulta on-chain no ReferralCodeRegistry para obter o endereço 0x vinculado ao código
      let onChainOwner = await queryCodeOnChain(query);
      if (!onChainOwner || onChainOwner === ZERO_ADDRESS) {
        onChainOwner = await queryCodeOnChain(query.toUpperCase());
      }
      if (!onChainOwner || onChainOwner === ZERO_ADDRESS) {
        onChainOwner = await queryCodeOnChain(query.toLowerCase());
      }

      const validOnChainWallet =
        onChainOwner && onChainOwner !== ZERO_ADDRESS && isAddress(onChainOwner)
          ? onChainOwner
          : undefined;

      // 3. Busca o perfil do Agente no diretório ePay (pela carteira on-chain ou pelo agent_id)
      const foundAgent = await fetchAgentRecord({
        wallet: validOnChainWallet,
        code: query,
      });

      const finalWallet = foundAgent?.wallet_address || validOnChainWallet || "";

      if (foundAgent && isAddress(finalWallet)) {
        setAgentWallet(finalWallet);
        setAgent(foundAgent);
        onAgentResolved?.(foundAgent);
        return;
      }

      setAgentWallet("");
      setErrorMsg(
        `Agente "${query}" não encontrado ou sem carteira BSC ativa vinculada. Verifique o ID no Mapa GPRS.`
      );
    } catch {
      setAgentWallet("");
      setErrorMsg("Erro ao consultar o Agente ePay na blockchain.");
    } finally {
      setResolving(false);
    }
  };

  const handleManualWalletChange = async (nextWallet: string) => {
    const clean = nextWallet.trim();
    setAgentWallet(nextWallet);
    setErrorMsg(null);

    if (!isAddress(clean)) {
      setAgent(null);
      onAgentResolved?.(null);
      return;
    }

    setResolving(true);
    try {
      const found = await fetchAgentRecord({ wallet: clean });
      if (found) {
        setAgent(found);
        onAgentResolved?.(found);
      } else {
        setAgent(null);
        onAgentResolved?.(null);
        setErrorMsg(
          "Endereço 0x válido, mas não está registado como Agente ePay ativo."
        );
      }
    } finally {
      setResolving(false);
    }
  };

  const handleQrScanned = async (scannedValue: string) => {
    setShowScanner(false);
    setErrorMsg(null);

    const clean = scannedValue.trim();

    if (isAddress(clean)) {
      await handleManualWalletChange(clean);
      return;
    }

    try {
      const url = new URL(clean);
      const refParam = url.searchParams.get("ref");
      const codeParam =
        url.searchParams.get("code") || url.searchParams.get("agentId");

      if (refParam && isAddress(refParam)) {
        await handleManualWalletChange(refParam);
        return;
      }
      if (codeParam) {
        const formatted = codeParam.toUpperCase();
        onChange(formatted);
        await executeSearch(formatted);
        return;
      }
    } catch {
      const formatted = clean.toUpperCase();
      onChange(formatted);
      await executeSearch(formatted);
      return;
    }

    setErrorMsg("QR Code lido, mas não contém um endereço 0x ou ID de Agente válido.");
  };

  const hasValidBlockchainAddress = isAddress(agentWallet.trim());

  return (
    <div className="space-y-3 rounded-2xl bg-[#040b14] border border-slate-800/80 p-4">
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
        IDENTIFICAÇÃO DO AGENTE EPAY (CÓDIGO ON-CHAIN, QR CODE OU CARTEIRA)
      </label>

      {/* Linha 1: Código / ID do Agente + Botão Buscar */}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value.toUpperCase());
            if (agent || agentWallet || errorMsg) {
              clearResolvedState();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void executeSearch();
            }
          }}
          placeholder="Código / ID do Agente (Ex: CRYPTO ou Leader Hale)"
          className="flex-1 h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="button"
          disabled={!value.trim() || resolving}
          onClick={() => void executeSearch()}
          className="px-4 h-11 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black transition-all flex items-center gap-1.5 disabled:opacity-40 shrink-0 cursor-pointer"
        >
          {resolving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
          <span>Buscar</span>
        </button>
      </div>

      {/* Linha 2: Endereço da Carteira Blockchain do Agente (preenchido automaticamente) */}
      <input
        type="text"
        value={agentWallet}
        onChange={(e) => void handleManualWalletChange(e.target.value)}
        placeholder="Endereço da carteira do Agente 0x..."
        className="w-full h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-emerald-300 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
      />

      {/* Linha 3: Botão Leitor QR Code / Upload */}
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

      {/* Cartão de Confirmação do Agente: SÓ aparece após existir endereço 0x válido + agente verificado */}
      {!resolving && hasValidBlockchainAddress && agent && (
        <div className="bg-[#081322] border border-emerald-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-black text-emerald-300">
                {agent.trading_name}
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                ({agent.agent_id})
              </span>
            </div>
            <div className="text-slate-400 flex items-center gap-1 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {agent.address}, {agent.city} - {agent.province}
              </span>
            </div>
            <div className="text-slate-300 flex items-center gap-1 text-[11px] font-mono">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>M-Pesa / Contacto: {agent.phone}</span>
            </div>
          </div>
          <span className="self-start sm:self-center px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
            Verificado • Online
          </span>
        </div>
      )}

      {/* Mensagem de erro caso a busca falhe */}
      {!resolving && errorMsg && (
        <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl p-2.5 flex items-center gap-2 text-[11px] text-amber-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
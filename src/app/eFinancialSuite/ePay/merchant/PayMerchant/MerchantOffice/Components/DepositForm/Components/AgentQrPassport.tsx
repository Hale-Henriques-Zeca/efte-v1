"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createClient } from "@supabase/supabase-js";
import {
  BadgeCheck,
  Check,
  Copy,
  Download,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface AgentProfileMeta {
  agent_id: string;
  trading_name: string;
  city?: string;
  province?: string;
}

export default function AgentQrPassport() {
  const { address, isConnected } = useAccount();
  const [agentMeta, setAgentMeta] = useState<AgentProfileMeta | null>(null);
  const [loadingAgent, setLoadingAgent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadConnectedAgent() {
      if (!address || !isConnected) {
        setAgentMeta(null);
        return;
      }
      setLoadingAgent(true);
      try {
        const { data } = await supabase
          .from("epay_agents")
          .select("agent_id, trading_name, city, province")
          .ilike("wallet_address", address)
          .maybeSingle();

        if (active) {
          setAgentMeta(data ? (data as AgentProfileMeta) : null);
        }
      } finally {
        if (active) setLoadingAgent(false);
      }
    }
    void loadConnectedAgent();
    return () => {
      active = false;
    };
  }, [address, isConnected]);

  const qrPayload = address ? address : "";
  const qrImageUrl = qrPayload
    ? `https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=12&bgcolor=040b14&color=10b981&data=${encodeURIComponent(
        qrPayload
      )}`
    : "";

  const displayAgentTitle =
    agentMeta?.trading_name ||
    (address ? `AGENTE ${address.slice(0, 6)}...${address.slice(-4)}` : "AGENTE ePay");
  const displayAgentId = agentMeta?.agent_id || "ID EM VERIFICAÇÃO";

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Gera um cartão PNG completo em alta resolução com Nome + ID no topo + QR Code + Endereço
  const handleDownloadAgentKitPng = async () => {
    if (!qrImageUrl || !address) return;
    setDownloading(true);
    try {
      const response = await fetch(qrImageUrl);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Falha ao carregar QR"));
        img.src = objectUrl;
      });

      const canvas = document.createElement("canvas");
      const width = 640;
      const height = 820;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        // Fundo escuro ePay
        ctx.fillStyle = "#040b14";
        ctx.fillRect(0, 0, width, height);

        // Borda tricolor no topo (Verde, Dourado, Vermelho)
        ctx.fillStyle = "#10b981";
        ctx.fillRect(0, 0, width / 3, 12);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(width / 3, 0, width / 3, 12);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect((width / 3) * 2, 0, width / 3, 12);

        // Cabeçalho ePay
        ctx.fillStyle = "#10b981";
        ctx.font = "bold 18px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("ePay • TERMINAL DE AGENTE CREDENCIADO", width / 2, 56);

        // Nome Comercial do Agente no topo do QR
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 30px Arial, sans-serif";
        ctx.fillText(displayAgentTitle.toUpperCase(), width / 2, 102);

        // Badge com ID Oficial do Agente
        ctx.fillStyle = "#064e3b";
        ctx.beginPath();
        ctx.roundRect(width / 2 - 170, 120, 340, 42, 21);
        ctx.fill();
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 20px monospace";
        ctx.fillText(`ID: ${displayAgentId}`, width / 2, 148);

        // Moldura e imagem do QR Code
        const qrSize = 400;
        const qrX = (width - qrSize) / 2;
        const qrY = 190;
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 4;
        ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
        ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

        // Rodapé com endereço blockchain
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 15px Arial, sans-serif";
        ctx.fillText("ENDEREÇO BSC (BEP-20) PARA LEVANTAMENTOS & DEPÓSITOS", width / 2, 645);

        ctx.fillStyle = "#34d399";
        ctx.font = "bold 17px monospace";
        ctx.fillText(address, width / 2, 680);

        if (agentMeta?.city || agentMeta?.province) {
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "16px Arial, sans-serif";
          ctx.fillText(
            `${agentMeta.city || ""}${agentMeta.province ? ` • ${agentMeta.province}` : ""}`,
            width / 2,
            725
          );
        }

        ctx.fillStyle = "#64748b";
        ctx.font = "14px Arial, sans-serif";
        ctx.fillText("EdenKingDom Financial Suite • BNB Smart Chain", width / 2, 775);

        const finalDataUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = finalDataUrl;
        const safeId = (agentMeta?.agent_id || address.slice(0, 8)).replace(/\s+/g, "-");
        link.download = `ePay-Agente-QR-${safeId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(qrImageUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-[#081526] to-[#040b14] border border-emerald-500/35 p-5 sm:p-6 shadow-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">
              Passe QR Oficial do Agente
            </h3>
            <p className="text-[10px] text-slate-400">
              Para clientes fazerem scan no Levantamento / Depósito
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-black text-amber-300">
          Agente ePay
        </span>
      </div>

      {!isConnected || !address ? (
        <div className="py-8 px-4 rounded-2xl bg-[#030811] border border-dashed border-slate-800 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-black text-white">
              Conecte a carteira do Agente para gerar o QR com seu ID
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              O seu Nome Comercial e ID de Agente serão estampados no topo do QR
              Code para download e impressão no balcão.
            </p>
          </div>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Topo do QR Code com Nome e ID do Agente Registrado */}
          <div className="p-3.5 rounded-2xl bg-[#030811] border border-emerald-500/35 text-center space-y-1.5">
            {loadingAgent ? (
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Carregando registo do Agente...</span>
              </div>
            ) : (
              <>
                <div className="inline-flex items-center gap-1.5 text-sm font-black text-white">
                  <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{displayAgentTitle}</span>
                </div>
                <div>
                  <span className="inline-block px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-xs font-mono font-black text-amber-300">
                    ID: {displayAgentId}
                  </span>
                </div>
                {(agentMeta?.city || agentMeta?.province) && (
                  <p className="text-[10px] text-slate-400">
                    {agentMeta.city}
                    {agentMeta.province ? ` • ${agentMeta.province}` : ""}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Imagem QR Code */}
          <div className="relative mx-auto w-fit p-3 rounded-2xl bg-[#040b14] border-2 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
            <img
              src={qrImageUrl}
              alt={`QR Code ${displayAgentId}`}
              className="w-48 h-48 sm:w-52 sm:h-52 rounded-xl object-contain"
            />
          </div>

          {/* Endereço On-Chain */}
          <div className="p-3 rounded-xl bg-[#030811] border border-slate-800/90 text-center space-y-1">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block">
              Carteira de Liquidação do Agente (BEP-20)
            </span>
            <p className="text-[11px] font-mono font-bold text-emerald-400 break-all">
              {address}
            </p>
          </div>

          {/* Botões: Baixar Kit QR com ID + Copiar 0x */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadAgentKitPng}
              disabled={downloading}
              className="h-11 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{downloading ? "Gerando..." : "Baixar QR + ID"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="h-11 px-3 rounded-xl bg-[#0b1726] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Copiar 0x...</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Imprima ou exiba no balcão para leitura instantânea pelos clientes
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
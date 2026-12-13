"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  Copy,
  Database,
  Download,
  FileDown,
  FileSpreadsheet,
  FolderArchive,
  Layers,
  Loader2,
  Megaphone,
  PauseCircle,
  Shirt,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import {
  AgentBrandingKitViewProps,
  BRANDING_TEMPLATES,
  BrandingKitTemplate,
  BrandingRoleLabel,
} from "../Components/types";

export default function MobileAgentBrandingKit(
  props: AgentBrandingKitViewProps
) {
  const {
    isConnected,
    address,
    loadingProfile,
    dbRecordFound,
    profile,
    setProfile,
    selectedTemplate,
    setSelectedTemplate,
    qrImageUrl,
    tokenStatuses,
    pricesUsd,
    exporting,
    copiedCode,
    handleCopyCode,
    handleDownloadPng,
    handleDownloadPdf,
    handleDownloadFullPackPdf,
  } = props;

  const getIcon = (id: BrandingKitTemplate) => {
    switch (id) {
      case "counter_plaque":
        return Store;
      case "tariff_poster":
        return FileSpreadsheet;
      case "id_badge":
        return BadgeCheck;
      case "tshirt_back":
        return Shirt;
      case "tshirt_front_cap":
        return Sparkles;
      case "what_is_epay":
        return BookOpen;
      case "deposit_withdraw_banner":
        return Megaphone;
      case "step_repeat_backdrop":
        return Layers;
    }
  };

  const assetsMeta: {
    id: EpayAssetSymbol;
    label: string;
    icon: string;
    decimals: number;
  }[] = [
    { id: "EUSD", label: "eDollar", icon: "/crypto/edollar.png", decimals: 2 },
    { id: "USDT", label: "USDT", icon: "/crypto/usdt2.png", decimals: 4 },
    { id: "ECOIN", label: "eCoin", icon: "/crypto/ecoin1.png", decimals: 6 },
    { id: "BNB", label: "BNB", icon: "/crypto/bnb.png", decimals: 2 },
  ];

  return (
    <div className="min-h-screen bg-[#020813] text-slate-100 px-4 py-5 pb-24 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/eFinancialSuite/ePay/agent"
          className="h-9 px-3 rounded-xl bg-[#07111e] border border-slate-800 text-xs font-bold text-slate-300 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
          <span>Agente</span>
        </Link>
        <ConnectButton accountStatus="avatar" chainStatus="icon" />
      </div>

      <div className="bg-[#07111e] border border-emerald-500/25 rounded-3xl p-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
              ePay Branding & Print Studio
            </span>
            {isConnected && (
              <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                <Database className="w-3 h-3" />
                {loadingProfile
                  ? "Sincronizando..."
                  : dbRecordFound
                  ? profile.agentId
                  : "Carteira"}
              </span>
            )}
          </div>
          <h1 className="text-base font-black text-white">
            PLACAS, TARIFÁRIO, CAMISETAS & CRACHÁS
          </h1>
        </div>

        {!isConnected || !address ? (
          <div className="rounded-2xl bg-[#040b14] border border-amber-500/30 p-6 text-center space-y-3">
            <Wallet className="w-9 h-9 text-amber-400 mx-auto" />
            <p className="text-xs font-bold text-slate-300">
              Conecte a carteira do Agente primeiro para exibir o seu Código,
              Estabelecimento e QR Code Blockchain para download.
            </p>
            <div className="flex justify-center">
              <ConnectButton />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {BRANDING_TEMPLATES.map((tpl) => {
                const Icon = getIcon(tpl.id);
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`h-11 px-2.5 rounded-xl border flex items-center gap-2 text-[11px] font-black transition ${
                      active
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-[#040b14] border-slate-800 text-slate-400"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tpl.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#040b14] border border-slate-800 p-3 space-y-2">
              <select
                value={profile.roleLabel}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    roleLabel: e.target.value as BrandingRoleLabel,
                  }))
                }
                className="w-full h-9 px-3 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white"
              >
                <option value="Agente Oficial ePay">Agente Oficial ePay</option>
                <option value="Agent Leader ePay">Agent Leader ePay</option>
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={profile.agentId}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      agentId: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="ID Agente"
                  className="h-9 px-3 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono font-black text-amber-300 uppercase"
                />
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, city: e.target.value }))
                  }
                  placeholder="Cidade"
                  className="h-9 px-3 rounded-xl bg-[#0b1726] border border-slate-800 text-xs text-slate-200"
                />
              </div>

              <input
                type="text"
                value={profile.tradingName}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    tradingName: e.target.value,
                  }))
                }
                placeholder="Nome Comercial / Estabelecimento"
                className="w-full h-9 px-3 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white"
              />

              {/* Status On-Chain das Moedas no Mobile */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {assetsMeta.map((item) => {
                  const paused = !(tokenStatuses?.[item.id] ?? true);
                  const price = pricesUsd?.[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className={`px-2 py-1.5 rounded-lg border flex items-center justify-between ${
                        paused
                          ? "bg-[#080d16] border-rose-500/30 text-slate-500"
                          : "bg-[#0b1726] border-emerald-500/30 text-emerald-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <img
                          src={item.icon}
                          alt={item.label}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/crypto/usdt2.png";
                          }}
                          className="w-4 h-4 rounded-full object-contain shrink-0"
                        />
                        <span className="text-[10px] font-black text-white truncate">
                          {item.label}
                        </span>
                      </div>
                      {paused ? (
                        <PauseCircle className="w-3 h-3 text-rose-400 shrink-0" />
                      ) : (
                        <span className="text-[9px] font-mono text-emerald-400">
                          ${Number(price).toFixed(item.decimals)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-emerald-500/60 bg-[#05101f]">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-center">
                <div className="text-xs font-black text-white">
                  {profile.roleLabel}
                </div>
                <div className="text-[9px] text-emerald-100 uppercase">
                  {
                    BRANDING_TEMPLATES.find((t) => t.id === selectedTemplate)
                      ?.title
                  }
                </div>
              </div>
              <div className="grid grid-cols-3 h-1">
                <span className="bg-emerald-500" />
                <span className="bg-amber-400" />
                <span className="bg-red-500" />
              </div>

              <div className="p-3.5 space-y-2">
                <div className="bg-white border-2 border-amber-400 rounded-xl py-1.5 px-2 text-center">
                  <div className="text-[8px] font-black text-slate-500 uppercase">
                    CÓDIGO DO AGENTE
                  </div>
                  <div className="font-mono text-lg font-black text-slate-950">
                    {profile.agentId}
                  </div>
                </div>

                <div className="bg-white border-2 border-emerald-500 rounded-xl py-1.5 px-2 text-center">
                  <div className="text-[8px] font-black text-slate-500 uppercase">
                    ESTABELECIMENTO
                  </div>
                  <div className="text-xs font-black uppercase text-slate-950 truncate">
                    {profile.tradingName}
                  </div>
                </div>

                {selectedTemplate !== "tshirt_front_cap" && qrImageUrl && (
                  <div className="flex justify-center pt-1">
                    <div className="p-2 bg-[#040b14] rounded-xl border-2 border-emerald-500">
                      <img
                        src={qrImageUrl}
                        alt={`QR Code ${profile.agentId}`}
                        className="w-32 h-32 object-contain rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={exporting || !qrImageUrl}
                onClick={() => void handleDownloadPdf()}
                className="h-11 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                <span>Baixar PDF</span>
              </button>

              <button
                type="button"
                disabled={exporting || !qrImageUrl}
                onClick={() => void handleDownloadPng()}
                className="h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>PNG 300 DPI</span>
              </button>
            </div>

            <button
              type="button"
              disabled={exporting || !qrImageUrl}
              onClick={() => void handleDownloadFullPackPdf()}
              className="w-full h-11 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderArchive className="w-4 h-4" />
              )}
              <span>Baixar Kit Completo (8 Peças em PDF)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className="w-full h-9 rounded-xl bg-[#040b14] border border-slate-800 text-[11px] font-bold text-slate-300 flex items-center justify-center gap-1.5"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">ID Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Copiar ID ({profile.agentId})</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
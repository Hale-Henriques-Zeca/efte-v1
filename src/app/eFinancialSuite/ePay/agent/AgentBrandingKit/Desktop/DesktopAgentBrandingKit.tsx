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
  QrCode,
  Shirt,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import {
  AgentBrandingKitViewProps,
  BRANDING_TEMPLATES,
  BrandingCategory,
  BrandingKitTemplate,
  BrandingRoleLabel,
} from "../Components/types";

export default function DesktopAgentBrandingKit(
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
    activeCategory,
    setActiveCategory,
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

  const filteredTemplates =
    activeCategory === "todos"
      ? BRANDING_TEMPLATES
      : BRANDING_TEMPLATES.filter((t) => t.category === activeCategory);

  const categories: { id: BrandingCategory | "todos"; label: string }[] = [
    { id: "todos", label: "Todos (8 Kits)" },
    { id: "banca", label: "Placa, Tarifário & Crachá" },
    { id: "vestuario", label: "Camisetas, Coletes & Bonés" },
    { id: "campanha", label: "Cartazes & Lona Parede" },
  ];

  return (
    <div className="min-h-screen bg-[#020813] text-slate-100 px-8 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Barra Superior */}
        <div className="flex items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/80 rounded-2xl px-6 py-4">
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
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  ePay Branding & Print Studio
                </span>
              </div>
              <h1 className="text-lg font-black text-white">
                KITS OFICIAIS DE AGENTE & AGENT LEADER (PDF / 300 DPI)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isConnected && (
              <div
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 ${
                  dbRecordFound
                    ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                    : "bg-amber-500/10 border-amber-500/40 text-amber-300"
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {loadingProfile
                    ? "Carregando epay_agents..."
                    : dbRecordFound
                    ? `Agente: ${profile.agentId}`
                    : "Carteira Conectada"}
                </span>
              </div>
            )}
            <ConnectButton />
          </div>
        </div>

        {/* Exige conexão de carteira antes de exibir Código, QR e Nome do Estabelecimento */}
        {!isConnected || !address ? (
          <div className="bg-[#07111e] border border-emerald-500/30 rounded-3xl p-14 text-center space-y-5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <Wallet className="w-8 h-8 text-emerald-400" />
            </div>
            <div className="max-w-lg mx-auto space-y-2">
              <h2 className="text-2xl font-black text-white">
                Conecte a Carteira do Agente para Gerar o Kit Oficial
              </h2>
              <p className="text-sm text-slate-400">
                Para exibir o seu <strong className="text-amber-300">Código de Agente</strong>,{" "}
                <strong className="text-emerald-300">Nome do Estabelecimento</strong> e o{" "}
                <strong className="text-white">QR Code do Agente Autorizado</strong> compatível com o
                leitor ePay, conecte primeiro a carteira registada.
              </p>
            </div>
            <div className="flex justify-center pt-2">
              <ConnectButton />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6">
            {/* COLUNA ESQUERDA (7 COLUNAS) */}
            <div className="col-span-7 space-y-5">
              {/* 1. Catálogo de Peças */}
              <div className="bg-[#07111e] border border-slate-800/90 rounded-3xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                    1. Selecione a Peça Gráfica / Uniforme
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                          activeCategory === cat.id
                            ? "bg-emerald-500 text-slate-950 font-black"
                            : "bg-[#040b14] text-slate-400 hover:text-white border border-slate-800"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {filteredTemplates.map((tpl) => {
                    const Icon = getIcon(tpl.id);
                    const active = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                          active
                            ? "bg-emerald-500/15 border-emerald-400 text-white shadow-lg shadow-emerald-950/40"
                            : "bg-[#040b14] border-slate-800/90 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={`p-2 rounded-xl ${
                              active
                                ? "bg-emerald-500 text-slate-950"
                                : "bg-slate-900 text-emerald-400"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-amber-300 border border-slate-800">
                            {tpl.formatTag}
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-black">{tpl.title}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {tpl.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Dados do Registo epay_agents */}
              <div className="bg-[#07111e] border border-slate-800/90 rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                    2. Dados do Agente (epay_agents)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="h-8 px-3 rounded-lg bg-[#040b14] border border-slate-800 text-[11px] font-bold text-slate-300 hover:text-emerald-400 flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">ID Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-400" />
                        <span>Copiar ID: {profile.agentId}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Nível / Credencial
                    </label>
                    <select
                      value={profile.roleLabel}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          roleLabel: e.target.value as BrandingRoleLabel,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-bold text-white"
                    >
                      <option value="Agente Oficial ePay">
                        Agente Oficial ePay
                      </option>
                      <option value="Agent Leader ePay">
                        Agent Leader ePay
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Código / ID Oficial
                    </label>
                    <input
                      type="text"
                      value={profile.agentId}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          agentId: e.target.value.toUpperCase(),
                        }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-mono font-black text-amber-300 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Telefone / Linha Banca
                    </label>
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="+258..."
                      className="w-full h-10 px-3 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-mono text-slate-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Nome Comercial / Estabelecimento
                    </label>
                    <input
                      type="text"
                      value={profile.tradingName}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          tradingName: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-bold text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Cidade / Província
                    </label>
                    <input
                      type="text"
                      value={profile.city}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#040b14] border border-slate-800 text-xs text-slate-200"
                    />
                  </div>
                </div>

                {/* 3. Moedas e Status On-Chain ao Vivo (Protegido com Optional Chaining) */}
                <div className="pt-2 border-t border-slate-800/80">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Moedas ePay (Status On-Chain & Cotações ao Vivo)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {assetsMeta.map((item) => {
                      const paused = !(tokenStatuses?.[item.id] ?? true);
                      const price = pricesUsd?.[item.id] ?? 0;
                      return (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1.5 ${
                            paused
                              ? "bg-[#080d16] border-rose-500/30 text-slate-500 opacity-70"
                              : "bg-[#040b14] border-emerald-500/35 text-emerald-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            {paused ? (
                              <span className="inline-flex items-center gap-1 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400">
                                <PauseCircle className="w-2.5 h-2.5" />
                                Pausada
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Ativa
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <img
                              src={item.icon}
                              alt={item.label}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src =
                                  "/crypto/usdt2.png";
                              }}
                              className="w-5 h-5 rounded-full object-contain bg-black/40 p-0.5"
                            />
                            <div className="min-w-0">
                              <div className="text-[11px] font-black truncate text-white">
                                {item.label}
                              </div>
                              <div className="text-[9px] text-slate-400">
                                ${Number(price).toFixed(item.decimals)}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Barra de Exportação PDF Completo */}
              <div className="bg-gradient-to-r from-[#071724] to-[#081f1b] border border-emerald-500/35 rounded-3xl p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-black text-white">
                    PACOTE COMPLETO DE GRÁFICA & SERIGRAFIA (8 PEÇAS EM PDF)
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Gera um único PDF multi-páginas com Placa de Balcão,
                    Tarifário, Cartazes, Lona, Crachá e Camisetas prontos para
                    imprimir.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={exporting || !qrImageUrl}
                  onClick={() => void handleDownloadFullPackPdf()}
                  className="h-11 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-2 shrink-0 shadow-lg transition cursor-pointer disabled:opacity-50"
                >
                  {exporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FolderArchive className="w-4 h-4" />
                  )}
                  <span>
                    {exporting ? "Gerando PDF..." : "Baixar Tudo em PDF"}
                  </span>
                </button>
              </div>
            </div>

            {/* COLUNA DIREITA (5 COLUNAS): PRÉ-VISUALIZAÇÃO & DOWNLOAD */}
            <div className="col-span-5 bg-[#07111e] border border-slate-800/90 rounded-3xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                    Pré-visualização Oficial
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    QR Blockchain BEP-20 • 300 DPI
                  </span>
                </div>

                <div className="rounded-2xl overflow-hidden border-2 border-emerald-500/60 bg-[#040d1a] shadow-2xl">
                  <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-center">
                    <div className="text-sm font-black text-white">
                      {profile.roleLabel}
                    </div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-emerald-100">
                      {
                        BRANDING_TEMPLATES.find(
                          (t) => t.id === selectedTemplate
                        )?.title
                      }
                    </div>
                  </div>
                  <div className="grid grid-cols-3 h-1.5">
                    <span className="bg-emerald-500" />
                    <span className="bg-amber-400" />
                    <span className="bg-red-500" />
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <div className="text-[9px] font-black text-slate-400 uppercase mb-1">
                        CÓDIGO DO AGENTE
                      </div>
                      <div className="bg-white border-2 border-amber-400 rounded-xl py-2 px-3 text-center">
                        <span className="font-mono text-2xl font-black text-slate-950">
                          {profile.agentId}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-[9px] font-black text-slate-400 uppercase mb-1">
                        NOME DO ESTABELECIMENTO
                      </div>
                      <div className="bg-white border-2 border-emerald-500 rounded-xl py-2 px-3 text-center">
                        <span className="text-sm font-black uppercase text-slate-950 block truncate">
                          {profile.tradingName}
                        </span>
                      </div>
                    </div>

                    {selectedTemplate !== "tshirt_front_cap" && (
                      <div className="flex flex-col items-center pt-1">
                        <div className="p-2.5 bg-[#040b14] rounded-2xl border-4 border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
                          {qrImageUrl ? (
                            <img
                              src={qrImageUrl}
                              alt={`QR Code ${profile.agentId}`}
                              className="w-40 h-40 object-contain rounded-lg"
                            />
                          ) : (
                            <QrCode className="w-40 h-40 text-emerald-400" />
                          )}
                        </div>
                        <span className="text-[10px] font-black text-emerald-400 mt-2 uppercase">
                          Scan o QR Code do Agente Autorizado (0x...)
                        </span>
                      </div>
                    )}

                    <div className="rounded-xl bg-[#0a182b] border border-slate-800 p-2.5 text-center space-y-0.5">
                      <div className="text-[10px] font-black text-amber-400">
                        {props.activeAssetsLine}
                      </div>
                      <div className="text-[9px] font-mono text-emerald-400 truncate">
                        {profile.walletAddress}
                      </div>
                      <div className="text-[9px] font-bold text-slate-500 uppercase">
                        {[profile.city, profile.province]
                          .filter(Boolean)
                          .join(" • ")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={exporting || !qrImageUrl}
                  onClick={() => void handleDownloadPdf()}
                  className="h-12 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Baixar PDF (A4)</span>
                </button>

                <button
                  type="button"
                  disabled={exporting || !qrImageUrl}
                  onClick={() => void handleDownloadPng()}
                  className="h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 transition shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar PNG (300 DPI)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
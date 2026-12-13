"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { createClient } from "@supabase/supabase-js";
import { useEpayMerchant } from "@/hooks/ePayMerchant/useEpayMerchant";
import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import DesktopAgentBrandingKit from "../Desktop/DesktopAgentBrandingKit";
import MobileAgentBrandingKit from "../Mobile/MobileAgentBrandingKit";
import {
  AgentBrandingKitViewProps,
  AgentBrandingProfile,
  BRANDING_TEMPLATES,
  BrandingCategory,
  BrandingKitTemplate,
} from "./types";
import { renderBrandingCanvas } from "./canvasGenerator";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const DEFAULT_TOKEN_STATUSES: Record<EpayAssetSymbol, boolean> = {
  EUSD: true,
  USDT: true,
  ECOIN: true,
  BNB: true,
};

const DEFAULT_PRICES_USD: Record<EpayAssetSymbol, number> = {
  EUSD: 1,
  USDT: 1,
  ECOIN: 0,
  BNB: 0,
};

export default function AgentBrandingKit() {
  const { address, isConnected } = useAccount();
  const merchantHook = useEpayMerchant() as {
    tokenStatuses?: Record<EpayAssetSymbol, boolean>;
    pricesUsd?: Record<EpayAssetSymbol, number>;
  };

  const tokenStatuses = merchantHook?.tokenStatuses ?? DEFAULT_TOKEN_STATUSES;
  const pricesUsd = merchantHook?.pricesUsd ?? DEFAULT_PRICES_USD;

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [dbRecordFound, setDbRecordFound] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<BrandingKitTemplate>("counter_plaque");
  const [activeCategory, setActiveCategory] = useState<
    BrandingCategory | "todos"
  >("todos");
  const [exporting, setExporting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [profile, setProfile] = useState<AgentBrandingProfile>({
    agentId: "",
    tradingName: "",
    city: "",
    province: "",
    phone: "",
    walletAddress: "",
    roleLabel: "AGENTE OFICIAL ePay",
    isVerified: false,
  });

  // Carrega dados reais de epay_agents (sincronizado com AgentQrPassport)
  useEffect(() => {
    let active = true;

    async function loadConnectedAgent() {
      if (!address || !isConnected) {
        setDbRecordFound(false);
        setProfile({
          agentId: "",
          tradingName: "",
          city: "",
          province: "",
          phone: "",
          walletAddress: "",
          roleLabel: "AGENTE OFICIAL ePay",
          isVerified: false,
        });
        return;
      }

      setLoadingProfile(true);
      try {
        const { data } = await supabase
          .from("epay_agents")
          .select("*")
          .ilike("wallet_address", address)
          .maybeSingle();

        if (!active) return;

        if (data) {
          setDbRecordFound(true);
          setProfile({
            agentId: (data.agent_id || "ID EM VERIFICAÇÃO").toUpperCase(),
            tradingName:
              data.trading_name ||
              `AGENTE ${address.slice(0, 6)}...${address.slice(-4)}`,
            city: data.city || "",
            province: data.province || "",
            phone: data.phone || data.whatsapp || "",
            walletAddress: data.wallet_address || address,
            roleLabel:
              data.role === "leader" || data.is_leader
                ? "AGENT LEADER ePay"
                : "AGENTE OFICIAL ePay",
            isVerified: Boolean(data.is_active ?? true),
          });
        } else {
          setDbRecordFound(false);
          setProfile({
            agentId: "ID EM VERIFICAÇÃO",
            tradingName: `AGENTE ${address.slice(0, 6)}...${address.slice(-4)}`,
            city: "",
            province: "",
            phone: "",
            walletAddress: address,
            roleLabel: "AGENTE OFICIAL ePay",
            isVerified: false,
          });
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    void loadConnectedAgent();
    return () => {
      active = false;
    };
  }, [address, isConnected]);

  // QR Code no formato puro Blockchain (address) igual ao AgentQrPassport
  const qrPayload = isConnected && address ? address : "";
  const qrImageUrl = useMemo(() => {
    if (!qrPayload) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&bgcolor=040b14&color=10b981&data=${encodeURIComponent(
      qrPayload
    )}`;
  }, [qrPayload]);

  // Lista dinâmica das moedas ativas vinda do hook on-chain
  const activeAssetsLine = useMemo(() => {
    const order: { id: EpayAssetSymbol; label: string }[] = [
      { id: "EUSD", label: "eDollar" },
      { id: "USDT", label: "USDT" },
      { id: "ECOIN", label: "eCoin" },
      { id: "BNB", label: "BNB" },
    ];
    const active = order
      .filter((item) => tokenStatuses?.[item.id] ?? true)
      .map((item) => item.label);
    return active.length > 0 ? active.join(" • ") : "eDollar • USDT • eCoin • BNB";
  }, [tokenStatuses]);

  const handleCopyCode = () => {
    if (!profile.agentId) return;
    navigator.clipboard.writeText(profile.agentId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Download direto PNG 300 DPI
  const handleDownloadPng = async (template?: BrandingKitTemplate) => {
    if (!isConnected || !address) return;
    const target = template || selectedTemplate;
    setExporting(true);
    try {
      const canvas = await renderBrandingCanvas(
        target,
        profile,
        qrImageUrl,
        activeAssetsLine
      );
      const safeId = (profile.agentId || address.slice(0, 8)).replace(/\s+/g, "-");
      const link = document.createElement("a");
      link.download = `ePay_${target}_${safeId}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setExporting(false);
    }
  };

  // Exportação PDF Individual de Alta Resolução (A4 / Lona / Bordado)
  const handleDownloadPdf = async (template?: BrandingKitTemplate) => {
    if (!isConnected || !address) return;
    const target = template || selectedTemplate;
    setExporting(true);
    try {
      const canvas = await renderBrandingCanvas(
        target,
        profile,
        qrImageUrl,
        activeAssetsLine
      );
      const dataUrl = canvas.toDataURL("image/png");
      const isLandscape = target === "step_repeat_backdrop";

      const printWindow = window.open("", "_blank", "width=950,height=1150");
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(`
          <!DOCTYPE html>
          <html lang="pt">
          <head>
            <meta charset="UTF-8" />
            <title>ePay PDF - ${target} (${profile.agentId})</title>
            <style>
              @page { size: ${isLandscape ? "A4 landscape" : "A4 portrait"}; margin: 6mm; }
              body { margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; background: #ffffff; height: 100vh; }
              img { max-width: 100%; max-height: 98vh; object-fit: contain; border-radius: 10px; }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" alt="Material Oficial ePay" />
            <script>window.onload = function() { setTimeout(function() { window.print(); }, 300); };</script>
          </body>
          </html>
        `);
        printWindow.document.close();
      }
    } finally {
      setExporting(false);
    }
  };

  // Exportação de Catálogo Completo em PDF Multi-Páginas (Todas as 8 Peças num só PDF)
  const handleDownloadFullPackPdf = async () => {
    if (!isConnected || !address) return;
    setExporting(true);
    try {
      const pagesHtml: string[] = [];
      for (const tpl of BRANDING_TEMPLATES) {
        const canvas = await renderBrandingCanvas(
          tpl.id,
          profile,
          qrImageUrl,
          activeAssetsLine
        );
        const dataUrl = canvas.toDataURL("image/png");
        pagesHtml.push(`
          <div class="page">
            <img src="${dataUrl}" alt="${tpl.title}" />
          </div>
        `);
      }

      const printWindow = window.open("", "_blank", "width=950,height=1150");
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(`
          <!DOCTYPE html>
          <html lang="pt">
          <head>
            <meta charset="UTF-8" />
            <title>Kit Completo ePay Branding - ${profile.agentId}</title>
            <style>
              @page { size: A4 portrait; margin: 6mm; }
              body { margin: 0; padding: 0; background: #ffffff; }
              .page { page-break-after: always; display: flex; align-items: center; justify-content: center; height: 97vh; }
              .page:last-child { page-break-after: auto; }
              img { max-width: 100%; max-height: 95vh; object-fit: contain; border-radius: 10px; }
            </style>
          </head>
          <body>
            ${pagesHtml.join("")}
            <script>window.onload = function() { setTimeout(function() { window.print(); }, 450); };</script>
          </body>
          </html>
        `);
        printWindow.document.close();
      }
    } finally {
      setExporting(false);
    }
  };

  const viewProps: AgentBrandingKitViewProps = {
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
    activeAssetsLine,
    exporting,
    copiedCode,
    handleCopyCode,
    handleDownloadPng,
    handleDownloadPdf,
    handleDownloadFullPackPdf,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopAgentBrandingKit {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobileAgentBrandingKit {...viewProps} />
      </div>
    </>
  );
}
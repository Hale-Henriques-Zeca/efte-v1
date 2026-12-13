"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { createClient } from "@supabase/supabase-js";
import QRCode from "qrcode";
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

export default function AgentBrandingKit() {
  const { address, isConnected } = useAccount();

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [dbRecordFound, setDbRecordFound] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<BrandingKitTemplate>("counter_plaque");
  const [activeCategory, setActiveCategory] = useState<
    BrandingCategory | "todos"
  >("todos");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [exporting, setExporting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [profile, setProfile] = useState<AgentBrandingProfile>({
    agentCode: "",
    displayName: "",
    fullName: "",
    city: "",
    province: "",
    phone: "",
    walletAddress: "",
    roleLabel: "AGENTE OFICIAL ePay",
    isVerified: false,
  });

  // Carrega dados reais da carteira conectada a partir da base de dados Supabase
  useEffect(() => {
    let active = true;

    async function fetchSupabaseAgent() {
      if (!address) {
        setDbRecordFound(false);
        setProfile((prev) => ({
          ...prev,
          agentCode: "",
          displayName: "",
          fullName: "",
          walletAddress: "",
          isVerified: false,
        }));
        return;
      }

      setLoadingProfile(true);
      try {
        // 1. Consulta tabela epay_agents
        const { data: agentData } = await supabase
          .from("epay_agents")
          .select("*")
          .ilike("wallet_address", address)
          .maybeSingle();

        // 2. Verifica também se é Agent Leader em epay_agent_leaders (caso exista)
        const { data: leaderData } = await supabase
          .from("epay_agent_leaders")
          .select("*")
          .ilike("wallet_address", address)
          .maybeSingle();

        if (!active) return;

        const record = agentData || leaderData;
        if (record) {
          setDbRecordFound(true);
          setProfile({
            agentCode: (
              record.agent_code ||
              record.leader_code ||
              `AG-${address.slice(2, 8)}`
            ).toUpperCase(),
            displayName:
              record.business_name ||
              record.banca_name ||
              record.full_name ||
              "Agente Credenciado ePay",
            fullName: record.full_name || record.business_name || "",
            city: record.city || "Nhamatanda",
            province: record.province || "Sofala",
            phone: record.phone || record.whatsapp || "",
            walletAddress: record.wallet_address || address,
            roleLabel: leaderData
              ? "AGENT LEADER ePay"
              : "AGENTE OFICIAL ePay",
            isVerified: Boolean(record.is_active ?? record.verified ?? true),
          });
        } else {
          setDbRecordFound(false);
          setProfile({
            agentCode: `AG-${address.slice(2, 8).toUpperCase()}`,
            displayName: "Banca Oficial ePay",
            fullName: "",
            city: "Moçambique",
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

    void fetchSupabaseAgent();
    return () => {
      active = false;
    };
  }, [address]);

  const qrUrl = useMemo(() => {
    const code = encodeURIComponent(profile.agentCode || "EPAY");
    const wallet = encodeURIComponent(profile.walletAddress || "");
    return `https://efte.edenkingdom.org/eFinancialSuite/ePay/agent/withdraw?agent=${code}&wallet=${wallet}`;
  }, [profile.agentCode, profile.walletAddress]);

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(qrUrl, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#020617",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (mounted) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [qrUrl]);

  const handleCopyCode = () => {
    if (!profile.agentCode) return;
    navigator.clipboard.writeText(profile.agentCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Download direto PNG 300 DPI
  const handleDownloadPng = async (template?: BrandingKitTemplate) => {
    const target = template || selectedTemplate;
    setExporting(true);
    try {
      const canvas = await renderBrandingCanvas(target, profile, qrDataUrl);
      const link = document.createElement("a");
      link.download = `ePay_${target}_${profile.agentCode || "AGENTE"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExporting(false);
    }
  };

  // Exportação PDF Individual de Alta Resolução (A4 / Lona / Bordado)
  const handleDownloadPdf = async (template?: BrandingKitTemplate) => {
    const target = template || selectedTemplate;
    setExporting(true);
    try {
      const canvas = await renderBrandingCanvas(target, profile, qrDataUrl);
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
            <title>ePay PDF - ${target} (${profile.agentCode})</title>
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
    setExporting(true);
    try {
      const pagesHtml: string[] = [];
      for (const tpl of BRANDING_TEMPLATES) {
        const canvas = await renderBrandingCanvas(tpl.id, profile, qrDataUrl);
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
            <title>Kit Completo ePay Branding - ${profile.agentCode}</title>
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
    loadingProfile,
    dbRecordFound,
    profile,
    setProfile,
    selectedTemplate,
    setSelectedTemplate,
    activeCategory,
    setActiveCategory,
    qrDataUrl,
    qrUrl,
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
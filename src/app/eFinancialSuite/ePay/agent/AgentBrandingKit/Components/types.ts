import {
  EpayAssetSymbol,
  TokenStatusMap,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";

export type BrandingKitTemplate =
  | "counter_plaque"
  | "tariff_poster"
  | "what_is_epay"
  | "deposit_withdraw_banner"
  | "step_repeat_backdrop"
  | "tshirt_back"
  | "tshirt_front_cap"
  | "id_badge";

export type BrandingRoleLabel = "AGENTE OFICIAL ePay" | "AGENT LEADER ePay";

export type BrandingCategory = "banca" | "vestuario" | "campanha";

export interface AgentBrandingProfile {
  agentId: string;
  tradingName: string;
  city: string;
  province: string;
  phone: string;
  walletAddress: string;
  roleLabel: BrandingRoleLabel;
  isVerified: boolean;
}

export interface BrandingTemplateMeta {
  id: BrandingKitTemplate;
  category: BrandingCategory;
  title: string;
  shortTitle: string;
  subtitle: string;
  formatTag: string;
  width: number;
  height: number;
}

export const BRANDING_TEMPLATES: BrandingTemplateMeta[] = [
  {
    id: "counter_plaque",
    category: "banca",
    title: "Placa de Balcão / Cavalete",
    shortTitle: "Placa Balcão",
    subtitle: "Alto contraste (ID + Estabelecimento + QR 0x) para plastificar",
    formatTag: "A4 / A5 Balcão",
    width: 1240,
    height: 1754,
  },
  {
    id: "tariff_poster",
    category: "banca",
    title: "Cartaz Tarifário Oficial ePay",
    shortTitle: "Tarifário A4",
    subtitle: "Tabela de taxas e limites on-chain para afixar na banca",
    formatTag: "A4 Vertical",
    width: 1240,
    height: 1754,
  },
  {
    id: "id_badge",
    category: "banca",
    title: "Crachá PVC / Credencial",
    shortTitle: "Crachá PVC",
    subtitle: "Identificação oficial de Agente / Agent Leader",
    formatTag: "PVC / Cordão",
    width: 1240,
    height: 1754,
  },
  {
    id: "tshirt_back",
    category: "vestuario",
    title: "Estampa Costas (Camiseta / Colete)",
    shortTitle: "Costas Camiseta",
    subtitle: "Serigrafia / DTF 300 DPI com ID e QR gigante",
    formatTag: "300 DPI Costas",
    width: 1240,
    height: 1754,
  },
  {
    id: "tshirt_front_cap",
    category: "vestuario",
    title: "Emblema Peito / Boné / Bordado",
    shortTitle: "Peito & Boné",
    subtitle: "Logótipo compacto para bordado ou estampa frontal",
    formatTag: "1200×1200px",
    width: 1200,
    height: 1200,
  },
  {
    id: "what_is_epay",
    category: "campanha",
    title: "Cartaz Educativo: O que é ePay?",
    shortTitle: "O que é ePay?",
    subtitle: "Guia rápido de serviços para novos clientes",
    formatTag: "A4 / Social",
    width: 1240,
    height: 1754,
  },
  {
    id: "deposit_withdraw_banner",
    category: "campanha",
    title: "Banner: Deposita e Levanta Aqui",
    shortTitle: "Deposita & Levanta",
    subtitle: "Cartaz de vitrine e divulgação em redes sociais",
    formatTag: "A4 / WhatsApp",
    width: 1240,
    height: 1754,
  },
  {
    id: "step_repeat_backdrop",
    category: "campanha",
    title: "Painel / Lona de Parede (Backdrop)",
    shortTitle: "Lona Parede",
    subtitle: "Padrão institucional repetido para banca ou eventos",
    formatTag: "Lona 16:9 HD",
    width: 1920,
    height: 1080,
  },
];

export interface AgentBrandingKitViewProps {
  isConnected: boolean;
  address?: string;
  loadingProfile: boolean;
  dbRecordFound: boolean;
  profile: AgentBrandingProfile;
  setProfile: React.Dispatch<React.SetStateAction<AgentBrandingProfile>>;
  selectedTemplate: BrandingKitTemplate;
  setSelectedTemplate: (tpl: BrandingKitTemplate) => void;
  activeCategory: BrandingCategory | "todos";
  setActiveCategory: (cat: BrandingCategory | "todos") => void;
  qrImageUrl: string;
  tokenStatuses: TokenStatusMap;
  pricesUsd: Record<EpayAssetSymbol, number>;
  activeAssetsLine: string;
  exporting: boolean;
  copiedCode: boolean;
  handleCopyCode: () => void;
  handleDownloadPng: (template?: BrandingKitTemplate) => Promise<void>;
  handleDownloadPdf: (template?: BrandingKitTemplate) => Promise<void>;
  handleDownloadFullPackPdf: () => Promise<void>;
}
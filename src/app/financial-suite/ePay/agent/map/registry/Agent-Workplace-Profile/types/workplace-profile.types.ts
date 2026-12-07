export type AgentServiceType = 'CASH_IN' | 'CASH_OUT' | 'FIAT_SWAP' | 'BILL_PAYMENT' | 'KYC_SUPPORT';

export interface BusinessHours {
  open: string;
  close: string;
  isOpen: fontBoolean;
}

export interface WorkplaceProfileData {
  businessName: string;
  tradingName: string;
  category: string;
  taxId: string;
  logoUrl?: string;
  phone: string;
  whatsapp: string;
  email: string;
  country: string;
  province: string;
  city: string;
  address: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  services: AgentServiceType[];
  businessHours: {
    weekdays: BusinessHours;
    saturday: BusinessHours;
    sunday: BusinessHours;
  };
  isActive: boolean;
}

export type fontBoolean = boolean;
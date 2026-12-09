export type AgentStatus = 'ONLINE' | 'OFFLINE' | 'BUSY';

export interface AgentServices {
  cashIn: boolean;
  cashOut: boolean;
  billPayment: boolean;
  currencyExchange: boolean;
}

export interface AgentLocation {
  id: string;
  name: string;
  code: string;
  avatarUrl?: string;
  status: AgentStatus;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  address: {
    street: string;
    city: string;
    province: string;
    latitude: number;
    longitude: number;
  };
  services: AgentServices;
  workingHours: {
    open: string;
    close: string;
    isOpenNow: boolean;
  };
  contactPhone: string;
  floatBalanceUSD?: number;
  isVerified: boolean;
}
export interface AgentDatabaseProfile {
  id?: string;
  wallet_address: string;
  agent_id: string;
  full_name: string;
  trading_name: string;
  category: string;
  phone: string;
  whatsapp?: string;
  country: string;
  province: string;
  city: string;
  neighborhood?: string;
  address: string;
  latitude: number;
  longitude: number;
  services: string[];
  is_active: boolean;
  is_verified?: boolean;
}
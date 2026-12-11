export interface MerchantDatabaseProfile {
  id?: string;
  wallet_address: string;
  merchant_code: string; // Ex: "Crypto"
  trading_name: string;
  owner_name: string;
  category: string;
  phone: string;
  whatsapp?: string;
  country: string;
  province: string;
  city: string;
  address?: string;
  leader_wallet?: string;
  accepted_tokens: string[];
  is_active: boolean;
  is_verified?: boolean;
}
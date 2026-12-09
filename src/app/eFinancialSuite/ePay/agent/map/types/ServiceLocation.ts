export type ServiceType = 
  | 'ATM' 
  | 'MERCHANT' 
  | 'SERVICE_CENTER' 
  | 'CASH_POINT' 
  | 'PARTNER_OFFICE';

export interface ServiceLocation {
  id: string;
  title: string;
  category: ServiceType;
  description: string;
  iconName: string;
  address: {
    street: string;
    city: string;
    province: string;
    latitude: number;
    longitude: number;
  };
  distanceKm: number;
  isOpen247: boolean;
  isOpenNow: boolean;
  contactPhone?: string;
}
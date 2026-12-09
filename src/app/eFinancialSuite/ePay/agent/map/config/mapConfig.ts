import { AgentLocation, ServiceLocation } from '../types';

// Coordenadas Padrão (Exemplo: Sofala / Moçambique)
export const DEFAULT_MAP_CENTER = {
  latitude: -19.6200,
  longitude: 34.2500,
  zoom: 13
};

// Mock de Agentes para testes
export const MOCK_AGENTS: AgentLocation[] = [
  {
    id: 'agent-001',
    name: 'Agente Central Nhamatanda',
    code: 'EP-AGT-8821',
    status: 'ONLINE',
    rating: 4.9,
    reviewCount: 128,
    distanceKm: 0.8,
    address: {
      street: 'Av. Principal, Loja 12',
      city: 'Nhamatanda',
      province: 'Sofala',
      latitude: -19.6212,
      longitude: 34.2515
    },
    services: {
      cashIn: true,
      cashOut: true,
      billPayment: true,
      currencyExchange: false
    },
    workingHours: {
      open: '07:30',
      close: '19:00',
      isOpenNow: true
    },
    contactPhone: '+258 84 123 4567',
    floatBalanceUSD: 2500.00,
    isVerified: true
  },
  {
    id: 'agent-002',
    name: 'Kiosque ePay Mercado',
    code: 'EP-AGT-4402',
    status: 'ONLINE',
    rating: 4.7,
    reviewCount: 94,
    distanceKm: 1.5,
    address: {
      street: 'Rua do Mercado Central',
      city: 'Nhamatanda',
      province: 'Sofala',
      latitude: -19.6185,
      longitude: 34.2580
    },
    services: {
      cashIn: true,
      cashOut: true,
      billPayment: false,
      currencyExchange: true
    },
    workingHours: {
      open: '08:00',
      close: '18:00',
      isOpenNow: true
    },
    contactPhone: '+258 86 987 6543',
    floatBalanceUSD: 1200.00,
    isVerified: true
  },
  {
    id: 'agent-003',
    name: 'Ponto Express Beira Hub',
    code: 'EP-AGT-1092',
    status: 'OFFLINE',
    rating: 4.5,
    reviewCount: 42,
    distanceKm: 4.2,
    address: {
      street: 'Estrada Nacional EN6',
      city: 'Beira Suburb',
      province: 'Sofala',
      latitude: -19.6290,
      longitude: 34.2400
    },
    services: {
      cashIn: true,
      cashOut: false,
      billPayment: true,
      currencyExchange: false
    },
    workingHours: {
      open: '08:00',
      close: '17:00',
      isOpenNow: false
    },
    contactPhone: '+258 82 555 1234',
    floatBalanceUSD: 0.00,
    isVerified: false
  }
];

// Mock de Serviços / ATMs
export const MOCK_SERVICES: ServiceLocation[] = [
  {
    id: 'srv-001',
    title: 'ePay Smart ATM - Nhamatanda',
    category: 'ATM',
    description: 'Depósitos e levantamentos automáticos 24/7 em USD/MZN.',
    iconName: 'atm',
    address: {
      street: 'Praça da Independência',
      city: 'Nhamatanda',
      province: 'Sofala',
      latitude: -19.6205,
      longitude: 34.2530
    },
    distanceKm: 0.5,
    isOpen247: true,
    isOpenNow: true
  },
  {
    id: 'srv-002',
    title: 'Supermercado Sol - Parceiro ePay',
    category: 'MERCHANT',
    description: 'Pagamento por QR Code e eDollar aceites nas caixas.',
    iconName: 'store',
    address: {
      street: 'Av. Comercial, nº 45',
      city: 'Nhamatanda',
      province: 'Sofala',
      latitude: -19.6225,
      longitude: 34.2490
    },
    distanceKm: 1.1,
    isOpen247: false,
    isOpenNow: true,
    contactPhone: '+258 84 000 1122'
  }
];
export const REFERRAL_REGISTRY_ADDRESS =
  process.env.NEXT_PUBLIC_REFERRAL_REGISTRY_ADDRESS || '0x0000000000000000000000000000000000000000';

export const REFERRAL_REGISTRY_ABI = [
  'function registerCode(string calldata code) external',
  'function getMyCodes(address user) external view returns (string[] memory)',
  'function resolveCode(string calldata code) external view returns (address)',
  'event CodeRegistered(address indexed user, string code)',
];

export const REGISTRATION_CONFIG = {
  title: 'Central da Conta Agente ePay',
  subtitle: 'Conecte sua carteira para gerir seu ID On-Chain, localização GPRS, comissões e salário semanal.',
  countries: [
    { code: 'MZ', name: 'Moçambique', dialCode: '+258' },
    { code: 'AO', name: 'Angola', dialCode: '+244' },
    { code: 'PT', name: 'Portugal', dialCode: '+351' },
    { code: 'BR', name: 'Brasil', dialCode: '+55' },
  ],
  servicesList: [
    { id: 'CASH_IN', label: 'Depósitos (Cash-In)' },
    { id: 'CASH_OUT', label: 'Levantamentos (Cash-Out)' },
    { id: 'FIAT_SWAP', label: 'Troca Fiat / M-Pesa' },
    { id: 'ECOIN_BUY', label: 'Venda Direta eCoin' },
  ],
};
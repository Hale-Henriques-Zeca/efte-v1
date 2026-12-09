import { MapCategory } from '../types';

export interface CategoryOption {
  id: MapCategory;
  label: string;
  icon: string;
  description: string;
  badgeColor: string;
}

export const MAP_CATEGORIES: CategoryOption[] = [
  {
    id: 'ALL',
    label: 'Todos',
    icon: '🌐',
    description: 'Visualizar todos os pontos do ecossistema ePay',
    badgeColor: 'border-slate-700 bg-slate-800/80 text-slate-300'
  },
  {
    id: 'AGENTS',
    label: 'Agentes ePay',
    icon: '👤',
    description: 'Pontos autorizados para Cash-In, Cash-Out e suporte',
    badgeColor: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
  },
  {
    id: 'SERVICES',
    label: 'Serviços & ATMs',
    icon: '🏪',
    description: 'Caixas automáticos, parceiros comerciais e escritórios',
    badgeColor: 'border-amber-500/30 bg-amber-500/10 text-amber-400'
  },
  {
    id: 'LOCATIONS',
    label: 'Locais Chave',
    icon: '📍',
    description: 'Centros ePay e hubs de liquidez regionais',
    badgeColor: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
  },
  {
    id: 'NEARBY',
    label: 'Perto de Mim',
    icon: '📡',
    description: 'Locais e agentes mais próximos com base na sua posição GPS',
    badgeColor: 'border-red-500/30 bg-red-500/10 text-red-400'
  }
];
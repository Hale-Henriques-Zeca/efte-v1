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
    description: 'Visualizar todos os pontos',
    badgeColor: 'blue',
  },
  {
    id: 'AGENTS',
    label: 'Agentes ePay',
    icon: '👤',
    description: 'Encontrar agentes ePay',
    badgeColor: 'emerald',
  },
  {
    id: 'MERCHANTS',
    label: 'Comerciantes',
    icon: '🏪',
    description: 'Encontrar comerciantes',
    badgeColor: 'amber',
  },
  {
    id: 'ATMS',
    label: 'ATMs',
    icon: '🏧',
    description: 'Encontrar ATMs',
    badgeColor: 'purple',
  },
  {
    id: 'SERVICES',
    label: 'Serviços',
    icon: '🛠️',
    description: 'Encontrar serviços',
    badgeColor: 'cyan',
  },
];
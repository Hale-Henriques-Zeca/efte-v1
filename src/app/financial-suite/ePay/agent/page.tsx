// app/financial-suite/ePay/agent/page.tsx
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  History,
  Map,
  Star,
  UserPlus,
  Coins,
} from 'lucide-react';

const agentActions = [
  {
    label: 'Conta do Agente',
    sublabel: 'Carteira, ID, Salário & Config',
    href: '/financial-suite/ePay/agent/register',
    icon: UserPlus,
    color: 'border-red-600 bg-red-950/20 text-red-500',
  },
  {
    label: 'Depósito (Comprar)',
    sublabel: 'Comprar crypto via Agente',
    href: '/financial-suite/ePay/agent/deposit',
    icon: ArrowDownLeft,
    color: 'border-emerald-600 bg-emerald-950/20 text-emerald-500',
  },
  {
    label: 'Levantamento (Vender)',
    sublabel: 'Vender/trocar crypto por Cash físico',
    href: '/financial-suite/ePay/agent/withdraw',
    icon: ArrowUpRight,
    color: 'border-amber-600 bg-amber-950/20 text-amber-500',
  },
  {
    label: 'Comprar eCoin',
    sublabel: 'Aquisição Direta Ecosystem/Mercado',
    href: '/financial-suite/ePay/agent/buy-ecoin',
    icon: Coins,
    color: 'border-yellow-500 bg-yellow-950/20 text-yellow-400',
  },
  {
    label: 'Transferir',
    sublabel: 'Envio Instantâneo',
    href: '/financial-suite/ePay/agent/transfer',
    icon: ArrowRightLeft,
    color: 'border-blue-600 bg-blue-950/20 text-blue-500',
  },
  {
    label: 'Mapa de Agentes',
    sublabel: 'Localizar Ponto & Liquidez',
    href: '/financial-suite/ePay/agent/map',
    icon: Map,
    color: 'border-green-600 bg-green-950/20 text-green-500',
  },
  {
    label: 'Histórico',
    sublabel: 'Registos de Operações',
    href: '/financial-suite/ePay/agent/history',
    icon: History,
    color: 'border-slate-600 bg-slate-900 text-slate-300',
  },
  {
    label: 'Reputação',
    sublabel: 'Avaliações & Confiança',
    href: '/financial-suite/ePay/agent/reputation',
    icon: Star,
    color: 'border-yellow-500 bg-yellow-950/20 text-yellow-400',
  },
];

export default function AgentDashboardPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      {/* Top Bar e Status */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-bold tracking-widest text-emerald-500 uppercase">
            Rede Presencial
          </span>
          <h1 className="text-3xl font-black">Painel do Agente ePay</h1>
        </div>
        <Link
          href="/financial-suite/ePay/agent/register"
          className="flex items-center gap-3 bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2 rounded-xl transition-colors"
        >
          <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-sm font-medium text-slate-300">
            Agente Ativo: <strong className="text-white">Leader Hale</strong>
          </span>
        </Link>
      </div>

      {/* Grid de Botões de Ação Prontos */}
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {agentActions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              href={act.href}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl border ${act.color} hover:scale-105 transition-all duration-200 text-center gap-2 shadow-lg`}
            >
              <Icon className="w-8 h-8 mb-1" />
              <span className="font-bold text-sm leading-snug">{act.label}</span>
              <span className="text-[11px] text-slate-400 font-medium leading-tight">
                {act.sublabel}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
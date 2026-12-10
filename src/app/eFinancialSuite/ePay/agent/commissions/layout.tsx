'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { CommissionSidebar, MobileBar } from './Components';

export default function CommissionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || '';

  let currentPath: 'commissions' | 'instruments' | 'policy' | 'agent' = 'commissions';
  if (pathname.includes('/fee-policy')) {
    currentPath = 'policy';
  } else if (pathname.includes('/instruments')) {
    currentPath = 'instruments';
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Barra superior exclusiva Mobile (< lg) */}
      <MobileBar />

      {/* Sidebar lateral fixa exclusiva Desktop/Windows (lg+) */}
      <div className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <CommissionSidebar currentPath={currentPath} />
        </div>
      </div>

      {/* Área dinâmica das páginas (page.tsx e sub-rotas de instruments) */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}
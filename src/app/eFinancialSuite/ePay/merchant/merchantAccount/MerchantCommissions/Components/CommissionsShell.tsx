'use client';

import React from 'react';
import { CommissionTabProvider } from './CommissionTabContext';
import MobileBar from './MobileBar';
import CommissionSidebar from './CommissionSidebar';

export default function CommissionsShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CommissionTabProvider>
      <section className="min-h-screen w-full bg-[#070B12] text-white selection:bg-[#D4AF37]/30 selection:text-[#F9D13E] flex flex-col lg:flex-row">
        {/* Navegação Inferior Flutuante Mobile (< lg) */}
        <MobileBar />

        {/* Sidebar Lateral Fixa Desktop/Windows (lg+) */}
        <div className="hidden lg:block lg:w-68 lg:shrink-0">
          <div className="sticky top-0 h-screen">
            <CommissionSidebar />
          </div>
        </div>

        {/* Conteúdo Dinâmico */}
        <div className="flex-1 min-w-0">{children}</div>
      </section>
    </CommissionTabProvider>
  );
}
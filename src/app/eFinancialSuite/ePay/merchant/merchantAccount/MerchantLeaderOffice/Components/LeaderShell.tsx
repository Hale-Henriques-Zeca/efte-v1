'use client';

import React from 'react';
import { LeaderTabProvider } from './LeaderTabContext';
import LeaderSidebar from './LeaderSidebar';
import LeaderMobileBar from './LeaderMobileBar';

export default function LeaderShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LeaderTabProvider>
      <section
        translate="no"
        className="notranslate min-h-screen w-full bg-[#020617] text-slate-100 selection:bg-amber-500/30 selection:text-amber-200 flex font-sans relative overflow-x-hidden"
      >
        {/* Ambient Glows */}
        <div className="fixed -top-24 -right-20 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed top-1/3 left-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed -bottom-24 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Sidebar Desktop Fixa */}
        <LeaderSidebar />

        {/* Barra Inferior Flutuante Mobile */}
        <LeaderMobileBar />

        {/* Conteúdo Dinâmico */}
        <div className="flex-1 min-w-0 relative z-10">{children}</div>
      </section>
    </LeaderTabProvider>
  );
}
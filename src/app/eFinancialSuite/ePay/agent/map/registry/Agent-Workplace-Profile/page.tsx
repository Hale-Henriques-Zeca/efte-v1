'use client';

import React from 'react';
import { WorkplaceProfileHeader } from './Components/WorkplaceProfileHeader';
import { WorkplaceProfileForm } from './Components/WorkplaceProfileForm';

export default function WorkplaceProfilePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 relative overflow-hidden">
      {/* Dynamic Glow Backgrounds */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <WorkplaceProfileHeader />
        <WorkplaceProfileForm />
      </div>
    </main>
  );
}
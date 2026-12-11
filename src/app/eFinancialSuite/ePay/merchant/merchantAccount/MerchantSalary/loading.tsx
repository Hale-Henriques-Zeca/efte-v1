import React from 'react';

export default function SalaryLoading() {
  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-100 p-4 sm:p-6 lg:p-10 space-y-6 animate-pulse">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-28 rounded-3xl bg-slate-900/80 border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 rounded-2xl bg-slate-900/70 border border-slate-800" />
          <div className="h-24 rounded-2xl bg-slate-900/70 border border-slate-800" />
          <div className="h-24 rounded-2xl bg-slate-900/70 border border-slate-800" />
        </div>
        <div className="h-36 rounded-3xl bg-slate-900/80 border border-purple-500/20" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-32 rounded-3xl bg-slate-900/70 border border-slate-800" />
          <div className="h-32 rounded-3xl bg-slate-900/70 border border-slate-800" />
          <div className="h-32 rounded-3xl bg-slate-900/70 border border-slate-800" />
          <div className="h-32 rounded-3xl bg-slate-900/70 border border-slate-800" />
        </div>
        <div className="h-80 rounded-3xl bg-slate-900/70 border border-slate-800" />
      </div>
    </div>
  );
}
export default function AgentDepositLoading() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-4 md:p-8 flex items-center justify-center relative overflow-hidden">
      <div className="absolute -top-24 -left-20 w-80 h-80 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-10 w-80 h-80 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl mx-auto bg-[#07111e]/95 border border-emerald-500/25 rounded-3xl p-6 md:p-8 space-y-6 animate-pulse">
        <div className="space-y-2 border-b border-slate-800/80 pb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <div className="h-3 w-44 rounded bg-slate-800 ml-1" />
          </div>
          <div className="h-8 w-64 rounded-xl bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-800/70" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="h-14 rounded-xl bg-slate-800/70" />
          <div className="h-14 rounded-xl bg-slate-800/70" />
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          <div className="h-20 rounded-xl bg-slate-800/70" />
          <div className="h-20 rounded-xl bg-slate-800/70" />
          <div className="h-20 rounded-xl bg-slate-800/70" />
          <div className="h-20 rounded-xl bg-slate-800/70" />
        </div>
        <div className="h-24 rounded-xl bg-slate-800/70" />
        <div className="h-12 rounded-xl bg-emerald-900/40" />
      </div>
    </div>
  );
}
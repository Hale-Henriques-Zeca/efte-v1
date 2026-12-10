export default function AgentLeaderOfficeLoading() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 pt-22 lg:pt-28 pb-32 lg:pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="bg-[#07111e] border border-slate-800 rounded-3xl p-6 space-y-3">
          <div className="h-4 w-48 bg-amber-500/20 rounded-full" />
          <div className="h-8 w-80 bg-slate-800 rounded-xl" />
          <div className="h-3.5 w-2/3 bg-slate-800/70 rounded-lg" />
        </div>

        <div className="bg-[#07111e] border border-amber-500/20 rounded-3xl p-6 h-36" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-40 bg-[#07111e] border border-slate-800 rounded-3xl p-4"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 bg-[#07111e] border border-slate-800 rounded-3xl" />
          <div className="lg:col-span-5 h-80 bg-[#07111e] border border-slate-800 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
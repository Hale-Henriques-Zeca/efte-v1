export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
        <span className="absolute text-xl">🗺️</span>
      </div>
      <div className="mt-4 text-center space-y-1">
        <h3 className="text-sm font-bold text-slate-200">A carregar o ePay Map...</h3>
        <p className="text-xs text-slate-500">A inicializar serviços de geolocalização e diretório de agentes.</p>
      </div>
    </div>
  );
}
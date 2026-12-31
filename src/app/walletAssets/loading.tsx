export default function WalletAssetsLoading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6">
      <div className="bg-white border border-[#0B5ED7]/20 rounded-2xl px-6 py-4 flex items-center gap-3">
        <div className="w-4 h-4 rounded-full border-2 border-[#0B5ED7] border-t-[#1E9B4B] animate-spin" />
        <span className="text-xs font-bold text-[#0b1f3b]">Carregando ativos da carteira...</span>
      </div>
    </div>
  );
}
'use client';

import React from 'react';

interface WorkplaceSaveButtonProps {
  isSaving: boolean;
  onSave: () => void;
}

export const WorkplaceSaveButton: React.FC<WorkplaceSaveButtonProps> = ({ isSaving, onSave }) => {
  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={onSave}
        disabled={isSaving}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.99] flex items-center justify-center gap-2"
      >
        {isSaving ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
            <span>Guardando Dados do Ponto...</span>
          </>
        ) : (
          <>
            <span>💾 Guardar e Ativar Perfil Comercial</span>
          </>
        )}
      </button>
    </div>
  );
};
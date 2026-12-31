"use client";

import React from "react";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="bg-white border border-[#0B5ED7]/20 rounded-2xl px-6 py-5 flex items-center gap-3 shadow-sm">
        <div className="w-5 h-5 rounded-full border-2 border-[#0B5ED7] border-t-[#1E9B4B] animate-spin" />
        <span className="text-xs font-bold text-[#0b1f3b]">Carregando ECM Bot (EFTE)...</span>
      </div>
    </div>
  );
}
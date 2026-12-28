"use client";

import { Check } from "lucide-react";
import { apagarLancamento, avisarSalvo, useAviso } from "@/lib/caixa-store";

/** Confirmação depois de salvar, com a chance de desfazer. Some sozinha. */
export function AvisoSalvo() {
  const aviso = useAviso();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 mx-auto max-w-md">
      {aviso && (
        <div key={aviso.id} className="vidro aviso-entra pointer-events-auto flex items-center gap-3 rounded-full py-1.5 pr-2 pl-4 text-sm">
          <Check size={18} className="shrink-0 text-kiwi" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{aviso.texto}</span>
          <button
            onClick={() => {
              if (apagarLancamento(aviso.id)) avisarSalvo(null);
            }}
            className="min-h-11 rounded-full px-3 font-semibold text-kiwi hover:bg-white/10"
          >
            Desfazer
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const telasCaixa = ["/", "/novo", "/calendario", "/historico", "/metricas", "/ajustes"];

/** Topo das telas de análise. No caixa ele some, para os números de exemplo não se misturarem com os reais. */
export function TopoAnalise({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (telasCaixa.includes(pathname)) return null;
  return (
    <>
      {children}
      {pathname !== "/onboarding" && (
        <p className="border-b border-line bg-warn/10 px-4 py-2.5 text-xs text-warn lg:px-10">
          Esta tela ainda usa dados de exemplo. O que vocês anotam no Caixa não aparece aqui por enquanto.
        </p>
      )}
    </>
  );
}

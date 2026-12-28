"use client";

import { useRouter } from "next/navigation";

export const SEM_SALVAR = "O navegador não deixou salvar neste aparelho. Verifique o espaço livre ou se está em modo privado.";

/**
 * Sai do formulário para a tela de onde se veio, desfazendo `passos` do histórico.
 * Se o app foi aberto direto no formulário (atalho do ícone, recarregar), não há tela
 * nossa atrás: vai para o Caixa.
 */
export function useVoltar() {
  const router = useRouter();
  return (passos: number) => {
    const carga = performance.getEntriesByType("navigation")[0];
    const abriuNoForm = carga ? new URL(carga.name, location.href).pathname === "/novo" : true;
    if (abriuNoForm) router.push("/");
    else window.history.go(-passos);
  };
}

"use client";

import { useEffect, useRef, useState } from "react";

/** Quanto dura a contagem, seja qual for a diferença entre os valores. */
const CONTAGEM_MS = 700;

/**
 * Quando `valor` muda, conta do que está na tela até o novo, desacelerando no fim.
 * Ao abrir a tela já mostra o valor certo, sem contar do zero. Se mudar no meio, segue de onde está.
 */
export function useContagem(valor: number) {
  const [mostrado, setMostrado] = useState(valor);
  const naTela = useRef(valor);

  useEffect(() => {
    const de = naTela.current;
    if (de === valor) return;
    const dura = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : CONTAGEM_MS;
    let inicio: number | undefined;
    let quadro = requestAnimationFrame(function passo(agora) {
      inicio ??= agora;
      const p = dura ? Math.min(1, (agora - inicio) / dura) : 1;
      naTela.current = p === 1 ? valor : Math.round(de + (valor - de) * (1 - (1 - p) ** 4));
      setMostrado(naTela.current);
      if (p < 1) quadro = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(quadro);
  }, [valor]);

  return mostrado;
}

/** Número que conta até o novo valor quando muda. `valor` é inteiro (centavos ou %). */
export function Numero({ valor, formato }: { valor: number; formato: (v: number) => string }) {
  return <>{formato(useContagem(valor))}</>;
}

"use client";

import Link from "next/link";
import { filtrar } from "@/lib/caixa-store";
import type { Dono } from "@/lib/data";
import { IconeCategoria, corCategoria, euros, historicoDe } from "./comuns";
import { Numero } from "./numero";

const LARGURA = 320;
const ALTURA = 230;
const RAIO_MAX = 66;
/** Abaixo disto não dá para ver o ícone nem tocar; só as menores ficam um pouco maiores do que o valor pede. */
const RAIO_MIN = 16;
const ESPACO = 3;
/** A partir deste raio cabe o valor escrito. */
const RAIO_COM_VALOR = 28;

type Bolha = { categoria: string; centavos: number; x: number; y: number; r: number };

/**
 * Junta as bolhas em volta da maior, sem sobrepor. A área (e não o diâmetro) segue o valor.
 * Cada uma entra encostada em outras duas, no lugar livre mais perto do centro; a altura
 * pesa mais na conta, para o conjunto se espalhar para os lados.
 */
function encaixar(categorias: { categoria: string; centavos: number }[]): { bolhas: Bolha[]; altura: number } {
  const maior = categorias[0].centavos;
  const postas: Bolha[] = [];
  for (const c of categorias) {
    const r = Math.max(RAIO_MIN, RAIO_MAX * Math.sqrt(c.centavos / maior));
    let melhor = { x: 0, y: 0 };
    let custo = postas.length ? Infinity : 0;
    const tentar = (x: number, y: number) => {
      const novo = x * x + 2.6 * y * y;
      if (novo >= custo - 0.01) return;
      if (postas.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + ESPACO - 0.01)) return;
      custo = novo;
      melhor = { x, y };
    };
    postas.forEach((a, i) => {
      const da = a.r + r + ESPACO;
      for (const lado of [1, -1]) tentar(a.x + lado * da, a.y);
      for (const b of postas.slice(i + 1)) {
        const db = b.r + r + ESPACO;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > da + db) continue;
        // Os dois pontos em que a nova encosta em `a` e em `b` ao mesmo tempo.
        const t = (da * da - db * db + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, da * da - t * t));
        const ux = (b.x - a.x) / d;
        const uy = (b.y - a.y) / d;
        for (const lado of [1, -1]) tentar(a.x + t * ux - lado * h * uy, a.y + t * uy + lado * h * ux);
      }
    });
    postas.push({ ...c, ...melhor, r });
  }

  const esq = Math.min(...postas.map((p) => p.x - p.r));
  const dir = Math.max(...postas.map((p) => p.x + p.r));
  const topo = Math.min(...postas.map((p) => p.y - p.r));
  const base = Math.max(...postas.map((p) => p.y + p.r));
  const escala = Math.min(1, LARGURA / (dir - esq), ALTURA / (base - topo));
  return {
    bolhas: postas.map((p) => ({ ...p, x: (p.x - (esq + dir) / 2) * escala, y: (p.y - topo) * escala, r: p.r * escala })),
    altura: (base - topo) * escala,
  };
}

/** Quanto foi para cada categoria no mês, pelo tamanho. Tocar abre os lançamentos dela. `categorias` vem da maior para a menor. */
export function Bolhas({ conta, categorias }: { conta: Dono; categorias: { categoria: string; centavos: number }[] }) {
  if (categorias.length === 0) return null;
  const { bolhas, altura } = encaixar(categorias);
  return (
    <ul aria-label="Gastos do mês por categoria" className="relative mt-6 motion-safe:transition-[height] motion-safe:duration-500" style={{ height: altura }}>
      {bolhas.map((b) => (
        <li
          key={b.categoria}
          className="absolute motion-safe:transition-all motion-safe:duration-500"
          style={{ left: `calc(50% + ${(b.x - b.r).toFixed(1)}px)`, top: b.y - b.r, width: b.r * 2, height: b.r * 2 }}
        >
          <Link
            href={historicoDe(b.categoria)}
            // Nas métricas pode estar em "Tudo": abre com a mesma conta do calendário.
            onClick={() => filtrar({ conta })}
            draggable={false}
            title={`${b.categoria}: ${euros(b.centavos)}`}
            aria-label={`${b.categoria}: ${euros(b.centavos)}`}
            className="flex size-full flex-col items-center justify-center rounded-full bg-linear-to-b from-transparent to-black/25 text-white transition-[filter] hover:brightness-110"
            style={{ backgroundColor: corCategoria(b.categoria) }}
          >
            <IconeCategoria categoria={b.categoria} size={b.r * (b.r >= RAIO_COM_VALOR ? 0.6 : 0.95)} />
            {b.r >= RAIO_COM_VALOR && (
              <span className="font-arredondada leading-tight font-semibold tabular-nums" style={{ fontSize: Math.max(12, b.r * 0.34) }}>
                <Numero valor={b.centavos} formato={(v) => `${Math.round(v / 100).toLocaleString("pt-BR")} €`} />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

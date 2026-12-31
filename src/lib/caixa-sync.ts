"use client";

/**
 * Troca o livro caixa deste aparelho com o Supabase: envia a fila e baixa o que mudou.
 * Se os dois editaram o mesmo lançamento, vale a edição mais recente.
 */
import { useSyncExternalStore } from "react";
import { comNomeAtual, type Lancamento } from "./caixa";
import { esquecerCaixa, gravar, lancamentoValido, ler, quandoMudar, type Fila } from "./caixa-store";
import { encerrarSessao } from "./conta-store";
import type { Dono } from "./data";
import { esquecerFotos, sincronizarFotos } from "./fotos-store";
import { supabase } from "./supabase";

const PAGINA = 1000;

type Linha = {
  id: string;
  data: string;
  tipo: string;
  centavos: number;
  categoria: string;
  descricao: string;
  conta: string;
  conta_destino: string | null;
  pessoa: string;
  criado_em: string;
  atualizado_em: string;
};

const paraLinha = (l: Lancamento): Linha => ({
  id: l.id,
  data: l.data,
  tipo: l.tipo,
  centavos: l.centavos,
  categoria: l.categoria,
  descricao: l.descricao,
  conta: l.conta,
  conta_destino: l.contaDestino ?? null,
  pessoa: l.pessoa,
  criado_em: l.criadoEm,
  atualizado_em: l.atualizadoEm,
});

function deLinha(l: Linha): Lancamento {
  const x = {
    id: l.id,
    data: l.data,
    tipo: l.tipo,
    centavos: l.centavos,
    categoria: l.categoria,
    descricao: l.descricao,
    conta: l.conta,
    contaDestino: l.conta_destino ?? undefined,
    pessoa: l.pessoa,
    // Mesmo formato do aparelho, para comparar as datas como texto.
    criadoEm: new Date(l.criado_em).toISOString(),
    atualizadoEm: new Date(l.atualizado_em).toISOString(),
  };
  if (!lancamentoValido(x)) throw new Error("lançamento inválido no banco");
  return comNomeAtual(x);
}

const partes = <T,>(lista: T[], n: number) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, (i + 1) * n));

async function baixar(banco: NonNullable<typeof supabase>) {
  const m = new Map<string, Lancamento>();
  for (let de = 0; ; de += PAGINA) {
    const { data } = await banco
      .from("lancamentos")
      .select("*")
      .order("id")
      .range(de, de + PAGINA - 1)
      .throwOnError();
    for (const l of data as Linha[]) m.set(l.id, deLinha(l));
    if (data.length < PAGINA) return m;
  }
}

/** Uma ida e volta. Devolve true se algo mudou na tela enquanto isso e falta enviar. */
async function rodada(banco: NonNullable<typeof supabase>, valida: () => boolean): Promise<boolean> {
  const remotos = await baixar(banco);
  const saldosBanco = (await banco.from("saldos_iniciais").select("conta, centavos").throwOnError()).data as { conta: Dono; centavos: number }[];
  const saldos: Record<Dono, number> = { casal: 0, a: 0, b: 0 };
  for (const s of saldosBanco) saldos[s.conta] = s.centavos;
  if (!valida()) return false;

  // Primeira vez neste aparelho: envia tudo o que já estava anotado nele, sem trocar os saldos do banco.
  const primeira = gravar((d) =>
    d.fila
      ? d
      : {
          ...d,
          fila: {
            enviar: d.lancamentos.map((l) => l.id),
            apagar: [],
            saldos: (["casal", "a", "b"] as const).filter((c) => d.saldosIniciais[c] !== 0 && !saldosBanco.some((s) => s.conta === c)),
          },
        },
  );
  const d = ler();
  if (!primeira || !d.fila) throw new Error("sem espaço no aparelho");
  const { fila } = d;

  const enviar = d.lancamentos.filter((l) => {
    const r = remotos.get(l.id);
    return fila.enviar.includes(l.id) && (!r || l.atualizadoEm > r.atualizadoEm);
  });
  for (const p of partes(enviar, 500)) await banco.from("lancamentos").upsert(p.map(paraLinha)).throwOnError();
  for (const p of partes(fila.apagar, 100)) await banco.from("lancamentos").delete().in("id", p).throwOnError();
  if (fila.saldos.length)
    await banco
      .from("saldos_iniciais")
      .upsert(fila.saldos.map((conta) => ({ conta, centavos: d.saldosIniciais[conta] })))
      .throwOnError();
  if (!valida()) return false;

  for (const l of enviar) remotos.set(l.id, l);
  for (const id of fila.apagar) remotos.delete(id);
  for (const c of fila.saldos) saldos[c] = d.saldosIniciais[c];

  // O que mudou na tela durante o envio continua valendo e na fila.
  const enviados = new Map(d.lancamentos.map((l) => [l.id, l.atualizadoEm]));
  const ok = gravar((agora) => {
    const f = agora.fila ?? { enviar: [], apagar: [], saldos: [] };
    const locais = new Map(agora.lancamentos.map((l) => [l.id, l]));
    const resto: Fila = {
      enviar: f.enviar.filter((id) => locais.has(id) && !(fila.enviar.includes(id) && enviados.get(id) === locais.get(id)!.atualizadoEm)),
      apagar: f.apagar.filter((id) => !fila.apagar.includes(id)),
      saldos: f.saldos.filter((c) => !(fila.saldos.includes(c) && d.saldosIniciais[c] === agora.saldosIniciais[c])),
    };
    const juntos = new Map(remotos);
    for (const id of resto.enviar) juntos.set(id, locais.get(id)!);
    for (const id of resto.apagar) juntos.delete(id);
    const saldosIniciais = { ...saldos };
    for (const c of resto.saldos) saldosIniciais[c] = agora.saldosIniciais[c];
    return { ...agora, lancamentos: [...juntos.values()], saldosIniciais, fila: resto };
  });
  if (!ok) throw new Error("sem espaço no aparelho");
  return faltaEnviar();
}

export function faltaEnviar() {
  const { fila } = ler();
  return !!fila && fila.enviar.length + fila.apagar.length + fila.saldos.length > 0;
}

/* ───────────────────────── Quando sincronizar ───────────────────────── */

export type EstadoSync = "sincronizando" | "ok" | "erro";
let estado: EstadoSync = "sincronizando";
const ouvintes = new Set<() => void>();
function mudarEstado(e: EstadoSync) {
  if (estado === e) return;
  estado = e;
  ouvintes.forEach((f) => f());
}

export const useSync = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => {
        ouvintes.delete(f);
      };
    },
    () => estado,
    () => "sincronizando" as const,
  );

let ligado = false;
/** Muda ao entrar e ao sair: uma ida antiga não pode gravar na sessão seguinte. */
let vez = 0;
let andando: Promise<void> | null = null;
let deNovo = false;

export function sincronizar(): Promise<void> {
  if (!supabase || !ligado) return Promise.resolve();
  if (andando) {
    deNovo = true;
    return andando;
  }
  const banco = supabase;
  const minha = vez;
  const valida = () => ligado && vez === minha;
  mudarEstado("sincronizando");
  andando = (async () => {
    try {
      do {
        deNovo = false;
        if (await rodada(banco, valida)) deNovo = true;
      } while (deNovo && valida());
      if (valida()) await sincronizarFotos(banco);
      if (valida()) mudarEstado("ok");
    } catch (e) {
      console.warn("Kiwi: não sincronizou", e);
      if (valida()) mudarEstado("erro");
    } finally {
      andando = null;
      // Mudou durante o envio das fotos, ou outra pessoa entrou neste meio tempo.
      if (ligado && (deNovo || !valida())) {
        deNovo = false;
        void sincronizar();
      }
    }
  })();
  return andando;
}

/** Sincroniza agora, a cada mudança, ao voltar para o app e quando a internet volta. */
export function ligarSync() {
  ligado = true;
  vez++;
  const agora = () => void sincronizar();
  const aoVoltar = () => {
    if (document.visibilityState === "visible") agora();
  };
  quandoMudar(agora);
  window.addEventListener("online", agora);
  document.addEventListener("visibilitychange", aoVoltar);
  const relogio = setInterval(aoVoltar, 60_000);
  agora();
  return () => {
    ligado = false;
    vez++;
    quandoMudar(() => {});
    window.removeEventListener("online", agora);
    document.removeEventListener("visibilitychange", aoVoltar);
    clearInterval(relogio);
  };
}

/** Sai da conta e limpa a cópia do aparelho. Devolve false se ainda há algo que não foi enviado. */
export async function sair(): Promise<boolean> {
  await sincronizar();
  if (estado !== "ok" || !ler().fila || faltaEnviar()) return false;
  ligado = false;
  vez++;
  await encerrarSessao();
  esquecerCaixa();
  esquecerFotos();
  return true;
}

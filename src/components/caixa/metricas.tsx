"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Bars } from "@/components/charts";
import { Avatar, OrigemTag, Ring, cx } from "@/components/ui";
import { contasCaixa, diaLocal, emCaixa, gastosPorCategoria, mesDe, metasGasto, nomeMes, resumir, somarMes } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { money0, pct } from "@/lib/format";
import { BarraMeta, Barrinhas, BolinhaCategoria, ComCaixa, DegradeConta, FiltroContas, Passador, Segmentos, Transferido, ValorGrande, corDaMeta, euros, historicoDe, nomeConta, porcentoDaMeta } from "./comuns";
import { Numero } from "./numero";

const inicial = (texto: string) => texto.charAt(0).toUpperCase();
const doisDigitos = (n: number) => String(n).padStart(2, "0");
const diasSemana = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

const inteiro = (centavos: number) => Math.round(centavos / 100).toLocaleString("pt-BR");
const reais0 = (centavos: number) => `${centavos < 0 ? "− " : ""}${money0(Math.abs(centavos) / 100)}`;

/** Soma só as categorias com meta por mês, para comparar com o plano o que faz parte dele. */
function GastosVsPlano({ gastos }: { gastos: Map<string, number> }) {
  const doPlano = Object.entries(metasGasto).filter(([, m]) => m.por === "mes");
  const plano = doPlano.reduce((s, [, m]) => s + m.centavos, 0);
  const gasto = doPlano.reduce((s, [c]) => s + (gastos.get(c) ?? 0), 0);
  return (
    <section className="cartao mb-4 flex items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <h2 className="font-semibold">Gastos vs plano</h2>
        <ValorGrande centavos={gasto} className="mt-2 text-[2rem] leading-none" />
        <p className="mt-2 text-sm text-muted tabular-nums">de {inteiro(plano)} € planejados</p>
      </div>
      <Ring
        value={(gasto / plano) * 100}
        size={92}
        stroke={9}
        color={corDaMeta(gasto, plano)}
        label={<span className="text-lg font-semibold tabular-nums"><Numero valor={porcentoDaMeta(gasto, plano)} formato={String} />%</span>}
      />
    </section>
  );
}

/** Quanto já foi gasto de cada meta, no mês ou no ano. Tocar abre os lançamentos da categoria. */
function Metas({ gastos, gastosAno }: { gastos: Map<string, number>; gastosAno: Map<string, number> }) {
  return (
    <section className="cartao overflow-hidden pt-4 pb-1">
      <h2 className="px-4 pb-1 font-semibold">Gastos recorrentes</h2>
      <ul>
        {Object.entries(metasGasto).map(([categoria, { centavos: meta, por }]) => {
          const gasto = (por === "ano" ? gastosAno : gastos).get(categoria) ?? 0;
          const porcento = porcentoDaMeta(gasto, meta);
          return (
            <li key={categoria}>
              <Link href={historicoDe(categoria)} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-white/[0.04]">
                <BolinhaCategoria categoria={categoria} />
                <span className="w-26 shrink-0">
                  <span className="block truncate text-base font-medium">{categoria}</span>
                  <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
                    <span className="sr-only">gastou </span>
                    <span className={cx(gasto > meta && "text-down")}><Numero valor={gasto} formato={inteiro} /></span>
                    <span aria-hidden> / </span>
                    <span className="sr-only"> de uma meta de </span>
                    {inteiro(meta)} €{por === "ano" && "/ano"}
                  </span>
                </span>
                <BarraMeta gasto={gasto} meta={meta} className="min-w-0 flex-1" />
                <span className={cx("w-10 shrink-0 text-right text-sm tabular-nums", gasto > meta ? "text-down" : "text-ink/85")}><Numero valor={porcento} formato={String} />%</span>
                <ChevronRight size={16} className="-ml-1 shrink-0 text-faint" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Mes({ dados, verAno }: { dados: DadosCaixa; verAno: () => void }) {
  const { conta, mes: escolhido } = useFiltro();
  const hoje = diaLocal();
  const atual = mesDe(hoje);
  const mes = escolhido ?? atual;
  const ehAtual = mes === atual;
  const doMes = dados.lancamentos.filter((l) => mesDe(l.data) === mes);
  const r = resumir(doMes, conta);
  const categorias = gastosPorCategoria(doMes, conta);
  const gastos = new Map(categorias.map((c) => [c.categoria, c.centavos]));
  const doAno = dados.lancamentos.filter((l) => l.data.startsWith(mes.slice(0, 5)));
  const gastosAno = new Map(gastosPorCategoria(doAno, conta).map((c) => [c.categoria, c.centavos]));
  const semMeta = categorias.filter((c) => !(c.categoria in metasGasto));
  const gastoEm = (de: string, ate: string) => resumir(dados.lancamentos.filter((l) => l.data >= de && l.data <= ate), conta).gastou;

  const [ano, m] = mes.split("-").map(Number);
  const diasNoMes = new Date(ano, m, 0).getDate();
  const diaHoje = Number(hoje.slice(8));
  // A média usa só os dias que já passaram, sem contar gastos anotados com data futura.
  const porDia = ehAtual ? gastoEm(`${mes}-01`, hoje) / diaHoje : r.gastou / diasNoMes;

  const numeros = [
    ...(ehAtual ? [{ l: "gasto hoje", v: gastoEm(hoje, hoje) }] : []),
    { l: "por dia", v: porDia },
    // O que a Casa manda para alguém entra no saldo da pessoa: guardado, só a Casa tem.
    ...(conta === "casal" || conta === "tudo" ? [{ l: "guardado", v: r.guardado }] : []),
    { l: "em caixa", v: emCaixa(dados.lancamentos, conta, dados.saldosIniciais, mes) },
  ];

  // No mês atual, os 7 dias desta semana; em outros meses, o mês dividido em semanas.
  const desdeSegunda = (new Date(`${hoje}T12:00:00`).getDay() + 6) % 7;
  const semana = ehAtual
    ? diasSemana.map((nome, i) => {
        const d = diaLocal(i - desdeSegunda);
        return { nome, rotulo: inicial(nome), centavos: gastoEm(d, d), destaque: d === hoje };
      })
    : [1, 8, 15, 22, 29]
        .filter((d) => d <= diasNoMes)
        .map((d) => {
          const fim = Math.min(d + 6, diasNoMes);
          return {
            nome: `dias ${d} a ${fim}`,
            rotulo: `${d}`,
            centavos: gastoEm(`${mes}-${doisDigitos(d)}`, `${mes}-${doisDigitos(fim)}`),
            destaque: true,
          };
        });

  const meses = [-5, -4, -3, -2, -1, 0].map((n) => {
    const x = somarMes(mes, n);
    return { nome: nomeMes(x), rotulo: inicial(nomeMes(x, false)), centavos: gastoEm(`${x}-01`, `${x}-31`), destaque: n === 0 };
  });

  return (
    <>
      <Passador
        titulo={nomeMes(mes)}
        anterior="Mês anterior"
        proximo="Próximo mês"
        onPasso={(n) => {
          const novo = somarMes(mes, n);
          filtrar({ mes: novo === atual ? null : novo });
        }}
      />
      <GastosVsPlano gastos={gastos} />
      <Metas gastos={gastos} gastosAno={gastosAno} />

      <dl className="cartao mt-4 flex divide-x divide-line py-4">
        {numeros.map((n) => (
          <div key={n.l} className="flex min-w-0 flex-1 flex-col-reverse px-1 text-center">
            <dt className="mt-0.5 text-xs text-muted">{n.l}</dt>
            <dd className="truncate text-base font-semibold tabular-nums"><Numero valor={Math.round(n.v)} formato={reais0} /></dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="cartao p-4">
              <h2 className="font-semibold">Semana</h2>
              <p className="text-[13px] text-muted">{ehAtual ? "gasto nesta" : "gasto por semana"}</p>
              <ValorGrande centavos={ehAtual ? semana.reduce((s, x) => s + x.centavos, 0) : r.gastou} className="mt-1 text-2xl" />
              <Barrinhas itens={semana} cor="#5aa2ff" />
            </div>
            <button onClick={verAno} className="cartao p-4 text-left hover:bg-white/[0.06]">
              <h2 className="flex items-center justify-between font-semibold">
                Meses <ChevronRight size={16} className="text-faint" aria-hidden />
              </h2>
              <p className="text-[13px] text-muted">gasto no mês</p>
              <ValorGrande centavos={r.gastou} className="mt-1 text-2xl" />
              <Barrinhas itens={meses} cor="#a97bff" />
            </button>
          </div>

          {conta === "tudo" && (
            <div className="grid grid-cols-3 gap-3">
              {contasCaixa.map((c) => {
                const s = resumir(doMes, c).sobrou;
                return (
                  <button key={c} onClick={() => filtrar({ conta: c })} className="cartao min-w-0 p-3.5 text-left hover:bg-white/[0.06]">
                    <Avatar dono={c} size={28} />
                    <span className="mt-2 block truncate text-[13px] text-muted">{nomeConta(c)}</span>
                    <span className={cx("block truncate font-semibold tabular-nums", s < 0 && "text-down")}>
                      <Numero valor={s} formato={reais0} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {semMeta.length > 0 && (
            <section className="cartao overflow-hidden pt-4 pb-1">
              <h2 className="px-4 pb-1 font-semibold">Outros gastos</h2>
              <ul>
                {semMeta.map((c) => (
                  <li key={c.categoria}>
                    <Link href={historicoDe(c.categoria)} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-white/[0.04]">
                      <BolinhaCategoria categoria={c.categoria} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-medium">{c.categoria}</span>
                        <span className="block text-[13px] text-muted">
                          {c.quantos} {c.quantos === 1 ? "lançamento" : "lançamentos"}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-base tabular-nums"><Numero valor={c.centavos} formato={euros} /></span>
                        <span className="block text-[13px] text-muted"><Numero valor={Math.round((c.centavos / r.gastou) * 100)} formato={String} />%</span>
                      </span>
                      <ChevronRight size={16} className="-ml-1 shrink-0 text-faint" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
        <OrigemTag origem="real" /> Calculado com o que vocês anotaram
      </p>
    </>
  );
}

function Ano({ dados, verMes }: { dados: DadosCaixa; verMes: () => void }) {
  const { conta } = useFiltro();
  const mesAtual = mesDe(diaLocal());
  const [ano, setAno] = useState(Number(mesAtual.slice(0, 4)));

  const doAno = dados.lancamentos.filter((l) => l.data.startsWith(`${ano}-`));
  const total = resumir(doAno, conta);
  const meses = [...new Set(doAno.map((l) => mesDe(l.data)))].sort().map((mes) => ({
    mes,
    ...resumir(
      doAno.filter((l) => mesDe(l.data) === mes),
      conta,
    ),
  }));

  return (
    <>
      <Passador titulo={`${ano}`} anterior="Ano anterior" proximo="Próximo ano" onPasso={(n) => setAno(ano + n)} />
      {meses.length === 0 ? (
        <div className="cartao mt-6 px-4 py-10 text-center text-sm text-muted">Nenhum lançamento em {ano}.</div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="py-7 text-center">
            <p className="text-[15px] text-ink/75">{total.sobrou < 0 ? "Faltou no ano" : "Sobrou no ano"}</p>
            <ValorGrande centavos={total.sobrou} className="mt-1 text-[clamp(3rem,17vw,4.5rem)] leading-none" />
            {(conta === "casal" || conta === "tudo") && (
              <p className="mt-4 text-[15px] text-ink/85 tabular-nums">
                <Numero valor={total.guardado} formato={euros} /> guardados
                {total.entrou > 0 && ` · ${pct((total.guardado / total.entrou) * 100)} do que entrou`}
              </p>
            )}
            <Transferido centavos={total.transferido} className="mt-1 text-[15px]" />
          </div>

          <div className="cartao p-4">
            <Bars
              data={meses.map((m) => ({ mes: nomeMes(m.mes, false).slice(0, 3), entrou: m.entrou / 100, gastou: m.gastou / 100 }))}
              x="mes"
              series={[
                { key: "entrou", name: "Entrou", color: "#4ade80" },
                { key: "gastou", name: "Gastou", color: "#f87171" },
              ]}
              height={200}
            />
          </div>

          <div className="cartao overflow-hidden">
            <ul className="divide-y divide-line">
              {[...meses].reverse().map((m) => (
                <li key={m.mes}>
                  <button
                    onClick={() => {
                      filtrar({ mes: m.mes === mesAtual ? null : m.mes });
                      verMes();
                    }}
                    className="flex min-h-18 w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block first-letter:uppercase">{nomeMes(m.mes, false)}</span>
                      <span className="mt-0.5 block text-xs text-muted tabular-nums">
                        Entrou <Numero valor={m.entrou} formato={reais0} /> · Gastou <Numero valor={m.gastou} formato={reais0} />
                      </span>
                    </span>
                    <span className="text-right">
                      <span className={cx("block font-medium tabular-nums", m.sobrou < 0 && "text-down")}>
                        {m.sobrou < 0 && "− "}
                        <Numero valor={Math.abs(m.sobrou)} formato={euros} />
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{m.sobrou < 0 ? "faltou" : "sobrou"}</span>
                    </span>
                    <ChevronRight size={16} className="text-faint" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="flex items-center justify-center gap-2 text-xs text-muted">
            <OrigemTag origem="real" /> Calculado com o que vocês anotaram
          </p>
        </div>
      )}
    </>
  );
}

function Telas({ dados }: { dados: DadosCaixa }) {
  const { conta } = useFiltro();
  const [periodo, setPeriodo] = useState<"mes" | "ano">("mes");
  return (
    <div className="mx-auto max-w-lg">
      <DegradeConta conta={conta} />
      <h1 className="sr-only">Métricas</h1>
      <FiltroContas comTudo valor={conta} onChange={(c) => filtrar({ conta: c })} />
      <div className="mx-auto mt-3 mb-5 max-w-52">
        <Segmentos
          rotulo="Período"
          valor={periodo}
          onChange={setPeriodo}
          opcoes={[
            { v: "mes", l: "Mês" },
            { v: "ano", l: "Ano" },
          ]}
        />
      </div>
      {periodo === "mes" ? <Mes dados={dados} verAno={() => setPeriodo("ano")} /> : <Ano dados={dados} verMes={() => setPeriodo("mes")} />}
    </div>
  );
}

export const Metricas = () => <ComCaixa>{(dados) => <Telas dados={dados} />}</ComCaixa>;

"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Bars } from "@/components/charts";
import { Avatar, OrigemTag, cx } from "@/components/ui";
import { contasCaixa, diaLocal, emCaixa, gastosPorCategoria, mesDe, nomeMes, resumir, somarMes } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { money0, pct } from "@/lib/format";
import { Barrinhas, BolinhaCategoria, ComCaixa, DegradeConta, FiltroContas, Passador, Segmentos, Transferido, ValorGrande, euros, nomeConta } from "./comuns";

const inicial = (texto: string) => texto.charAt(0).toUpperCase();
const doisDigitos = (n: number) => String(n).padStart(2, "0");
const diasSemana = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

function Mes({ dados, verAno }: { dados: DadosCaixa; verAno: () => void }) {
  const { conta, mes: escolhido } = useFiltro();
  const hoje = diaLocal();
  const atual = mesDe(hoje);
  const mes = escolhido ?? atual;
  const ehAtual = mes === atual;
  const doMes = dados.lancamentos.filter((l) => mesDe(l.data) === mes);
  const r = resumir(doMes, conta);
  const categorias = gastosPorCategoria(doMes, conta);
  const gastoEm = (de: string, ate: string) => resumir(dados.lancamentos.filter((l) => l.data >= de && l.data <= ate), conta).gastou;

  const [ano, m] = mes.split("-").map(Number);
  const diasNoMes = new Date(ano, m, 0).getDate();
  const diaHoje = Number(hoje.slice(8));
  // A média usa só os dias que já passaram, sem contar gastos anotados com data futura.
  const porDia = ehAtual ? gastoEm(`${mes}-01`, hoje) / diaHoje : r.gastou / diasNoMes;

  const numeros = [
    ...(ehAtual ? [{ l: "gasto hoje", v: gastoEm(hoje, hoje) }] : []),
    { l: "por dia", v: porDia },
    { l: "guardado", v: r.guardado },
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
      <dl className="cartao flex divide-x divide-line py-4">
        {numeros.map((n) => (
          <div key={n.l} className="flex min-w-0 flex-1 flex-col-reverse px-1 text-center">
            <dt className="mt-0.5 text-xs text-muted">{n.l}</dt>
            <dd className="truncate text-base font-semibold tabular-nums">{money0(n.v / 100)}</dd>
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
                      {s < 0 && "− "}
                      {money0(Math.abs(s) / 100)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {categorias.length > 0 && (
            <section className="cartao overflow-hidden pt-4 pb-1">
              <h2 className="px-4 pb-1 font-semibold">Para onde foi</h2>
              <ul>
                {categorias.map((c) => (
                  <li key={c.categoria} className="flex min-h-16 items-center gap-3 px-4 py-2">
                    <BolinhaCategoria categoria={c.categoria} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-medium">{c.categoria}</span>
                      <span className="block text-[13px] text-muted">
                        {c.quantos} {c.quantos === 1 ? "lançamento" : "lançamentos"}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-base tabular-nums">{euros(c.centavos)}</span>
                      <span className="block text-[13px] text-muted">{Math.round((c.centavos / r.gastou) * 100)}%</span>
                    </span>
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
            <p className="mt-4 text-[15px] text-ink/85 tabular-nums">
              {euros(total.guardado)} guardados
              {total.entrou > 0 && ` · ${pct((total.guardado / total.entrou) * 100)} do que entrou`}
            </p>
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
                        Entrou {money0(m.entrou / 100)} · Gastou {money0(m.gastou / 100)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className={cx("block font-medium tabular-nums", m.sobrou < 0 && "text-down")}>
                        {m.sobrou < 0 && "− "}
                        {euros(Math.abs(m.sobrou))}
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
      <FiltroContas valor={conta} onChange={(c) => filtrar({ conta: c })} />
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

"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { cx } from "@/components/ui";
import { daConta, diaLocal, mesDe, metasGasto, nomeMes, ordenar, resumir, somarMes, type MetaGasto } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { BarraMeta, BolinhaCategoria, ComCaixa, DegradeConta, FiltroContas, Passador, Transferido, ValorGrande, botaoVidro, euros, porcentoDaMeta } from "./comuns";
import { DicaApagar, Linha, nomeDia } from "./linha";
import { Numero } from "./numero";

/** O histórico não está na barra: abre pelo "Ver tudo" do Caixa ou, com uma categoria só, por Métricas. */
function Topo({ categoria }: { categoria: string | null }) {
  const router = useRouter();
  return (
    <div className="mb-4 grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-2">
      <button onClick={() => (window.history.length > 1 ? router.back() : router.push(categoria ? "/metricas" : "/"))} className={botaoVidro} aria-label="Voltar">
        <ChevronLeft size={20} />
      </button>
      <h1 className="flex min-w-0 items-center justify-center gap-2.5 text-[17px] font-semibold">
        {categoria && <BolinhaCategoria categoria={categoria} size={30} />}
        <span className="truncate">{categoria ?? "Histórico"}</span>
      </h1>
    </div>
  );
}

function TotalCategoria({ gasto, meta }: { gasto: number; meta?: MetaGasto }) {
  const limite = meta?.centavos ?? 0;
  return (
    <div className="mt-7 text-center">
      <ValorGrande centavos={gasto} className="text-5xl leading-none" />
      {!meta ? (
        <p className="mt-3 text-[15px]">Gasto no mês</p>
      ) : (
        <>
          <p className="mt-3 text-[15px]">
            <Numero valor={porcentoDaMeta(gasto, limite)} formato={String} />% da meta de {euros(limite)}
            {meta.por === "ano" && " no ano"}
          </p>
          <BarraMeta gasto={gasto} meta={limite} className="mx-auto mt-4 max-w-64" />
          <p className={cx("mt-3 text-sm tabular-nums", gasto > limite ? "text-down" : "text-ink/75")}>
            {gasto > limite ? "Passou" : "Ainda dá para gastar"} <Numero valor={Math.abs(limite - gasto)} formato={euros} />
          </p>
        </>
      )}
    </div>
  );
}

function Mes({ dados }: { dados: DadosCaixa }) {
  const categoria = useSearchParams().get("categoria");
  const filtro = useFiltro();
  const escolhido = filtro.mes;
  // "Tudo" só faz parte das métricas, de onde se abre uma categoria.
  const conta = categoria ? filtro.conta : filtro.contaUnica;
  const atual = mesDe(diaLocal());
  const mes = escolhido ?? atual;
  const meta = categoria ? metasGasto[categoria] : undefined;
  // Categoria com meta anual mostra o ano inteiro, senão a tela ficaria vazia quase todo mês.
  const porAno = meta?.por === "ano";
  const periodo = porAno ? mes.slice(0, 4) : mes;
  const lista = ordenar(dados.lancamentos.filter((l) => l.data.startsWith(`${periodo}-`) && daConta(l, conta) && (!categoria || (l.tipo === "gasto" && l.categoria === categoria))));
  const dias = [...new Set(lista.map((l) => l.data))];
  const r = resumir(lista, conta);

  return (
    <div className="mx-auto max-w-lg">
      <DegradeConta conta={conta} />
      <Topo categoria={categoria} />
      <Passador
        vidro
        titulo={porAno ? periodo : nomeMes(mes)}
        anterior={porAno ? "Ano anterior" : "Mês anterior"}
        proximo={porAno ? "Próximo ano" : "Próximo mês"}
        onPasso={(n) => {
          const novo = somarMes(mes, porAno ? n * 12 : n);
          filtrar({ mes: novo === atual ? null : novo });
        }}
      />
      <FiltroContas vidro comTudo={!!categoria} valor={conta} onChange={(c) => filtrar({ conta: c })} />

      {categoria ? (
        <TotalCategoria gasto={r.gastou} meta={meta} />
      ) : (
        <dl className="mt-6 grid grid-cols-3 text-center">
          {[
            { l: "Entrou", v: r.entrou },
            { l: "Gastou", v: r.gastou },
            { l: r.sobrou < 0 ? "Faltou" : "Sobrou", v: Math.abs(r.sobrou) },
          ].map((x) => (
            <div key={x.l} className="min-w-0">
              <dt className="text-[13px] text-ink/75">{x.l}</dt>
              <dd className={cx("truncate text-[17px] font-semibold tabular-nums", x.l === "Faltou" && "text-down")}><Numero valor={x.v} formato={euros} /></dd>
            </div>
          ))}
        </dl>
      )}
      <Transferido centavos={r.transferido} className="mt-2 text-center text-[13px]" />

      {lista.length === 0 ? (
        <p className="cartao mt-6 px-6 py-10 text-center text-sm text-muted">{categoria ? `Nenhum gasto com ${categoria} ${porAno ? "neste ano" : "neste mês"}.` : "Nada anotado neste mês."}</p>
      ) : (
        <div className="mt-6 space-y-5">
          {dias.map((d) => (
            <section key={d}>
              <h2 className="mb-2 px-4 text-sm text-muted">{nomeDia(d)}</h2>
              <ul className="cartao overflow-hidden">
                {lista
                  .filter((l) => l.data === d)
                  .map((l) => (
                    <Linha key={l.id} l={l} conta={conta} />
                  ))}
              </ul>
            </section>
          ))}
          <DicaApagar />
        </div>
      )}
    </div>
  );
}

export const Historico = () => <ComCaixa>{(dados) => <Mes dados={dados} />}</ComCaixa>;

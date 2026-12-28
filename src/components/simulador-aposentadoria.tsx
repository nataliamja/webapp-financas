"use client";

import { useState } from "react";
import { pessoas } from "@/lib/data";
import { Lines } from "./charts";
import { Card, OrigemTag, SectionTitle } from "./ui";
import { anosAte, cenarios, idadeLegal, pensaoEspanha, projetar } from "@/lib/projecoes";
import { money0, pct } from "@/lib/format";

function Campo({
  label,
  value,
  onChange,
  min,
  max,
  step,
  fmt,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-medium tabular-nums">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
  );
}

const anos = (v: number) => `${v} anos`;

export function SimuladorAposentadoria({ patrimonioInvestido }: { patrimonioInvestido: number }) {
  const [idade, setIdade] = useState(34);
  const [idadeAlvo, setIdadeAlvo] = useState(55);
  const [inicial, setInicial] = useState(Math.round(patrimonioInvestido / 1000) * 1000);
  const [aporte, setAporte] = useState(1500);
  const [gasto, setGasto] = useState(36000);
  const [retirada, setRetirada] = useState(3.5);
  const [inflacao, setInflacao] = useState(2.5);
  const [baseA, setBaseA] = useState(2900);
  const [baseB, setBaseB] = useState(2600);
  const [cotizA, setCotizA] = useState(35);
  const [cotizB, setCotizB] = useState(33);

  const horizonte = Math.max(1, idadeAlvo - idade);
  const pensaoA = pensaoEspanha(baseA, cotizA);
  const pensaoB = pensaoEspanha(baseB, cotizB);
  const pensaoTotal = pensaoA.anual + pensaoB.anual;
  const alvoAntesPensao = gasto / (retirada / 100);
  const alvoComPensao = Math.max(0, gasto - pensaoTotal) / (retirada / 100);

  const series = cenarios.map((c) => projetar(inicial, aporte, Math.max(horizonte, 40), c.retornoReal));
  const linhas = Array.from({ length: Math.min(41, horizonte + 16) }, (_, i) => {
    const row: Record<string, number | string> = { idade: idade + i, alvo: Math.round(alvoAntesPensao) };
    cenarios.forEach((c, j) => (row[c.id] = Math.round(series[j][i] ?? series[j][series[j].length - 1])));
    return row;
  });

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="space-y-5">
        <SectionTitle label="Premissas — ajuste à vontade" title="Simulação" />
        <Campo label={`Idade atual (${pessoas.a.nome})`} value={idade} onChange={setIdade} min={20} max={65} step={1} fmt={anos} />
        <Campo label="Idade desejada para independência" value={idadeAlvo} onChange={setIdadeAlvo} min={idade + 1} max={70} step={1} fmt={anos} />
        <Campo label="Patrimônio investido hoje" value={inicial} onChange={setInicial} min={0} max={500000} step={1000} fmt={money0} />
        <Campo label="Aporte mensal do casal" value={aporte} onChange={setAporte} min={0} max={6000} step={50} fmt={money0} />
        <Campo label="Gasto anual desejado (em € de hoje)" value={gasto} onChange={setGasto} min={12000} max={90000} step={1000} fmt={money0} />
        <Campo label="Taxa de retirada" value={retirada} onChange={setRetirada} min={2.5} max={5} step={0.1} fmt={(v) => pct(v)} />
        <Campo label="Inflação esperada" value={inflacao} onChange={setInflacao} min={0} max={6} step={0.1} fmt={(v) => pct(v)} />
        <div className="border-t border-line pt-5">
          <p className="mb-4 text-sm font-medium">Pensão pública (Seguridad Social)</p>
          <div className="space-y-4">
            <Campo label="Base reguladora — A" value={baseA} onChange={setBaseA} min={800} max={5000} step={50} fmt={money0} />
            <Campo label="Anos cotizados ao se aposentar — A" value={cotizA} onChange={setCotizA} min={0} max={45} step={1} fmt={anos} />
            <Campo label="Base reguladora — B" value={baseB} onChange={setBaseB} min={800} max={5000} step={50} fmt={money0} />
            <Campo label="Anos cotizados ao se aposentar — B" value={cotizB} onChange={setCotizB} min={0} max={45} step={1} fmt={anos} />
          </div>
        </div>
      </Card>

      <div className="space-y-5">
        <div className="grid gap-5 md:grid-cols-3">
          {cenarios.map((c, j) => {
            const valor = series[j][horizonte];
            const renda = valor * (retirada / 100);
            const quando = anosAte(inicial, aporte, alvoAntesPensao, c.retornoReal);
            return (
              <Card key={c.id}>
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-sm">
                    <span className="size-2 rounded-full" style={{ background: c.cor }} />
                    {c.nome}
                  </p>
                  <span className="text-xs text-muted">{pct(c.retornoReal * 100)} real a.a.</span>
                </div>
                <p className="mt-4 text-xs text-muted">Patrimônio aos {idadeAlvo}</p>
                <p className="text-2xl font-medium tabular-nums">{money0(valor)}</p>
                <p className="mt-3 text-xs text-muted">Renda sustentável estimada</p>
                <p className="tabular-nums">{money0(renda)}/ano</p>
                <p className="mt-3 text-xs text-muted">Independência financeira</p>
                <p className={quando !== null && idade + quando <= idadeAlvo ? "text-up" : "text-warn"}>
                  {quando === null ? "não atinge em 60 anos" : `aos ${idade + quando} anos`}
                </p>
              </Card>
            );
          })}
        </div>

        <Card>
          <SectionTitle label="Em euros de hoje" title="Projeção do patrimônio investido" right={<OrigemTag origem="estimativa" />} />
          <Lines
            data={linhas}
            x="idade"
            series={[
              ...cenarios.map((c) => ({ key: c.id, name: c.nome, color: c.cor })),
              { key: "alvo", name: "Número da independência", color: "#fbbf24", dashed: true },
            ]}
            height={300}
          />
        </Card>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <SectionTitle label="Quanto vocês precisam" title="Número da independência" />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Antes da pensão pública</dt>
                <dd className="tabular-nums">{money0(alvoAntesPensao)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Depois que as pensões começarem</dt>
                <dd className="tabular-nums">{money0(alvoComPensao)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Gasto desejado em € nominais daqui a {horizonte} anos</dt>
                <dd className="tabular-nums">{money0(gasto * Math.pow(1 + inflacao / 100, horizonte))}</dd>
              </div>
            </dl>
          </Card>
          <Card>
            <SectionTitle label="Seguridad Social — estimativa simplificada" title="Pensões públicas" right={<OrigemTag origem="estimativa" />} />
            <dl className="space-y-3 text-sm">
              {[
                { n: pessoas.a.nome, p: pensaoA, c: cotizA },
                { n: pessoas.b.nome, p: pensaoB, c: cotizB },
              ].map(({ n, p, c }) => (
                <div key={n} className="flex justify-between">
                  <dt className="text-muted">
                    {n} · {pct(p.porcentagem * 100, 0)} da base · idade legal ~{idadeLegal(c)}
                  </dt>
                  <dd className="tabular-nums">{money0(p.mensal14)} × 14</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="text-muted">Total anual do casal</dt>
                <dd className="tabular-nums">{money0(pensaoTotal)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}

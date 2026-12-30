"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { ProfileRadar } from "./charts";
import { Portao } from "./entrar";
import { Avatar, Badge, Card, cx } from "./ui";
import { pessoas, type PessoaId } from "@/lib/data";
import { etapas, pontuarBigFive, type Pergunta } from "@/lib/questionarios";
import { abrir, enviar, gravarAqui, lerAqui, type Respostas } from "@/lib/questionarios-store";

function Campo({ q, valor, onChange }: { q: Pergunta; valor: Respostas[string] | undefined; onChange: (v: Respostas[string]) => void }) {
  if (q.tipo === "escala") {
    const n = q.max - q.min + 1;
    return (
      <div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {Array.from({ length: n }, (_, i) => q.min + i).map((v) => (
            <button
              key={v}
              onClick={() => onChange(v)}
              className={cx(
                "rounded-lg border py-2 text-sm transition-colors",
                valor === v ? "border-kiwi bg-kiwi text-black" : "border-line text-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-faint">
          <span>{q.rotulos[0]}</span>
          <span>{q.rotulos[1]}</span>
        </div>
      </div>
    );
  }
  if (q.tipo === "opcoes") {
    const sel = Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : [];
    const max = q.multiplas ?? 1;
    const toggle = (o: string) => {
      if (max === 1) return onChange(o);
      const next = sel.includes(o) ? sel.filter((x) => x !== o) : [...sel, o].slice(-max);
      onChange(next);
    };
    return (
      <div className="flex flex-wrap gap-2">
        {q.opcoes.map((o) => (
          <button
            key={o}
            onClick={() => toggle(o)}
            className={cx(
              "rounded-lg border px-3 py-2 text-sm transition-colors",
              sel.includes(o) ? "border-kiwi bg-kiwi/15 text-ink" : "border-line text-muted hover:text-ink",
            )}
          >
            {o}
          </button>
        ))}
        {max > 1 && <span className="self-center text-xs text-faint">até {max}</span>}
      </div>
    );
  }
  if (q.tipo === "numero") {
    return (
      <label className="flex w-60 items-center gap-2 rounded-lg border border-line px-3 py-2 focus-within:border-kiwi">
        {q.sufixo && <span className="text-muted">{q.sufixo}</span>}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          value={typeof valor === "number" ? valor : ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className="w-full bg-transparent outline-none"
        />
      </label>
    );
  }
  return (
    <textarea
      rows={2}
      value={typeof valor === "string" ? valor : ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-line bg-transparent px-3 py-2 text-sm outline-none focus:border-kiwi"
    />
  );
}

export function Onboarding() {
  // A chave recomeça a tela se outra pessoa entrar.
  return <Portao>{(conta) => <Questionario key={conta.fase === "dentro" ? conta.pessoa : "local"} eu={conta.fase === "dentro" ? conta.pessoa : null} />}</Portao>;
}

const textoEstado = { aqui: "salvo neste navegador", enviando: "salvando…", banco: "salvo na sua conta", erro: "salvo aqui, sem conexão com o banco" };

/** `eu`: quem está logado, que só acessa as próprias respostas. null = sem banco configurado. */
function Questionario({ eu }: { eu: PessoaId | null }) {
  const [pessoa, setPessoa] = useState<PessoaId | null>(null);
  const [respostas, setRespostas] = useState<Respostas>({});
  const [etapa, setEtapa] = useState(0);
  const [abrindo, setAbrindo] = useState(false);
  const [estado, setEstado] = useState<keyof typeof textoEstado>("aqui");
  const espera = useRef<{ relogio: ReturnType<typeof setTimeout>; enviar: () => void } | null>(null);

  // Ao sair da tela, envia o que ainda estava esperando.
  useEffect(
    () => () => {
      if (!espera.current) return;
      clearTimeout(espera.current.relogio);
      espera.current.enviar();
    },
    [],
  );

  const escolher = async (p: PessoaId) => {
    setAbrindo(true);
    const { avaliacao, ok } = eu ? await abrir(p) : { avaliacao: lerAqui(p), ok: false };
    setAbrindo(false);
    setPessoa(p);
    setRespostas(avaliacao.respostas);
    setEtapa(avaliacao.etapa);
    setEstado(eu ? (ok ? "banco" : "erro") : "aqui");
  };

  const salvar = (r: Respostas, e: number) => {
    if (!pessoa) return;
    const a = { respostas: r, etapa: e, atualizadoEm: new Date().toISOString() };
    gravarAqui(pessoa, a);
    if (!eu) return;
    if (espera.current) clearTimeout(espera.current.relogio);
    setEstado("enviando");
    // Espera uma pausa, para não enviar a cada letra.
    const mandar = async () => {
      const este = espera.current;
      const ok = await enviar(eu, a);
      if (espera.current !== este) return; // já há uma resposta mais nova
      espera.current = null;
      setEstado(ok ? "banco" : "erro");
    };
    espera.current = { relogio: setTimeout(mandar, 800), enviar: mandar };
  };

  const responder = (id: string, v: Respostas[string]) => {
    const r = { ...respostas, [id]: v };
    setRespostas(r);
    salvar(r, etapa);
  };

  const ir = (e: number) => {
    setEtapa(e);
    salvar(respostas, e);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!pessoa) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {(eu ? [eu] : (["a", "b"] as const)).map((id) => (
          <button key={id} disabled={abrindo} onClick={() => void escolher(id)} className="card p-6 text-left transition-colors hover:border-line-strong disabled:opacity-60">
            <Avatar dono={id} size={40} />
            <p className="mt-4 text-xl font-medium">{pessoas[id].nome}</p>
            <p className="mt-1 text-sm text-muted">Responder ou continuar a avaliação individual</p>
            <p className="mt-6 flex items-center gap-1 text-sm text-kiwi">
              {abrindo ? "Abrindo…" : "Começar"} <ArrowRight size={14} />
            </p>
          </button>
        ))}
      </div>
    );
  }

  const fim = etapa >= etapas.length;
  const atual = etapas[Math.min(etapa, etapas.length - 1)];
  const respondidas = atual.perguntas.filter((q) => respostas[q.id] !== undefined && respostas[q.id] !== "").length;

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Card className="h-fit">
        <div className="mb-5 flex items-center gap-3">
          <Avatar dono={pessoa} size={30} />
          <div>
            <p className="text-sm font-medium">{pessoas[pessoa].nome}</p>
            {!eu && (
              <button onClick={() => setPessoa(null)} className="text-xs text-muted hover:text-ink">
                trocar pessoa
              </button>
            )}
          </div>
        </div>
        <ol className="space-y-1">
          {etapas.map((e, i) => (
            <li key={e.id}>
              <button
                onClick={() => ir(i)}
                className={cx(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm",
                  i === etapa ? "nav-active" : "text-muted hover:text-ink",
                )}
              >
                <span
                  className={cx(
                    "grid size-5 shrink-0 place-items-center rounded-full text-[10px]",
                    i < etapa ? "bg-kiwi text-black" : "border border-line-strong",
                  )}
                >
                  {i < etapa ? <Check size={11} /> : i + 1}
                </span>
                <span>
                  <span className="block text-[11px] text-faint">{e.bloco}</span>
                  {e.titulo}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              onClick={() => ir(etapas.length)}
              className={cx("flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm", fim ? "nav-active" : "text-muted hover:text-ink")}
            >
              <span className="grid size-5 place-items-center rounded-full border border-line-strong text-[10px]">✦</span>
              Resultado
            </button>
          </li>
        </ol>
      </Card>

      {fim ? (
        <Resultado respostas={respostas} nome={pessoas[pessoa].nome} cor={pessoas[pessoa].cor} onReset={() => { setRespostas({}); salvar({}, 0); setEtapa(0); }} />
      ) : (
        <Card className="p-7">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted">
              Etapa {etapa + 1} de {etapas.length} · {atual.bloco}
            </p>
            <Badge color={atual.validado ? "#4ade80" : "#fbbf24"}>{atual.validado ? "Instrumento validado" : "Questionário próprio"}</Badge>
          </div>
          <h2 className="mt-2 text-2xl font-medium">{atual.titulo}</h2>
          <p className="mt-1 text-sm text-muted">{atual.descricao}</p>
          {atual.fonte && <p className="mt-1 text-xs text-faint">Fonte: {atual.fonte}. Tradução livre, ainda não validada em português.</p>}

          <div className="mt-8 space-y-8">
            {atual.perguntas.map((q, i) => (
              <div key={q.id}>
                <p className="mb-3 text-[15px]">
                  <span className="mr-2 text-faint">{i + 1}.</span>
                  {q.texto}
                </p>
                <Campo q={q} valor={respostas[q.id]} onChange={(v) => responder(q.id, v)} />
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
            <button
              onClick={() => ir(Math.max(0, etapa - 1))}
              disabled={etapa === 0}
              className="flex items-center gap-2 text-sm text-muted hover:text-ink disabled:opacity-30"
            >
              <ArrowLeft size={14} /> Voltar
            </button>
            <span className="text-xs text-faint">
              {respondidas}/{atual.perguntas.length} respondidas · {textoEstado[estado]}
            </span>
            <button onClick={() => ir(etapa + 1)} className="flex items-center gap-2 rounded-xl bg-kiwi px-4 py-2.5 text-sm font-medium text-black hover:brightness-110">
              {etapa === etapas.length - 1 ? "Ver resultado" : "Próxima etapa"} <ArrowRight size={14} />
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

function Resultado({ respostas, nome, cor, onReset }: { respostas: Respostas; nome: string; cor: string; onReset: () => void }) {
  const num = Object.fromEntries(Object.entries(respostas).filter(([, v]) => typeof v === "number")) as Record<string, number>;
  const big = pontuarBigFive(num);
  const completo = big.every((b) => !Number.isNaN(b.valor));
  const media = (ids: string[], inverter: string[] = []) => {
    const vals = ids.map((id) => (inverter.includes(id) ? 6 - num[id] : num[id])).filter((v) => !Number.isNaN(v) && v !== undefined);
    return vals.length ? Math.round(((vals.reduce((s, v) => s + v, 0) / vals.length - 1) / 4) * 100) : null;
  };
  const blocos = [
    { nome: "Autocontrole e disciplina", v: media(["c1", "c2"]) },
    { nome: "Organização", v: media(["c3"]) },
    { nome: "Baixa procrastinação", v: media(["c4", "c8"], ["c4", "c8"]) },
    { nome: "Orientação ao futuro", v: media(["c5"]) },
    { nome: "Tranquilidade com dinheiro", v: media(["d1", "d2"], ["d1", "d2"]) },
    { nome: "Hábito de poupar", v: media(["d3", "d5"]) },
  ];

  return (
    <div className="space-y-5">
      <Card className="p-7">
        <p className="text-xs text-muted">Avaliação inicial</p>
        <h2 className="mt-1 text-2xl font-medium">Resultado de {nome}</h2>
        <p className="mt-1 text-sm text-muted">
          Um retrato de hoje, para conversar e acompanhar ao longo do tempo — não um rótulo. Refaça na revisão semestral.
        </p>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-medium">Big Five</p>
            <Badge color="#4ade80">TIPI · escala 1–7</Badge>
          </div>
          {completo ? (
            <ProfileRadar data={big.map((b) => ({ ...b, valor: Number(b.valor.toFixed(1)) }))} axisKey="traco" series={[{ key: "valor", name: nome, color: cor }]} height={260} domain={[1, 7]} />
          ) : (
            <p className="py-16 text-center text-sm text-muted">Responda as 10 frases da etapa de personalidade para ver o gráfico.</p>
          )}
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <p className="font-medium">Comportamento e dinheiro</p>
            <Badge color="#fbbf24">Questionário próprio · 0–100</Badge>
          </div>
          <ul className="space-y-3">
            {blocos.map((b) => (
              <li key={b.nome}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-muted">{b.nome}</span>
                  <span>{b.v ?? "—"}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full" style={{ width: `${b.v ?? 0}%`, background: cor }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <button onClick={onReset} className="flex items-center gap-2 text-sm text-muted hover:text-ink">
        <RotateCcw size={14} /> Recomeçar questionários
      </button>
    </div>
  );
}

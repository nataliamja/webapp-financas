@AGENTS.md

# Kiwi — gestão da vida pessoal, familiar e financeira

Projeto pessoal de um casal. O nome provisório do app é **Kiwi**, e a logo é a fatia de kiwi (`src/components/kiwi-logo.tsx`).

## Resumo da plataforma

A plataforma funciona como um sistema integrado de gestão da vida pessoal, familiar e financeira. Ela analisa o perfil psicológico e comportamental de cada pessoa, considerando personalidade (Big Five), disciplina, autocontrole, hábitos, tomada de decisões, relação com dinheiro e tolerância ao risco, para identificar padrões de comportamento que aproximam ou afastam cada um dos seus objetivos. Na parte financeira, utiliza princípios de planejamento financeiro pessoal, contabilidade patrimonial e gestão de fluxo de caixa para controlar receitas, despesas, contas bancárias, cartões de crédito, faturas, parcelamentos, dívidas, investimentos, patrimônio líquido e capacidade de poupança. Também projeta cenários futuros, considerando inflação, rentabilidade, reserva de emergência, aposentadoria e independência financeira. Na evolução pessoal, divide a vida em quatro dimensões — desenvolvimento pessoal, saúde e bem-estar, relacionamentos e vida, carreira e prosperidade — permitindo estabelecer metas individuais e compartilhadas, acompanhar hábitos, medir resultados e avaliar a evolução ao longo do tempo. Tudo é conectado em um dashboard que compara o planejado com o realizado, identifica padrões, aponta oportunidades de melhoria e permite revisões semanais, mensais, semestrais e anuais, oferecendo uma visão completa de como vocês estão construindo a vida que desejam.

## Stack e comandos

- Next.js 16 (App Router, Cache Components ligado), React 19, TypeScript, Tailwind CSS 4, ESLint
- Gráficos: `recharts` · Ícones: `lucide-react`
- Node 22 (`.nvmrc`)

```bash
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck  # gera os tipos de rota e roda tsc
npm run build
```

Antes de dar um trabalho por concluído: `npm run lint && npm run typecheck && npm run build`.

## Estrutura

```
src/app/                      uma pasta por tela (App Router)
  page.tsx                    Caixa — tela inicial do celular: sobra do mês, anotar, últimos lançamentos
  novo/ historico/ ajustes/   lançar em 2 passos (?tipo=: valor com teclado próprio, depois tocar na categoria já salva; Assinaturas tem um 3º passo, com qual delas) ou editar (?id=), lançamentos do mês por dia (fora da barra: abre pelo "Ver tudo" do Caixa), saldo inicial e backup
  calendario/                 totais do mês, bolhas por categoria (área = valor, `bolhas.tsx`) e calendário do mês com os ícones dos gastos em cada dia (só gastos); tocar no dia lista os dele
  metricas/                   gastos recorrentes com meta (tocar abre `/historico?categoria=`), semana, meses, categorias e ano do livro caixa
  dashboard/                  Dashboard — visão do casal (revisão mensal)
  financas/                   indicadores, transacoes, cartoes, contas, patrimonio
  planejamento/               planos e cenários; aposentadoria/ (simulador)
  evolucao/                   metas (Life Planning)
  perfis/a, perfis/b          perfil individual (componente compartilhado em components/perfil.tsx)
  casal/  analise/  revisoes/  onboarding/
src/components/               ui.tsx (Card, Stat, Progress, OrigemTag…), charts.tsx, sidebar.tsx…
src/components/caixa/         telas do livro caixa
src/lib/caixa.ts              livro caixa: tipos e cálculos (valores em centavos inteiros)
src/lib/caixa-store.ts        livro caixa no aparelho (localStorage) e fila do que falta enviar
src/lib/caixa-sync.ts         envia a fila e baixa do Supabase (vale a edição mais recente)
src/lib/conta-store.ts        login e quem é a pessoa logada; components/entrar.tsx tem a tela de login (`Portao`)
src/lib/questionarios-store.ts respostas do onboarding (aparelho + Supabase)
supabase/migrations/          SQL do banco, igual ao que foi aplicado no projeto
src/lib/fotos-store.ts        fotos de perfil (Supabase, com cópia em `kiwi:fotos`; fora do backup)
src/lib/data.ts               DADOS DE EXEMPLO + tipos (pessoas, contas, cartões, transações, metas, perfis…)
src/lib/projecoes.ts          projeções, cenários e estimativa de pensão espanhola
src/lib/questionarios.ts      perguntas do onboarding e pontuação do Big Five (TIPI)
src/lib/format.ts             formatação de moeda (EUR), %, datas em pt-BR
```

## Estado atual

- O **livro caixa** (`/`, `/novo`, `/calendario`, `/historico`, `/metricas`, `/ajustes`) usa dados reais: grava no aparelho (`kiwi:caixa`) e sincroniza com o **Supabase**. Funciona sem conexão com o banco e envia depois. Há exportar/importar em Ajustes.
- **Login** por e-mail e senha. As contas são criadas no painel do Supabase, e a tabela `membros` liga cada uma a `a` ou `b`; sem essa ligação, ninguém vê nada. O app não consegue alterar `membros`.
- Sem as variáveis `NEXT_PUBLIC_SUPABASE_*` (veja `.env.example`), o app funciona sem login e só no aparelho.
- As **metas de gasto** ficam em `metasGasto` (`src/lib/caixa.ts`). As de `por: "ano"` (água, uma conta por semestre) comparam com o gasto do ano e ficam fora do "Gastos vs plano" do mês.
- As **demais telas usam dados de exemplo** de `src/lib/data.ts` e mostram um aviso disso (`components/moldura.tsx`).
- As respostas do onboarding ficam no Supabase, e **cada pessoa só acessa as próprias**, com cópia em `kiwi:onboarding:a|b`.
- `a` é Alex e `b` é Natalia. Para trocar os nomes, edite `pessoas` em `src/lib/data.ts`.
- **Banco:** toda tabela nova precisa de RLS e de uma migration em `supabase/migrations/`. Mudanças no projeto Supabase são feitas pelo computador da Natalia, não pelo do Alex. O repositório é público: nunca colocar e-mails, senhas ou a chave `secret` no código.
- Próximo passo grande: trocar os dados de exemplo das demais telas por dados reais.

## Regras de produto (manter em toda mudança)

- **Interface em português (pt-BR)**, moeda **euro** (o casal mora na Espanha) e sistema previdenciário **espanhol**.
- **Diferenciar dados reais, estimativas e sugestões.** Use `<OrigemTag origem="real" | "estimativa" | "sugestao" />`. Nunca apresentar recomendações financeiras ou avaliações psicológicas como verdades absolutas.
- **Projeções** sempre com premissas explícitas e três cenários (conservador, intermediário, otimista), em euros de hoje (rentabilidade real), e com aviso de que não são garantias.
- **Cartões:** a compra no cartão é a despesa. A fatura só agrupa as compras, e o pagamento da fatura é uma movimentação (`tipo: "pagamento_fatura"`), que **nunca** conta como despesa. O mesmo vale para `transferencia`.
- **Livro caixa:** três contas (Casa = `casal`, Alex, Natalia). Gasto novo de uma categoria da seção Casa e entrada de Salário vão sempre para a conta Casa, seja quem for que anotou; Gasto pessoal vai sempre para a conta de quem anotou (`contaDaCategoria`); as outras entradas vão para a conta aberta no Caixa. Guardar (Poupança ou Viagens) pergunta para quem num 3º passo: `conta` é o destino, e o dinheiro sai sempre da Casa. Para Alex ou Natalia é a mesada: funciona como transferência da Casa (`movimento`), aparece no histórico das duas contas e entra no saldo da pessoa, que baixa a cada gasto. Só o guardado para a Casa conta como "guardado". Ao anotar não há seletor de conta (só em transferência); ao editar, dá para trocar. "Tudo" (a soma das três) só aparece em Métricas e no histórico de uma categoria, não nas telas do dia a dia (`contaUnica` em `useFiltro`). "Sobrou" = entrou − gastou. Guardar dinheiro (`poupanca`) e `transferencia` entre as contas nunca contam como gasto nem entrada.
- Toda transação registra **quem** fez (`pessoa`) e se é **individual ou compartilhada** (`escopo`).
- **Metas:** no máximo **2 metas principais por dimensão por pessoa**. Usar SMART + OKRs + intenção de implementação ("se/quando X, então Y"). Acompanhar o **resultado** e a **consistência** das ações separadamente.
- **Comparativo do casal:** tom construtivo, sem competição. O foco é em diferenças, complementaridades e oportunidades.
- **Questionários:** etapas curtas. Marcar o que é instrumento validado (hoje só o Big Five via TIPI, em tradução livre ainda não validada) e o que é questionário próprio.
- **Análise comportamental:** observações sem julgamento, sempre indicando a base de dados usada.

## Design

- Tema escuro inspirado em dashboard "glass": fundo `bg` quase preto, cartões `.card` translúcidos, brilho violeta no topo (`.app-glow`), destaque **verde-kiwi** (`kiwi` #a8e63a) e violeta (`violet`) como cor secundária.
- Os tokens de cor ficam em `src/app/globals.css` (`@theme`). Use as classes do Tailwind (`text-muted`, `bg-card`, `border-line`, `text-kiwi`…) em vez de cores soltas.
- Reaproveite os componentes de `src/components/ui.tsx` e `charts.tsx` antes de criar novos.
- **Telas do caixa** (celular): estilo iOS. Degradê no topo que muda conforme a conta (`DegradeConta`); ao anotar ou editar, o fundo é sempre preto (`FundoPreto`) e a cor do valor indica o tipo (`corTipo`: gasto vermelho, entrada verde, guardar roxo), número central com centavos menores (`ValorGrande`), cartões `.cartao`, controles em pílula e barra flutuante `.vidro`. Na tela inicial, o vidro em camadas (`.vidro-camada`) fica **só** nos quatro botões de ação e na lista de lançamentos; a Natalia não quis no resto da tela. Ao anotar e editar, ele fica nos seletores (`<Segmentos vidro>`) e nos botões de fechar e voltar (`botaoVidro`); no Calendário e no Histórico, no seletor de conta e nas setas. O número grande da tela inicial é escolhido em Ajustes (`destaques`, um para cada conta; por aparelho), e os outros ficam embaixo. As opções são as mesmas nas três contas: saldo (padrão, soma os meses anteriores), entrou e gastou. A tela inicial tem só o do dia a dia, e abre na conta de quem está usando (`useFiltro`), e o topo desliza para o lado para trocar de conta (bolinhas); o gesto é nosso (`useDeslizar`, em `deslizar.ts`), porque a rolagem com encaixe do navegador trava no iPhone; números de análise vão em `/metricas`. Números calculados contam até o novo valor quando mudam: use `<Numero>` (`numero.tsx`) ou `<ValorGrande>`, nunca o valor formatado direto. Peças em `src/components/caixa/comuns.tsx`.
- **Fontes:** San Francisco nos aparelhos Apple e Inter no resto (`--font-sans`). Números grandes usam `font-arredondada`, que só aparece arredondada no Safari e no iPhone; o Chrome mostra a normal.
- Visual minimalista: poucos números por tela, gráficos de evolução e comparação planejado × realizado.

## Armadilhas do Next 16 neste projeto

- Com Cache Components, componentes cliente que usam `usePathname` precisam ficar dentro de `<Suspense>` (veja `layout.tsx`).
- Evite ler `params` de rotas dinâmicas fora de `<Suspense>`: o Next avisa que a navegação deixa de ser instantânea. Os perfis são duas páginas estáticas justamente por isso.
- Ao navegar, o Next mantém a tela anterior montada (Activity) e o estado do formulário sobrevive. Para começar limpo, use `useRouter().bfcacheId` como `key` (veja `lancamento-form.tsx`).
- Sem `Math.random()`/`Date.now()` na renderização (quebra o prerender e a hidratação). Os dados de exemplo são fixos.

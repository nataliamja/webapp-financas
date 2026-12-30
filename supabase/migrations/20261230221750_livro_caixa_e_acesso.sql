-- Kiwi: acesso do casal, livro caixa, fotos e questionários.
-- Só quem está em `membros` acessa os dados. Essa tabela não pode ser alterada pelo app.

create schema if not exists private;

create table public.membros (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pessoa text not null unique check (pessoa in ('a', 'b'))
);

create function private.minha_pessoa() returns text
language sql stable security definer set search_path = ''
as $$ select pessoa from public.membros where user_id = (select auth.uid()) $$;

revoke all on function private.minha_pessoa() from public;
grant usage on schema private to authenticated;
grant execute on function private.minha_pessoa() to authenticated;

-- Valores em centavos inteiros. Poupança e transferência nunca contam como gasto nem entrada.
create table public.lancamentos (
  id uuid primary key,
  data date not null,
  tipo text not null check (tipo in ('gasto', 'entrada', 'poupanca', 'transferencia')),
  centavos bigint not null check (centavos > 0 and centavos <= 9007199254740991),
  categoria text not null,
  descricao text not null default '',
  conta text not null check (conta in ('casal', 'a', 'b')),
  conta_destino text check (conta_destino in ('casal', 'a', 'b')),
  pessoa text not null check (pessoa in ('a', 'b')),
  criado_em timestamptz not null,
  atualizado_em timestamptz not null,
  constraint destino_so_em_transferencia check (
    (tipo = 'transferencia' and conta_destino is not null and conta_destino <> conta)
    or (tipo <> 'transferencia' and conta_destino is null)
  )
);

create table public.saldos_iniciais (
  conta text primary key check (conta in ('casal', 'a', 'b')),
  centavos bigint not null check (abs(centavos) <= 9007199254740991)
);

create table public.fotos (
  pessoa text primary key check (pessoa in ('a', 'b')),
  imagem text not null check (imagem like 'data:image/jpeg;base64,%' and length(imagem) <= 300000)
);

-- Respostas pessoais: cada um só vê e altera as próprias.
create table public.questionarios (
  pessoa text primary key check (pessoa in ('a', 'b')),
  respostas jsonb not null default '{}'::jsonb check (jsonb_typeof(respostas) = 'object'),
  etapa integer not null default 0 check (etapa >= 0),
  atualizado_em timestamptz not null
);

alter table public.membros enable row level security;
alter table public.lancamentos enable row level security;
alter table public.saldos_iniciais enable row level security;
alter table public.fotos enable row level security;
alter table public.questionarios enable row level security;

revoke all on public.membros, public.lancamentos, public.saldos_iniciais, public.fotos, public.questionarios from anon, authenticated;
grant select on public.membros to authenticated;
grant select, insert, update, delete on public.lancamentos, public.saldos_iniciais, public.fotos, public.questionarios to authenticated;

create policy "ver o próprio acesso" on public.membros
  for select to authenticated using (user_id = (select auth.uid()));

create policy "casal" on public.lancamentos
  for all to authenticated
  using ((select private.minha_pessoa()) is not null)
  with check ((select private.minha_pessoa()) is not null);

create policy "casal" on public.saldos_iniciais
  for all to authenticated
  using ((select private.minha_pessoa()) is not null)
  with check ((select private.minha_pessoa()) is not null);

create policy "casal" on public.fotos
  for all to authenticated
  using ((select private.minha_pessoa()) is not null)
  with check ((select private.minha_pessoa()) is not null);

create policy "só as próprias respostas" on public.questionarios
  for all to authenticated
  using (pessoa = (select private.minha_pessoa()))
  with check (pessoa = (select private.minha_pessoa()));

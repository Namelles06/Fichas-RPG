-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em Run.
-- Cria a tabela das fichas (uma linha por pessoa) e deixa cada pessoa ler e gravar só a própria linha.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nick text,
  sheets jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "ler a propria linha" on public.profiles
  for select using (auth.uid() = id);
create policy "criar a propria linha" on public.profiles
  for insert with check (auth.uid() = id);
create policy "atualizar a propria linha" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

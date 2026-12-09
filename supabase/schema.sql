-- =====================================================================
-- A.A.A.B.U. — Atlética Biomedicina UNIUBE · esquema do banco (Supabase)
-- Rode inteiro no SQL Editor. É seguro rodar mais de uma vez.
-- =====================================================================

-- ---------- Conteúdo público ----------
create table if not exists public.modalities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  schedule text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text,
  name text not null,
  price_cents int not null default 0,
  months int not null default 1,
  benefits text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.plans add column if not exists slug text;
alter table public.plans add column if not exists months int not null default 1;
create unique index if not exists plans_slug_key on public.plans (slug);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  location text,
  image_url text,
  ticket_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price_cents int not null default 0,
  image_url text,
  buy_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.products add column if not exists description text;

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  body text,
  image_url text,
  published_at timestamptz not null default now()
);
alter table public.news add column if not exists body text;

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.album_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- ---------- Associados ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nome text,
  telefone text,
  ra text,
  periodo text,
  plano_slug text,
  forma_pagamento text,            -- 'pix' | 'cartao'
  status text not null default 'pendente',  -- 'pendente' | 'ativo' | 'inativo'
  ativo_ate date,
  numero_socio serial,
  consentimento_em timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists telefone text;
alter table public.profiles add column if not exists plano_slug text;
alter table public.profiles add column if not exists forma_pagamento text;
alter table public.profiles add column if not exists status text not null default 'pendente';
alter table public.profiles add column if not exists ativo_ate date;
alter table public.profiles add column if not exists numero_socio serial;
alter table public.profiles add column if not exists consentimento_em timestamptz;

-- Cria o perfil automaticamente no cadastro, com os dados enviados pelo formulário
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nome, telefone, ra, periodo, plano_slug, forma_pagamento, consentimento_em)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'nome',
    new.raw_user_meta_data->>'telefone',
    new.raw_user_meta_data->>'ra',
    new.raw_user_meta_data->>'periodo',
    new.raw_user_meta_data->>'plano_slug',
    new.raw_user_meta_data->>'forma_pagamento',
    case when (new.raw_user_meta_data->>'consentimento') = 'true' then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Funções ----------
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Admin confirma o pagamento: libera o painel do sócio e define a validade
create or replace function public.admin_activate_member(member uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  m int;
begin
  if not public.is_admin() then
    raise exception 'Sem permissão';
  end if;
  select coalesce(
    (select months from public.plans where slug = (select plano_slug from public.profiles where id = member)),
    1
  ) into m;
  update public.profiles
     set status = 'ativo',
         ativo_ate = (greatest(coalesce(ativo_ate, current_date), current_date) + make_interval(months => m))::date
   where id = member;
end;
$$;

create or replace function public.admin_deactivate_member(member uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Sem permissão';
  end if;
  update public.profiles set status = 'inativo' where id = member;
end;
$$;

-- Admin promove ou remove outro admin (ninguém pode remover o próprio acesso)
create or replace function public.admin_set_admin(member uuid, make_admin boolean)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Sem permissão';
  end if;
  if member = auth.uid() and not make_admin then
    raise exception 'Você não pode remover o seu próprio acesso de administrador';
  end if;
  update public.profiles
     set is_admin = make_admin,
         status = case when make_admin then 'ativo' else status end
   where id = member;
end;
$$;

-- As funções de admin só podem ser chamadas por quem está logado (e elas mesmas checam is_admin)
revoke execute on function public.admin_set_admin(uuid, boolean) from public, anon;
revoke execute on function public.admin_activate_member(uuid) from public, anon;
revoke execute on function public.admin_deactivate_member(uuid) from public, anon;

grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;
grant execute on function public.admin_activate_member(uuid) to authenticated;
grant execute on function public.admin_deactivate_member(uuid) to authenticated;

-- ---------- Segurança (RLS) ----------
alter table public.modalities   enable row level security;
alter table public.plans        enable row level security;
alter table public.events       enable row level security;
alter table public.products     enable row level security;
alter table public.news         enable row level security;
alter table public.albums       enable row level security;
alter table public.album_photos enable row level security;
alter table public.profiles     enable row level security;

do $$
declare t text;
begin
  foreach t in array array['modalities','plans','events','products','news','albums','album_photos']
  loop
    execute format('drop policy if exists "leitura publica" on public.%I', t);
    execute format('create policy "leitura publica" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin escreve" on public.%I', t);
    execute format('create policy "admin escreve" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Perfis: cada pessoa vê só o próprio; admins veem todos
drop policy if exists "perfil proprio le" on public.profiles;
create policy "perfil proprio le" on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "perfil proprio edita" on public.profiles;
create policy "perfil proprio edita" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- O próprio sócio só pode alterar contato; status, validade e admin só via funções acima
revoke update on public.profiles from anon, authenticated;
grant update (nome, telefone, ra, periodo) on public.profiles to authenticated;

-- ---------- Permissões da API (obrigatório em projetos novos) ----------
-- Desde 2026 o Supabase não libera tabelas novas para o site automaticamente.
-- Sem estes GRANTs o banco recusa a consulta antes mesmo de aplicar o RLS.
grant usage on schema public to anon, authenticated;

grant select on public.modalities, public.plans, public.events, public.products,
  public.news, public.albums, public.album_photos to anon, authenticated;
grant insert, update, delete on public.modalities, public.plans, public.events, public.products,
  public.news, public.albums, public.album_photos to authenticated;

grant select on public.profiles to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Storage (fotos) ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media leitura" on storage.objects;
create policy "media leitura" on storage.objects for select using (bucket_id = 'media');

drop policy if exists "media admin insere" on storage.objects;
create policy "media admin insere" on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin altera" on storage.objects;
create policy "media admin altera" on storage.objects for update
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin apaga" on storage.objects;
create policy "media admin apaga" on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

-- ---------- Dados iniciais ----------
insert into public.plans (slug, name, price_cents, months, benefits, sort_order) values
 ('socio-mensal',     'Sócio A.A.A.B.U. Mensal',     2000, 1, array[
   'Recebe uma carteirinha digital de sócio da A.A.A.B.U.',
   'Preços especiais nos produtos e eventos da A.A.A.B.U.',
   'Descontos nas empresas parceiras mediante apresentação da carteirinha.'], 1),
 ('socio-semestral',  'Sócio A.A.A.B.U. Semestral',  9000, 6, array[
   'Recebe uma carteirinha digital de sócio da A.A.A.B.U.',
   'Preços especiais no plano, nos produtos e eventos da A.A.A.B.U.',
   'Descontos nas empresas parceiras mediante apresentação da carteirinha.'], 2),
 ('atleta-mensal',    'Atleta A.A.A.B.U. Mensal',    5000, 1, array[
   'Garante o acesso livre aos treinos de todas as modalidades da A.A.A.B.U.',
   'Preços especiais nos produtos e eventos da A.A.A.B.U.',
   'Descontos nas empresas parceiras mediante apresentação da carteirinha.'], 3),
 ('atleta-semestral', 'Atleta A.A.A.B.U. Semestral', 27000, 6, array[
   'Garante o acesso livre aos treinos de todas as modalidades da A.A.A.B.U.',
   'Preços especiais no plano, nos produtos e eventos da A.A.A.B.U.',
   'Descontos nas empresas parceiras mediante apresentação da carteirinha.'], 4)
on conflict (slug) do nothing;

insert into public.modalities (name, description, sort_order)
select 'Vôlei feminino', 'Equipe feminina de vôlei da A.A.A.B.U.', 1
where not exists (select 1 from public.modalities where name = 'Vôlei feminino');

-- Reconcilia contas já existentes no Authentication que ficaram sem perfil.
-- Seguro para executar novamente e não altera perfis existentes.
insert into public.profiles (
  id, email, nome, telefone, ra, periodo, plano_slug, forma_pagamento, consentimento_em
)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'nome', 'Associado'),
  u.raw_user_meta_data->>'telefone',
  u.raw_user_meta_data->>'ra',
  u.raw_user_meta_data->>'periodo',
  u.raw_user_meta_data->>'plano_slug',
  u.raw_user_meta_data->>'forma_pagamento',
  case
    when u.raw_user_meta_data->>'consentimento' = 'true' then u.created_at
    else null
  end
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- ---------- Como virar admin ----------
-- Crie sua conta pelo site e rode (trocando o e-mail):
--   update public.profiles set is_admin = true, status = 'ativo'
--   where email = 'seu@email.com';

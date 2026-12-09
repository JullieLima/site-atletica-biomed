-- =====================================================================
-- Ferramentas de administração (rodar no SQL Editor do Supabase)
-- Use só para o PRIMEIRO admin. Depois, promova os demais pelo painel
-- (/admin > Associados > Tornar admin).
-- =====================================================================

-- 1) Cria os perfis ausentes para todas as contas que existem no Authentication.
--    Use este bloco depois de restaurar ou criar contas no Supabase.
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

-- 2) Torna uma conta admin.
--    Antes, a pessoa precisa ter criado a conta em /cadastro.
--    Troque o e-mail pelo da conta.
insert into public.profiles (id, email, nome, is_admin, status)
select id, email, 'Administrador', true, 'ativo'
from auth.users
where lower(trim(email)) = lower(trim('seu@email.com'))
on conflict (id) do update
  set is_admin = true, status = 'ativo', email = excluded.email;

-- 3) Conferir quem é admin
-- select email, nome, is_admin, status from public.profiles order by is_admin desc, created_at;

-- 4) Ver contas que ainda não têm perfil (aparecem com perfil vazio)
-- select u.email, p.id as perfil
-- from auth.users u left join public.profiles p on p.id = u.id;

-- 5) Remover admin de uma conta
-- update public.profiles set is_admin = false where email = 'outro@email.com';

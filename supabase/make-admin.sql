-- =====================================================================
-- Ferramentas de administração (rodar no SQL Editor do Supabase)
-- Use só para o PRIMEIRO admin. Depois, promova os demais pelo painel
-- (/admin > Associados > Tornar admin).
-- =====================================================================

-- 1) Torna uma conta admin (cria o perfil se ele não existir).
--    Antes, a pessoa precisa ter criado a conta em /cadastro.
--    Troque o e-mail pelo da conta.
insert into public.profiles (id, email, nome, is_admin, status)
select id, email, 'Administrador', true, 'ativo'
from auth.users
where email = 'seu@email.com'
on conflict (id) do update
  set is_admin = true, status = 'ativo', email = excluded.email;

-- 2) Conferir quem é admin
-- select email, nome, is_admin, status from public.profiles order by is_admin desc, created_at;

-- 3) Ver contas que ainda não têm perfil (aparecem com perfil vazio)
-- select u.email, p.id as perfil
-- from auth.users u left join public.profiles p on p.id = u.id;

-- 4) Remover admin de uma conta
-- update public.profiles set is_admin = false where email = 'outro@email.com';

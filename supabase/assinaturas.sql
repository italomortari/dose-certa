-- Dose Certa v13. Execute no SQL Editor. As tabelas só atendem à função de servidor.
begin;
create table if not exists public.dc_members (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (length(name) between 2 and 80),
  kind text not null check (kind in ('personal','professional')),
  plan text not null check(plan in ('monthly','annual','network')),
  trial_until timestamptz,
  customer text unique,
  active boolean not null default false,
  managed boolean not null default false,
  paid_until timestamptz,
  listing jsonb,
  consent_at timestamptz,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  check ((kind='professional' and trial_until is null and plan='network')
    or (kind='personal' and listing is null and not verified and plan<>'network')),
  check (not verified or (listing is not null and consent_at is not null))
);
alter table public.dc_members enable row level security;
revoke all on public.dc_members from public, anon, authenticated;
grant select,insert,update,delete on public.dc_members to service_role;
create index if not exists dc_active_listings on public.dc_members (paid_until) where verified and active;
-- A publicação antiga não deve contornar as regras de assinatura.
do $$ begin
  if to_regclass('public.verified_professional_profiles') is not null then
    execute 'revoke all on public.verified_professional_profiles from anon, authenticated, public';
  end if;
end $$;
commit;

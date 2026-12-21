create table if not exists public.dc_posts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 group_key text not null check(group_key in ('Rotina','Movimento','Receitas')),
 body text not null check(char_length(trim(body)) between 1 and 500),
 approved boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.dc_posts enable row level security;
revoke all on public.dc_posts from public, anon, authenticated;
grant select,insert,update,delete on public.dc_posts to service_role;
create index if not exists dc_posts_group_date on public.dc_posts(group_key,created_at desc);

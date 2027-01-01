create table admin_users(user_id uuid primary key references auth.users on delete cascade);
alter table admin_users enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public
as $$ select exists(select 1 from admin_users where user_id=auth.uid()) $$;
create table matches(id uuid primary key default gen_random_uuid(),
 tennis_math_url text not null check(tennis_math_url like 'https://prod.server.sevencourts.com/tableau/%'),
 court text not null, start_at timestamptz not null, end_at timestamptz, banner text,
 is_active boolean not null default true, created_at timestamptz not null default now());
create unique index one_active on matches(is_active) where is_active;
alter table matches enable row level security;
create policy read on matches for select using(true);
create policy admin on matches for all using(is_admin()) with check(is_admin());
create function go_live(url text, campo text, inizio timestamptz) returns void language plpgsql as $$ begin
 if not is_admin() then raise exception 'non autorizzato'; end if;
 update matches set is_active=false, end_at=coalesce(end_at,now()) where is_active;
 insert into matches(tennis_math_url,court,start_at) values(url,campo,inizio);
end $$;
create table heartbeat(id int primary key, seen timestamptz not null);
alter table heartbeat enable row level security;
create function heartbeat() returns void language sql security definer set search_path=public
as $$ insert into heartbeat values(1,now()) on conflict(id) do update set seen=now() $$;

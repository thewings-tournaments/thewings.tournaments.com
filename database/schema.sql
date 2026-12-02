
-- THE WINGS TOURNAMENTS private entry database. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.tournament_entries (
 id uuid primary key default gen_random_uuid(),
 reference text not null unique,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 tournament text not null check(tournament in ('BR Solo - 150','BR Solo - 500','BR Solo - 130','BR Solo - 75','BR Solo','BR Duo','BR Squad','Clash Squad')),
 format text not null check(format in ('Solo','Duo','Squad')),
 full_name text not null,
 team text not null default '',
 ign text not null,
 uid text not null,
 whatsapp text not null,
 email text not null default '',
 teammates text not null default '',
 notes text not null default '',
 status text not null default 'pending' check(status in ('pending','confirmed','waitlisted','rejected')),
 assigned_slot integer check(assigned_slot is null or assigned_slot between 1 and 9999)
);
create index if not exists tournament_entries_created_at_idx on public.tournament_entries(created_at desc);
create index if not exists tournament_entries_status_idx on public.tournament_entries(status);
create index if not exists tournament_entries_tournament_idx on public.tournament_entries(tournament);
create unique index if not exists tournament_entries_unique_confirmed_slot
 on public.tournament_entries(tournament,assigned_slot) where assigned_slot is not null and status='confirmed';

alter table public.tournament_entries enable row level security;
revoke all on public.tournament_entries from anon,authenticated;
grant all on public.tournament_entries to service_role;

create table if not exists public.manager_login_limits(
 ip_hash text primary key,attempts integer not null default 0,
 window_started_at timestamptz not null default now(),blocked_until timestamptz
);
create table if not exists public.entry_submission_limits(
 ip_hash text primary key,attempts integer not null default 0,
 window_started_at timestamptz not null default now(),blocked_until timestamptz
);
alter table public.manager_login_limits enable row level security;
alter table public.entry_submission_limits enable row level security;
revoke all on public.manager_login_limits from anon,authenticated;
revoke all on public.entry_submission_limits from anon,authenticated;
grant all on public.manager_login_limits to service_role;
grant all on public.entry_submission_limits to service_role;

create or replace function public.consume_manager_login_attempt(p_ip_hash text)
returns boolean language plpgsql security definer set search_path=public as $$
declare v public.manager_login_limits%rowtype;
begin
 if p_ip_hash is null or length(p_ip_hash)<32 then return false; end if;
 insert into public.manager_login_limits(ip_hash) values(p_ip_hash) on conflict(ip_hash) do nothing;
 select * into v from public.manager_login_limits where ip_hash=p_ip_hash for update;
 if v.blocked_until is not null and v.blocked_until>now() then return false; end if;
 if v.window_started_at<now()-interval '15 minutes' then
  update public.manager_login_limits set attempts=1,window_started_at=now(),blocked_until=null where ip_hash=p_ip_hash;return true;
 end if;
 if v.attempts>=5 then update public.manager_login_limits set blocked_until=now()+interval '15 minutes' where ip_hash=p_ip_hash;return false;end if;
 update public.manager_login_limits set attempts=attempts+1 where ip_hash=p_ip_hash;return true;
end;$$;

create or replace function public.consume_public_entry_attempt(p_ip_hash text)
returns boolean language plpgsql security definer set search_path=public as $$
declare v public.entry_submission_limits%rowtype;
begin
 if p_ip_hash is null or length(p_ip_hash)<32 then return false; end if;
 insert into public.entry_submission_limits(ip_hash) values(p_ip_hash) on conflict(ip_hash) do nothing;
 select * into v from public.entry_submission_limits where ip_hash=p_ip_hash for update;
 if v.blocked_until is not null and v.blocked_until>now() then return false; end if;
 if v.window_started_at<now()-interval '10 minutes' then
  update public.entry_submission_limits set attempts=1,window_started_at=now(),blocked_until=null where ip_hash=p_ip_hash;return true;
 end if;
 if v.attempts>=5 then update public.entry_submission_limits set blocked_until=now()+interval '10 minutes' where ip_hash=p_ip_hash;return false;end if;
 update public.entry_submission_limits set attempts=attempts+1 where ip_hash=p_ip_hash;return true;
end;$$;

create or replace function public.assign_entry_slot(p_entry_id uuid,p_slot integer)
returns setof public.tournament_entries language plpgsql set search_path=public as $$
declare v_tournament text;
begin
 if p_slot is null or p_slot<1 or p_slot>9999 then raise exception 'INVALID_SLOT';end if;
 select tournament into v_tournament from public.tournament_entries where id=p_entry_id for update;
 if v_tournament is null then raise exception 'ENTRY_NOT_FOUND';end if;
 perform pg_advisory_xact_lock(hashtext(v_tournament),p_slot);
 if exists(select 1 from public.tournament_entries where tournament=v_tournament and assigned_slot=p_slot and status='confirmed' and id<>p_entry_id) then raise exception 'SLOT_ALREADY_TAKEN';end if;
 return query update public.tournament_entries set assigned_slot=p_slot,status='confirmed',updated_at=now() where id=p_entry_id returning *;
end;$$;

revoke all on function public.consume_manager_login_attempt(text) from public,anon,authenticated;
revoke all on function public.consume_public_entry_attempt(text) from public,anon,authenticated;
revoke all on function public.assign_entry_slot(uuid,integer) from public,anon,authenticated;
grant execute on function public.consume_manager_login_attempt(text) to service_role;
grant execute on function public.consume_public_entry_attempt(text) to service_role;
grant execute on function public.assign_entry_slot(uuid,integer) to service_role;

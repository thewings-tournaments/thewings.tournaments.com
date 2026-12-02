-- THE WINGS TOURNAMENTS: free shared registration + payment workflow
-- Run AFTER database/schema.sql in Supabase SQL Editor.

alter table public.tournament_entries
  add column if not exists payment_amount integer,
  add column if not exists payment_method text,
  add column if not exists payment_received_at timestamptz;

alter table public.tournament_entries
  alter column status set default 'incomplete';

alter table public.tournament_entries
  drop constraint if exists tournament_entries_status_check;

alter table public.tournament_entries
  add constraint tournament_entries_status_check
  check (status in ('incomplete','pending','complete','waitlisted','rejected','confirmed','banned','session_ended'));

alter table public.tournament_entries
  drop constraint if exists tournament_entries_payment_amount_check;

alter table public.tournament_entries
  add constraint tournament_entries_payment_amount_check
  check (payment_amount is null or payment_amount in (75,130,150,500));

drop index if exists public.tournament_entries_unique_confirmed_slot;
create unique index if not exists tournament_entries_unique_booked_slot
  on public.tournament_entries(tournament, assigned_slot)
  where assigned_slot is not null and status in ('complete','confirmed');

create index if not exists tournament_entries_payment_status_idx
  on public.tournament_entries(status, created_at desc);

alter table public.tournament_entries enable row level security;
revoke all on public.tournament_entries from anon, authenticated;

-- A browser submission must never set status, slot, or payment fields.
revoke insert on public.tournament_entries from anon, authenticated;
revoke insert (id, reference, created_at, updated_at, tournament, format, full_name, team,
  ign, uid, whatsapp, email, teammates, notes, status, assigned_slot,
  payment_amount, payment_method, payment_received_at) on public.tournament_entries from anon, authenticated;
grant insert (
  reference, tournament, format, full_name, team, ign, uid,
  whatsapp, email, teammates, notes
) on public.tournament_entries to anon;

-- Public visitors can submit only player/application fields.
-- They cannot read entries or set status, payment, or slot fields.
grant insert (
  reference, tournament, format, full_name, team, ign, uid,
  whatsapp, email, teammates, notes
) on public.tournament_entries to anon;

drop policy if exists public_can_submit_incomplete_entry on public.tournament_entries;
create policy public_can_submit_incomplete_entry
on public.tournament_entries
for insert to anon
with check (
  status = 'incomplete'
  and tournament = 'BR Solo - 150'
  and format = 'Solo'
  and coalesce(team,'') = ''
  and coalesce(teammates,'') = ''
  and assigned_slot is null
  and payment_amount is null
  and payment_method is null
  and payment_received_at is null
);

-- Only the one designated manager account can read/update records.
grant select on public.tournament_entries to authenticated;
grant update (status, assigned_slot, payment_amount, payment_method, payment_received_at) on public.tournament_entries to authenticated;
grant delete on public.tournament_entries to authenticated;

drop policy if exists manager_can_read_entries on public.tournament_entries;
create policy manager_can_read_entries
on public.tournament_entries
for select to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = 'thewings.tournaments@gmail.com');

drop policy if exists manager_can_update_entry_status on public.tournament_entries;
create policy manager_can_update_entry_status
on public.tournament_entries
for update to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = 'thewings.tournaments@gmail.com')
with check (lower(coalesce(auth.jwt()->>'email','')) = 'thewings.tournaments@gmail.com');

drop policy if exists manager_can_delete_session_ended_entry on public.tournament_entries;
create policy manager_can_delete_session_ended_entry
on public.tournament_entries
for delete to authenticated
using (
  lower(coalesce(auth.jwt()->>'email','')) = 'thewings.tournaments@gmail.com'
  and status = 'session_ended'
);

-- Atomically verify a pending entry, take the next free slot for its format,
-- save the amount received, and mark the entry complete.
create or replace function public.mark_entry_paid(p_entry_id uuid, p_amount integer)
returns table(entry_id uuid, slot_number integer, amount_received integer)
language plpgsql
security invoker
set search_path = public, auth
as $$
declare
  v_tournament text;
  v_required_amount integer;
  v_slot integer;
begin
  if lower(coalesce((select auth.jwt())->>'email','')) <> 'thewings.tournaments@gmail.com' then
    raise exception 'MANAGER_ACCESS_REQUIRED';
  end if;

  select tournament
    into v_tournament
    from public.tournament_entries
   where id = p_entry_id
     and status = 'pending'
     and format = 'Solo'
   for update;

  if not found then
    raise exception 'ENTRY_NOT_PENDING';
  end if;

  v_required_amount := case v_tournament
    when 'BR Solo - 150' then 150
    when 'BR Solo - 500' then 500
    when 'BR Solo - 130' then 130
    when 'BR Solo - 75' then 75
    when 'BR Solo' then 500
    else null
  end;

  if v_required_amount is null then
    raise exception 'TOURNAMENT_TIER_NOT_SUPPORTED';
  end if;
  if p_amount is distinct from v_required_amount then
    raise exception 'ENTRY_FEE_MUST_BE_%', v_required_amount;
  end if;

  perform pg_advisory_xact_lock(hashtext(v_tournament));

  select slots.slot_no
    into v_slot
    from generate_series(1,9999) as slots(slot_no)
   where not exists (
     select 1
       from public.tournament_entries e
      where e.tournament = v_tournament
        and e.assigned_slot = slots.slot_no
        and e.status in ('complete','confirmed')
   )
   order by slots.slot_no
   limit 1;

  if v_slot is null then
    raise exception 'NO_SLOTS_AVAILABLE';
  end if;

  return query
  update public.tournament_entries e
     set status = 'complete',
         assigned_slot = v_slot,
         payment_amount = p_amount,
         payment_method = 'Easypaisa',
         payment_received_at = now(),
         updated_at = now()
   where e.id = p_entry_id
  returning e.id, e.assigned_slot, e.payment_amount;
end;
$$;

revoke all on function public.mark_entry_paid(uuid, integer) from public, anon;
grant execute on function public.mark_entry_paid(uuid, integer) to authenticated;


returns table(entry_id uuid, slot_number integer, amount_received integer)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_tournament text;
  v_slot integer;
begin
  if lower(coalesce(auth.jwt()->>'email','')) <> 'thewings.tournaments@gmail.com' then
    raise exception 'MANAGER_ACCESS_REQUIRED';
  end if;

  if p_amount is null or p_amount < 1 or p_amount > 100000000 then
    raise exception 'INVALID_PAYMENT_AMOUNT';
  end if;

  select tournament
    into v_tournament
    from public.tournament_entries
   where id = p_entry_id and status = 'pending'
   for update;

  if not found then
    raise exception 'ENTRY_NOT_PENDING';
  end if;

  -- Serialize slot selection for this tournament type.
  perform pg_advisory_xact_lock(hashtext(v_tournament));

  select slots.slot_no
    into v_slot
    from generate_series(1,9999) as slots(slot_no)
   where not exists (
     select 1
       from public.tournament_entries e
      where e.tournament = v_tournament
        and e.assigned_slot = slots.slot_no
        and e.status in ('complete','confirmed')
   )
   order by slots.slot_no
   limit 1;

  if v_slot is null then
    raise exception 'NO_SLOTS_AVAILABLE';
  end if;

  return query
  update public.tournament_entries e
     set status = 'complete',
         assigned_slot = v_slot,
         payment_amount = p_amount,
         payment_method = 'Easypaisa',
         payment_received_at = now(),
         updated_at = now()
   where e.id = p_entry_id
  returning e.id, e.assigned_slot, e.payment_amount;
end;
$$;

revoke all on function public.mark_entry_paid(uuid, integer) from public, anon;
grant execute on function public.mark_entry_paid(uuid, integer) to authenticated;

-- Enable live updates for the authenticated manager panel.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'tournament_entries'
     ) then
    execute 'alter publication supabase_realtime add table public.tournament_entries';
  end if;
end;
$$;

-- Keep updated_at current when the manager changes an entry status.
create or replace function public.touch_tournament_entry_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tournament_entries_touch_updated_at on public.tournament_entries;
create trigger tournament_entries_touch_updated_at
before update on public.tournament_entries
for each row execute function public.touch_tournament_entry_updated_at();

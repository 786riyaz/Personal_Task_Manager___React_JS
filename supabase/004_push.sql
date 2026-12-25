-- Server push notifications (run once in the Supabase SQL Editor)
create table if not exists public.push_devices (
  token      text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('web','expo')),
  data       jsonb,
  timezone   text not null default 'Asia/Kolkata',
  updated_at timestamptz not null default now()
);
alter table public.push_devices enable row level security;
drop policy if exists own_devices on public.push_devices;
create policy own_devices on public.push_devices for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- a phone or browser that changes account is moved to the new one
create or replace function public.register_device(p_token text, p_kind text, p_data jsonb, p_timezone text)
returns void language sql security definer set search_path = public as $$
  insert into push_devices (token, user_id, kind, data, timezone) values (p_token, auth.uid(), p_kind, p_data, p_timezone)
  on conflict (token) do update set user_id = auth.uid(), kind = excluded.kind, data = excluded.data, timezone = excluded.timezone, updated_at = now();
$$;
revoke all on function public.register_device from public, anon;
grant execute on function public.register_device to authenticated;

-- what was already sent (server only)
create table if not exists public.push_sent (
  user_id uuid not null references auth.users(id) on delete cascade,
  key     text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.push_sent enable row level security;

create table if not exists public.push_status (id int primary key, last_run timestamptz not null);
alter table public.push_status enable row level security;
drop policy if exists read_status on public.push_status;
create policy read_status on public.push_status for select to authenticated using (true);

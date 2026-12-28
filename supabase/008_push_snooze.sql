-- Quiet hours, daily summary and snooze for server push. Run once; safe to run again.
alter table public.push_devices add column if not exists prefs jsonb;

create table if not exists public.snoozes (
  task_id uuid primary key references public.tasks(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  until   timestamptz not null
);
alter table public.snoozes enable row level security;
drop policy if exists own_snoozes on public.snoozes;
create policy own_snoozes on public.snoozes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
notify pgrst, 'reload schema';

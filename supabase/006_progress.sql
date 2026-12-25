-- Partial progress for tasks (run once in the Supabase SQL Editor, BEFORE using the new app version)
alter table public.tasks
  add column if not exists progress_done  smallint,
  add column if not exists progress_total smallint;
alter table public.tasks drop constraint if exists tasks_progress_check;
alter table public.tasks add constraint tasks_progress_check check (
  (progress_done is null and progress_total is null) or
  (progress_total between 2 and 4 and progress_done between 1 and progress_total - 1)
);

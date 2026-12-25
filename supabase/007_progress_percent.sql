-- Progress in steps of 10% (run once in the Supabase SQL Editor, after 006)
alter table public.tasks drop constraint if exists tasks_progress_check;

-- round values saved earlier (33%, 75% ...) to the nearest 10%
update public.tasks set progress_done = least(90, round(progress_done * 10.0 / progress_total) * 10), progress_total = 100
where progress_total is not null and progress_total <> 100;

alter table public.tasks add constraint tasks_progress_check check (
  (progress_done is null and progress_total is null) or
  (progress_total between 2 and 100 and progress_done between 1 and progress_total - 1)
);

-- Run AFTER deploying the function. Replace the two values in CAPITALS first.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('send-reminders', '* * * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object('x-cron-secret', 'YOUR-CRON-SECRET')
  );
$$);

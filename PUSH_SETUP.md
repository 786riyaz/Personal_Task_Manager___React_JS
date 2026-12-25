# Push notifications for web and mobile

Run these once, in this folder. YOUR-PROJECT-REF is the first part of your Supabase URL.

1. Supabase SQL Editor: run `supabase/004_push.sql`.
2. Make keys: `npx web-push generate-vapid-keys`. Also choose a long random text as the cron secret.
3. Deploy the function:
```
npx supabase login
npx supabase secrets set --project-ref YOUR-PROJECT-REF VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:you@example.com CRON_SECRET=...
npx supabase functions deploy send-reminders --project-ref YOUR-PROJECT-REF
```
4. Edit the two values in `supabase/005_cron.sql` and run it in the SQL Editor (do not commit your real secret).
5. Web: add the VAPID **public** key to `.env` and as the GitHub secret `VITE_VAPID_PUBLIC_KEY`, then push.
6. Android: follow "Server push" in the mobile project's README.

Check: `select * from push_status;` shows a time from the last minute, and `select kind, updated_at from push_devices;` lists your devices.
Until push works, both apps keep their own reminders as before. On iPhone, web push needs "Add to Home Screen".

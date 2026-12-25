# Personal Task Manager (Web)

## Run
1. Put your existing `.env` in this folder (see `.env.example`).
2. `npm i && npm run dev`

## Deploy
`npm run build`, then host the `dist/` folder over HTTPS (Vercel, Netlify and similar). Set the two `VITE_` variables in the host's settings.

## Supabase setting (required once)
Authentication > URL Configuration > Redirect URLs: add `http://localhost:5173/**` and `https://786riyaz.github.io/Personal_Task_Manager___React_JS/**`.
Keep the mobile entries. Brevo and the database stay the same.

## Notifications
Allow them in the app. With server push set up (see PUSH_SETUP.md) they arrive even when the site is closed; without it, only while a tab is open.

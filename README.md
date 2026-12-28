<div align="center">

<img src="public/icon-192.png" alt="Personal Task Manager icon" width="96">

# Personal Task Manager (Web)

**A task manager with lists, groups and multiline tasks. It works offline and installs as an app.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_+_Postgres-3FCF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?logo=pwa&logoColor=white)

### [Open the live app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/)

**Personal Task Manager on every platform:** [Web](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) · [Windows](https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) · [Android](https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase)

</div>

---

## Table of contents

- [Overview](#overview)
- [Quick start](#quick-start)
- [Screenshots](#screenshots)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Database](#database)
- [Data access and offline sync](#data-access-and-offline-sync)
- [Reminders and notifications](#reminders-and-notifications)
- [Authentication and security](#authentication-and-security)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Setting up a new Supabase project](#setting-up-a-new-supabase-project)
- [Commands](#commands)
- [Deployment](#deployment)
- [Error handling and validation](#error-handling-and-validation)
- [Performance](#performance)
- [Testing and code quality](#testing-and-code-quality)
- [Related Applications](#related-applications)
- [Developer](#developer)

## Overview

Personal Task Manager is similar to Microsoft To Do, with two main differences: tasks can be organised into **groups** within a list, and a task can span **multiple lines**. It is a React single-page application that stores data in Supabase.

The requirements are described in the [Software Requirements Specification](000_Docs/SRS%20Task%20Manager%20Application.md).

## Quick start

### Run
1. Put your existing `.env` in this folder (see `.env.example`).
2. `npm i && npm run dev`

### Deploy
`npm run build`, then host the `dist/` folder over HTTPS (Vercel, Netlify and similar). Set the two `VITE_` variables in the host's settings.

### Supabase setting (required once)
Authentication > URL Configuration > Redirect URLs: add `http://localhost:5173/**` and `https://786riyaz.github.io/Personal_Task_Manager___React_JS/**`.
Keep the mobile entries. Brevo and the database stay the same.

### Notifications
Allow them in the app. With server push set up (see PUSH_SETUP.md) they arrive even when the site is closed; without it, only while a tab is open.

## Screenshots

### Daily planning

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/01-my-day-dark.png" alt="My Day (dark)" width="100%"><br><sub>My Day (dark)</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/09-my-day-light.png" alt="My Day (light)" width="100%"><br><sub>My Day (light)</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/02-important.png" alt="Important" width="100%"><br><sub>Important</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/03-planned.png" alt="Planned" width="100%"><br><sub>Planned</sub></td>
</tr>
</table>

### Calendar, report and trash

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/04-calendar-month.png" alt="Calendar" width="100%"><br><sub>Calendar</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/05-weekly-report.png" alt="Weekly report" width="100%"><br><sub>Weekly report</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/06-trash.png" alt="Trash" width="100%"><br><sub>Trash</sub></td>
</tr>
</table>

### Lists and task details

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/07-list-with-groups.png" alt="List with groups" width="100%"><br><sub>List with groups</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/08-list-completed-tasks.png" alt="Completed tasks" width="100%"><br><sub>Completed tasks</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/16-app-task-details.png" alt="Task details" width="100%"><br><sub>Task details</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/20-add-task-with-schedule.png" alt="Adding a task with a schedule" width="100%"><br><sub>Adding a task with a schedule</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/21-task-subtasks.png" alt="Subtasks" width="100%"><br><sub>Subtasks</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/22-working-on-now.png" alt="Working on now" width="100%"><br><sub>Working on now</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/19-delete-undo.png" alt="Undo after delete" width="100%"><br><sub>Undo after delete</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/10-backup-and-cleanup.png" alt="Backup and cleanup" width="100%"><br><sub>Backup and cleanup</sub></td>
</tr>
</table>

### Notifications

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="00_UT/17-notifications-enabled.png" alt="Notifications enabled" width="100%"><br><sub>Notifications enabled</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/23-reminder-notification.png" alt="Reminder" width="100%"><br><sub>Reminder</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/24-due-time-notification.png" alt="Due time alert" width="100%"><br><sub>Due time alert</sub></td>
</tr>
</table>

### Mobile layout

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="00_UT/30-mobile-my-day.png" alt="My Day" width="100%"><br><sub>My Day</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/29-mobile-important.png" alt="Important" width="100%"><br><sub>Important</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/28-mobile-planned.png" alt="Planned" width="100%"><br><sub>Planned</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="00_UT/26-mobile-calendar-month.png" alt="Calendar: month" width="100%"><br><sub>Calendar: month</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/27-mobile-calendar-week.png" alt="Calendar: week" width="100%"><br><sub>Calendar: week</sub></td>
<td align="center" valign="top" width="33%"><img src="00_UT/25-mobile-menu.png" alt="Menu" width="100%"><br><sub>Menu</sub></td>
</tr>
</table>

<details>
<summary><b>Sign in and first run</b></summary>
<br>

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/32-sign-in.png" alt="Sign in" width="100%"><br><sub>Sign in</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/31-first-run.png" alt="First run" width="100%"><br><sub>First run</sub></td>
</tr>
</table>

</details>

<details>
<summary><b>Installing as an app</b></summary>
<br>

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/11-pwa-install-prompt.png" alt="Install prompt" width="100%"><br><sub>Install prompt</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/12-pwa-install-confirm.png" alt="Confirm install" width="100%"><br><sub>Confirm install</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/13-pwa-installing.png" alt="Installing" width="100%"><br><sub>Installing</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/14-pwa-installed.png" alt="Installed" width="100%"><br><sub>Installed</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/15-app-my-day-light.png" alt="Installed app" width="100%"><br><sub>Installed app</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/18-app-window-menu.png" alt="App window menu" width="100%"><br><sub>App window menu</sub></td>
</tr>
</table>

</details>

## Features

### Tasks

- Multiline tasks: <kbd>Enter</kbd> adds a line, <kbd>Ctrl</kbd> + <kbd>Enter</kbd> saves
- Subtasks, important flag, due date and time, reminder and **Work on this now**
- Progress from 0 to 100 percent in steps of 10; 100 completes the task
- Daily, weekly and monthly repeat. Completing a repeating task creates the next one with its subtasks
- Drag and drop to reorder, move between groups, or move to My Day
- 8-second undo after deleting, and **Clear completed**

### Views

| View | Purpose |
|---|---|
| My Day | Today's tasks, with suggestions from yesterday and tasks due today |
| Important | Starred tasks |
| Planned | Tasks with a due date |
| Calendar | Week and month views with swipe on touch screens |
| Weekly report | Tasks completed in the last 7 days, by day and list |
| Trash | Restore items deleted in the last 7 days |
| Search | Find tasks by text |

### Data and appearance

- Lists and groups can be created, renamed and deleted
- **Add default lists** creates Work, Personal, Grocery, Learning and Entertainment
- JSON backup export and import. Import adds missing items and restores trashed ones without overwriting existing ones
- Delete completed, all tasks or all data; the last two require typing `DELETE`
- Dark (default) and light themes
- Desktop sidebar, and a tab bar with a menu drawer on small screens

### Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> | My Day / Important / Planned |
| <kbd>R</kbd> | Weekly report |
| <kbd>N</kbd> | Focus the new-task box |
| <kbd>/</kbd> | Focus search |
| <kbd>T</kbd> | Change theme |
| <kbd>Esc</kbd> | Close task details |

## Technology stack

| Area | Technology |
|---|---|
| Framework | React 18, TypeScript 5 (strict) |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Server state | TanStack Query 5 |
| Drag and drop | dnd-kit |
| Backend | Supabase: Auth, PostgreSQL, Row Level Security, Edge Functions, `pg_cron` |
| Push | Web Push (VAPID) and Expo Push |
| Offline and install | Service worker and web app manifest |
| Hosting | GitHub Pages through GitHub Actions |

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React UI"]
        Store["useData store"]
        Local[("localStorage<br/>cache and outbox")]
        SW["Service worker"]
    end
    subgraph Supabase
        Auth["Auth"]
        DB[("PostgreSQL + RLS")]
        Cron["pg_cron"]
        Fn["Edge Function<br/>send-reminders"]
    end
    UI --> Auth
    UI --> Store
    Store <--> Local
    Store <--> DB
    Cron --> Fn --> DB
    Fn --> Push["Web Push / Expo"] --> SW
```

| Decision | Effect |
|---|---|
| Single-page app, no custom API server | Static hosting; the database enforces access |
| Optimistic updates with an outbox | The interface responds immediately and changes survive being offline |
| Client-generated UUIDs | Items can be created offline and linked at once |
| Soft delete | Lists, groups and tasks can be restored for 7 days |
| Polling every 30 seconds | No Realtime subscription is needed |
| Relative Vite base path | The build works under a GitHub Pages sub-path |

## Database

```mermaid
erDiagram
    lists ||--o{ task_groups : contains
    lists ||--o{ tasks : contains
    task_groups |o--o{ tasks : groups
    tasks ||--o{ subtasks : has
```

| Table | Main columns |
|---|---|
| `lists` | `name`, `position`, `is_my_day`, `deleted_at` |
| `task_groups` | `list_id`, `name`, `position`, `deleted_at` |
| `tasks` | `list_id`, `group_id`, `title`, `is_important`, `is_completed`, `is_current`, `due_date`, `due_time`, `my_day_date`, `reminder_at`, `repeat_rule`, `progress_done`, `progress_total`, `position`, `deleted_at` |
| `subtasks` | `task_id`, `title`, `is_completed`, `position` |
| `push_devices` | Registered browsers and phones with time zone |
| `push_sent` | Alerts already sent |
| `push_status` | Last run of the reminder job |

Every table has `user_id` except `push_status`, and Row Level Security is enabled on all of them.

| Migration | Contents |
|---|---|
| [`001_schema.sql`](supabase/001_schema.sql) | Tables, indexes, triggers, RLS policies and grants |
| [`002_phase2.sql`](supabase/002_phase2.sql) | My Day flag, due time, reminders, current task |
| [`003_trash.sql`](supabase/003_trash.sql) | Soft delete and daily purge |
| [`004_push.sql`](supabase/004_push.sql) | Push tables and `register_device` |
| [`005_cron.sql`](supabase/005_cron.sql) | Runs the reminder function every minute |
| [`006_progress.sql`](supabase/006_progress.sql) | Progress columns |
| [`007_progress_percent.sql`](supabase/007_progress_percent.sql) | Progress in steps of 10 percent |

## Data access and offline sync

| Operation | Behavior |
|---|---|
| Read | Selects the four task tables ordered by `position` |
| Add | `upsert`, so a retry does not create duplicates |
| Edit | `update` by `id`; bulk edits in batches of 100 |
| Delete | Sets `deleted_at`; subtasks are removed permanently |

Changes are queued in `localStorage` and sent in order. The queue is retried every 15 seconds and when the browser comes online. A network or server error keeps the operation; any other rejection shows an alert and drops it. The last loaded data is used when the server cannot be reached. A **My Day** list is created if the account has none.

## Reminders and notifications

| Situation | How alerts arrive |
|---|---|
| Server push set up and running | The Edge Function sends them, even when the site is closed |
| Otherwise | The open tab checks every 15 seconds and shows missed reminders on return |

Setup steps are in [PUSH_SETUP.md](PUSH_SETUP.md).

| Edge Function | Detail |
|---|---|
| Name | `send-reminders` (`POST`, called by `pg_cron`) |
| Authorization | `x-cron-secret` header; JWT verification is off |
| Success | `{ "sent": 0 }` |
| Errors | `403` wrong secret, `500` database error |

## Authentication and security

- Email and password through Supabase Auth; passwords need at least 6 characters
- Sign-up confirmation and password reset links return to the app
- Row Level Security limits each user to their own data
- Composite foreign keys keep lists, groups, tasks and subtasks under one owner
- Importing a backup from another account is rejected
- The anon key is public by design. Keep the `service_role` key, VAPID private key and cron secret on the server only; none of them belongs in a `VITE_` variable
- Do not commit `.vapid.json` or a filled-in `005_cron.sql`

## Project structure

```text
├── src/
│   ├── main.tsx            # Entry, session, password recovery
│   ├── App.tsx             # Sign-in form, layout and views
│   ├── data.ts             # Queries, outbox and mutations
│   ├── lib.ts              # Supabase client, types, date helpers
│   ├── ui.tsx              # Composer, task row, task details
│   ├── features.tsx        # Calendar, trash, backup
│   ├── extras.tsx          # Lists, reminders, report, dialogs
│   ├── push.ts             # Web Push registration and sign-out
│   ├── fields.tsx          # Date and time fields
│   ├── PasswordInput.tsx   # Password field with show/hide
│   ├── icons.tsx           # Icons
│   └── index.css           # Styles and themes
├── public/                 # Icons, manifest, service worker
├── supabase/
│   ├── 001 … 007 *.sql     # Migrations
│   └── functions/send-reminders/
├── .github/workflows/      # GitHub Pages deployment
├── server.js               # Earlier standalone push server (not used by the current client)
├── 00_File_Merger_Tool/    # Code file merger utility
├── 000_Docs/               # Requirements specification
├── 00_UT/                  # Screenshots used in this README
└── PUSH_SETUP.md
```

## Configuration

Copy `.env.example` to `.env`.

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Anon or publishable key |
| `VITE_VAPID_PUBLIC_KEY` | For server push | Web Push public key |

Server push also uses these Supabase function secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` and `CRON_SECRET`. The other entries in `.env.example` are not read by the web client.

## Setting up a new Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor run `001_schema.sql`, `002_phase2.sql`, `003_trash.sql`, `006_progress.sql` and `007_progress_percent.sql` in that order.
3. Add your site's address to the redirect URLs, as in [Quick start](#quick-start).
4. Put the URL and anon key in `.env`.
5. Optional: follow [PUSH_SETUP.md](PUSH_SETUP.md), which covers `004_push.sql`, the function and `005_cron.sql`.

## Commands

| Command | Description |
|---|---|
| `npm i` | Install dependencies |
| `npm run dev` | Development server (port 5173 by default) |
| `npm run typecheck` | Type-check |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build locally |

## Deployment

A push to `main` runs [`deploy.yml`](.github/workflows/deploy.yml), which builds with Node.js 22 and publishes `dist/` to GitHub Pages.

1. In the repository, set **Settings > Pages > Source** to **GitHub Actions**.
2. Add the secrets `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and, for push, `VITE_VAPID_PUBLIC_KEY`.
3. Push to `main`, or run the workflow manually.

**Install as an app:** open the live app in Chrome or Edge and choose **Install app**. On iPhone, use **Add to Home Screen**.

## Error handling and validation

| Situation | Handling |
|---|---|
| Missing configuration | Message asking to set `.env` |
| Invalid email or short password | Browser form validation |
| Expired email link | Message with a prompt to request a new one |
| Offline or server error while saving | Kept in the outbox and retried |
| Rejected save | Alert with the reason |
| Tasks cannot load | Error message mentioning the schema |
| Invalid or foreign backup | Import fails with a message |
| Destructive actions | Confirmation dialog |

## Performance

- Screen updates happen before the network request finishes
- Cached data and the service worker allow opening offline
- Database indexes cover the main lookups
- The service worker uses network first, so new deployments are picked up
- The main JavaScript bundle is about 500 kB (148 kB gzipped)

## Testing and code quality

`npm run typecheck` runs TypeScript in strict mode. There is no automated test suite or lint configuration. The images in [`00_UT/`](00_UT) are captures from manual testing.

## Related Applications

Personal Task Manager is available on three platforms. All three use the same Supabase account and data.

| Platform | Get the app | Source code |
|---|---|---|
| **Web** (this project) | [Open live app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS) |
| **Windows** | [Download](https://github.com/786riyaz/Electron___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) | [Repository](https://github.com/786riyaz/Electron___Projects/tree/main/04_Personal_Task_Manager-Supabase-Firebase) |
| **Android** | [Download APK](https://github.com/786riyaz/React_Native___Projects/releases/tag/Personal_Task_Manager_4_Supabase_FireBase) | [Repository](https://github.com/786riyaz/React_Native___Projects/tree/main/04_Personal_Task_Manager-Supabase-Firebase) |

```mermaid
flowchart LR
  W[Web] <--> S[(Supabase)]
  D[Windows] <--> S
  M[Android] <--> S
```

## Developer

**Riyaz Pathan** · [github.com/786riyaz](https://github.com/786riyaz)

## Desktop app features
This version has the same features as the Electron app and uses the same database. Run the desktop app's SQL files
(005 to 007) if you have not, then `supabase/008_push_snooze.sql`, and redeploy the `send-reminders` function.

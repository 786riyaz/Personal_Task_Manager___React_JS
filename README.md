<div align="center">

<img src="public/icon-192.png" alt="Personal Task Manager icon" width="96">

# Personal Task Manager

### Web application

**Plan your day, build habits and get reminded, on any screen.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?logo=pwa&logoColor=white)

### [Open the live app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) · [Windows installer](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/latest) · [Android APK](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/latest)
</div>

---

## Table of contents

- [Project introduction](#project-introduction)
- [Project overview](#project-overview)
- [Screenshots](#screenshots)
- [Key features](#key-features)
- [Quick-add syntax](#quick-add-syntax)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Architectural decisions](#architectural-decisions)
- [Frontend architecture](#frontend-architecture)
- [Backend architecture](#backend-architecture)
- [Database architecture](#database-architecture)
- [Database schema](#database-schema)
- [API documentation](#api-documentation)
- [Authentication and authorization](#authentication-and-authorization)
- [Security implementation](#security-implementation)
- [Third-party integrations](#third-party-integrations)
- [Project directory structure](#project-directory-structure)
- [Environment variables](#environment-variables)
- [Installation and setup](#installation-and-setup)
- [Local development](#local-development)
- [Error handling and validation](#error-handling-and-validation)
- [Performance considerations](#performance-considerations)
- [Deployment architecture](#deployment-architecture)
- [Testing and code quality](#testing-and-code-quality)
- [Important technical implementations](#important-technical-implementations)
- [Related applications](#related-applications)
- [Developer information](#developer-information)

## Project introduction

Personal Task Manager is a task and habit planner that keeps one account in step across the web, Windows and Android. This repository contains the web application.

## Project overview

The web app is a React single-page application backed by Supabase. It adapts from a phone layout with bottom tabs to a desktop layout with a sidebar, installs as a Progressive Web App, works offline and delivers push notifications when closed. There is no custom application server: the browser talks to Supabase, and one Edge Function sends reminders.

## Screenshots

### Planning your day

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/01-my-day.png" alt="My Day" width="100%"><br><sub>My Day</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/02-regular-tasks.png" alt="Regular tasks" width="100%"><br><sub>Regular tasks</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/03-important.png" alt="Important, with a reminder" width="100%"><br><sub>Important, with a reminder</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/04-planned.png" alt="Planned" width="100%"><br><sub>Planned</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/05-all-tasks.png" alt="All tasks" width="100%"><br><sub>All tasks</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/06-search.png" alt="Search" width="100%"><br><sub>Search</sub></td>
</tr>
</table>

### Calendar and insights

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/07-calendar-month.png" alt="Calendar: month" width="100%"><br><sub>Calendar: month</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/08-calendar-week.png" alt="Calendar: week" width="100%"><br><sub>Calendar: week</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/09-weekly-report.png" alt="Weekly report" width="100%"><br><sub>Weekly report</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/10-streaks-and-history.png" alt="Streaks and history" width="100%"><br><sub>Streaks and history</sub></td>
</tr>
</table>

### Lists, groups and subtasks

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/11-list-groups-two-columns.png" alt="Groups in two columns" width="100%"><br><sub>Groups in two columns</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/12-list-groups-single-column.png" alt="Groups in one column" width="100%"><br><sub>Groups in one column</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/13-list-learning-groups.png" alt="Group progress" width="100%"><br><sub>Group progress</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/14-subtasks.png" alt="Subtasks" width="100%"><br><sub>Subtasks</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/15-priority-filter.png" alt="Priority filter (light theme)" width="100%"><br><sub>Priority filter (light theme)</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/16-trash.png" alt="Trash" width="100%"><br><sub>Trash</sub></td>
</tr>
</table>

### Notifications and settings

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/17-notification-due-time.png" alt="Due-time notification with actions" width="100%"><br><sub>Due-time notification with actions</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/18-notification-enabled.png" alt="Notifications enabled (light theme)" width="100%"><br><sub>Notifications enabled (light theme)</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/19-settings.png" alt="Settings" width="100%"><br><sub>Settings</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/20-get-app-menu.png" alt="Get App menu" width="100%"><br><sub>Get App menu</sub></td>
</tr>
</table>

### Phone layout

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/21-phone-my-day.png" alt="My Day" width="100%"><br><sub>My Day</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/22-phone-regular-tasks.png" alt="Regular tasks" width="100%"><br><sub>Regular tasks</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/23-phone-planned.png" alt="Planned" width="100%"><br><sub>Planned</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/24-phone-menu.png" alt="Menu" width="100%"><br><sub>Menu</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/25-phone-calendar-month.png" alt="Month" width="100%"><br><sub>Month</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/26-phone-calendar-week.png" alt="Week" width="100%"><br><sub>Week</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/27-phone-new-task-schedule.png" alt="New task: schedule" width="100%"><br><sub>New task: schedule</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/28-phone-new-task-details.png" alt="New task: details" width="100%"><br><sub>New task: details</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/29-phone-subtasks.png" alt="Subtasks" width="100%"><br><sub>Subtasks</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/30-phone-list-groups.png" alt="Groups" width="100%"><br><sub>Groups</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/31-phone-weekly-report.png" alt="Weekly report" width="100%"><br><sub>Weekly report</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/32-phone-trash.png" alt="Trash" width="100%"><br><sub>Trash</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="25%"><img src="00_UT/33-phone-settings-dark.png" alt="Settings (dark)" width="100%"><br><sub>Settings (dark)</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/34-phone-settings-light.png" alt="Settings (light)" width="100%"><br><sub>Settings (light)</sub></td>
<td align="center" valign="top" width="25%"><img src="00_UT/35-phone-get-app.png" alt="Get App" width="100%"><br><sub>Get App</sub></td>
</tr>
</table>

### Sign-in and installation

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/36-sign-in.png" alt="Sign in" width="100%"><br><sub>Sign in</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/37-pwa-install-prompt.png" alt="Install prompt" width="100%"><br><sub>Install prompt</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/38-pwa-install-confirm.png" alt="Confirm installation" width="100%"><br><sub>Confirm installation</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/39-pwa-installing.png" alt="Installing" width="100%"><br><sub>Installing</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/40-pwa-installed.png" alt="Installed" width="100%"><br><sub>Installed</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/41-pwa-uninstall.png" alt="Uninstall" width="100%"><br><sub>Uninstall</sub></td>
</tr>
</table>


## Key features

### Tasks and organisation

| Feature | What it does |
|---|---|
| Lists and groups | Tasks live in lists; a list can be divided into groups, each with its own progress bar |
| Multiline tasks | A task title can span several lines |
| Subtasks | Checklist inside a task, reorderable; also drives the task's progress |
| Progress | 0 to 100 percent in steps of 10; 100 completes the task |
| Priority, tags, notes | High, medium or low priority, free tags, and notes with clickable links |
| Important and My Day | Star a task, or plan it for today |
| Work on this now | Marks one task as current and attaches the focus timer |
| Filters and search | Filter by priority or tag; search titles, notes and tags |

### Scheduling

| Feature | What it does |
|---|---|
| Due date, time and reminder | Dates are shown as DD-MMM-YYYY and times in 12-hour AM/PM |
| Regular tasks | Daily, weekly (chosen weekdays) or monthly (chosen dates), with separate reminder days and time |
| Skip today | Skips one occurrence without breaking the history |
| Streaks and history | Current and best streak with a day-by-day grid for every regular task |
| Calendar | Week view (one day under another) and month view; add a task on any day |
| Weekly report | Tasks completed in the last seven days, by day and by list |
| Quiet hours and daily summary | Hold alerts overnight and receive one morning overview |

### Safety and data

| Feature | What it does |
|---|---|
| Undo | Eight seconds to undo a deletion |
| Trash | Restore for seven days, delete permanently or empty |
| Backup | JSON export and import; import never overwrites live items |
| Automatic backup | One dated file per day in a folder you choose |
| Cleanup | Delete completed tasks, all tasks or all data, with confirmation |

### Web experience

- One **New task** and **Edit task** window with every setting: full screen on phones, two columns on larger screens
- **New task** button beside the page title on desktop and a floating button on phones
- Right-click menu on computers and a **⋮** button on touch devices
- Drag and drop for tasks, groups, lists and subtasks; one or two columns on wide screens
- Dark and light themes
- **Get App** menu linking to the Windows and Android apps

## Quick-add syntax

Words at the **end of the first line** are read as settings:

| Typed | Result |
|---|---|
| `today`, `tomorrow`, `next week` | Due date |
| `5pm`, `at 9:30am`, `17:00` | Due time |
| `!high`, `!medium`, `!low` | Priority |
| `#home` | Tag |

`Pay electricity bill tomorrow 5pm #home !high`

### Keyboard shortcuts

| Key | Action |
|---|---|
| `1` `2` `3` | My Day, Important, Planned |
| `R` | Weekly report |
| `N` | New task |
| `/` | Search |
| `T` | Change theme |
| `Ctrl` + `Enter` | Save or close a task window |
| `Esc` | Close a window |

## Technology stack

| Area | Technology |
|---|---|
| UI | React 18, TypeScript 5 (strict) |
| Build | Vite 6 |
| Styling | Tailwind CSS 4, Plus Jakarta Sans |
| Server state | TanStack Query 5 |
| Drag and drop | dnd-kit |
| Backend | Supabase Auth, PostgreSQL, Edge Functions, `pg_cron`, `pg_net` |
| Notifications | Web Push (VAPID), Expo Push |
| Offline and install | Service worker, web app manifest |
| Hosting | GitHub Pages through GitHub Actions |

## System architecture

```mermaid
flowchart LR
    subgraph Browser
      UI[React UI] --> Store[Data store]
      Store <--> Local[(localStorage)]
      SW[Service worker]
    end
    Store <--> DB[(PostgreSQL + RLS)]
    UI --> Auth[Supabase Auth]
    Auth --> Mail[Brevo SMTP]
    Cron[pg_cron] --> Fn[send-reminders] --> DB
    Fn --> Push[Web Push / Expo] --> SW
```

## Architectural decisions

| Decision | Reason |
|---|---|
| No custom API server | Static hosting, with access rules enforced by the database |
| Optimistic updates with an outbox | Instant response and offline editing |
| Client-generated UUIDs | Items can be created and linked offline |
| Soft delete | Recovery from Trash |
| Relative Vite base path | Works under a GitHub Pages sub-path |

## Frontend architecture

| Module | Responsibility |
|---|---|
| `main.tsx` | Session, password recovery, service worker registration |
| `App.tsx` | Sign-in, navigation, views and filters |
| `data.ts` | Queries, outbox, mutations, recurrence |
| `newtask.tsx`, `detail.tsx` | Create and edit windows |
| `ui.tsx` | Task row |
| `regular.tsx`, `streaks.tsx`, `history.ts` | Schedules and streaks |
| `features.tsx` | Calendar, Trash, backup |
| `extras.tsx` | In-app reminders, report, dialogs, list items |
| `push.ts`, `actions.ts` | Push registration and notification actions |

## Backend architecture

The backend is Supabase: Auth, PostgreSQL with Row Level Security, and the `send-reminders` Deno Edge Function (`index.ts` for delivery, `due.ts` for schedule calculations).

## Database architecture

Data is stored in Supabase PostgreSQL. All three applications use the same project and tables.

```mermaid
erDiagram
    lists ||--o{ task_groups : contains
    lists ||--o{ tasks : contains
    task_groups |o--o{ tasks : groups
    tasks ||--o{ subtasks : has
    tasks ||--o| snoozes : snoozed
    lists {
        uuid id PK
        uuid user_id
        text name
        float position
        bool is_my_day
        timestamptz deleted_at
    }
    task_groups {
        uuid id PK
        uuid list_id FK
        text name
        float position
        timestamptz deleted_at
    }
    tasks {
        uuid id PK
        uuid list_id FK
        uuid group_id FK
        text title
        bool is_completed
        date due_date
        time due_time
        timestamptz reminder_at
        text repeat_rule
    }
    subtasks {
        uuid id PK
        uuid task_id FK
        text title
        bool is_completed
        float position
    }
```

## Database schema

<details>
<summary><b>All columns</b></summary>

| Table | Columns |
|---|---|
| `lists` | `id`, `user_id`, `name`, `position`, `is_my_day`, `created_at`, `deleted_at` |
| `task_groups` | `id`, `user_id`, `list_id`, `name`, `position`, `created_at`, `deleted_at` |
| `tasks` | `id`, `user_id`, `list_id`, `group_id`, `title`, `is_important`, `is_completed`, `completed_at`, `is_current`, `due_date`, `due_time`, `my_day_date`, `reminder_at`, `repeat_rule`, `repeat_days`, `remind_days`, `remind_time`, `skip_dates`, `done_dates`, `progress_done`, `progress_total`, `notes`, `priority`, `tags`, `position`, `created_at`, `updated_at`, `deleted_at` |
| `subtasks` | `id`, `user_id`, `task_id`, `title`, `is_completed`, `position` |
| `push_devices` | `token`, `user_id`, `kind` (`web` or `expo`), `data`, `timezone`, `prefs`, `updated_at` |
| `push_sent` | `user_id`, `key`, `sent_at` |
| `push_status` | `id`, `last_run` |
| `snoozes` | `task_id`, `user_id`, `until` |

</details>

| Rule | Implementation |
|---|---|
| Ownership | Composite foreign keys keep lists, groups, tasks and subtasks under one user |
| Valid values | Check constraints on `repeat_rule`, `priority` and progress |
| One My Day list | Partial unique index on `lists` |
| Timestamps | A trigger maintains `tasks.updated_at` |
| Trash retention | A `pg_cron` job removes items deleted more than seven days ago |

## API documentation

The applications talk directly to Supabase through `@supabase/supabase-js`; Row Level Security enforces access.

| Operation | Call |
|---|---|
| Read | `select('*').order('position')` on `lists`, `task_groups`, `tasks`, `subtasks` |
| Create | `upsert(row)` with a client-generated UUID |
| Update | `update(row).eq('id', id)`; bulk changes use `.in('id', ids)` in batches of 100 |
| Move to Trash | `update({ deleted_at })` |
| Delete permanently | `delete()` for subtasks and Trash items |
| Sign up and sign in | `auth.signUp`, `auth.signInWithPassword` |
| Password recovery | `auth.resetPasswordForEmail`, `auth.updateUser` |
| Sign out | `auth.signOut` |
| Register a device | `rpc('register_device', { p_token, p_kind, p_data, p_timezone })` |
| Snooze | `from('snoozes').upsert({ task_id, until })` |

| Edge Function | `send-reminders` |
|---|---|
| Method | `POST` |
| Authorisation | `x-cron-secret` header |
| Success | `{ "sent": 0 }` |
| Errors | `403` wrong secret, `500` database error |

## Authentication and authorization

Supabase Auth provides email and password accounts with persisted, automatically refreshed sessions. Passwords need at least six characters and can be shown or hidden while typing. Confirmation and password-reset emails are delivered through Brevo, configured as the SMTP provider in Supabase.

## Security implementation

| Area | Measure |
|---|---|
| Data access | Row Level Security on every table limits each user to their own rows |
| Keys | Only the public anon key ships in the applications; it grants nothing without a signed-in session |
| Backups | A backup belonging to another account is rejected on import |
| Reminder function | Protected by a shared secret; the service role key stays in Supabase |
| Device registration | A `security definer` function available only to signed-in users |
| Secrets | VAPID private key and cron secret are stored as function secrets, never in `VITE_` variables |

## Third-party integrations

| Service | Use |
|---|---|
| Supabase | Authentication, database, functions, scheduling |
| Brevo | SMTP delivery of authentication emails |
| Browser push services | Web notifications |
| Expo Push and Firebase Cloud Messaging | Android notifications |
| GitHub Pages and Actions | Hosting and deployment |

## Project directory structure

```text
├── .github/workflows/deploy.yml
├── public/                  # icons, manifest, sw.js
├── src/                     # application source
├── supabase/
│   ├── functions/send-reminders/
│   └── *.sql
├── 000_Docs/                # requirements specification
├── 00_UT/                   # screenshots
└── PUSH_SETUP.md
```

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env`, GitHub secret | Project URL |
| `VITE_SUPABASE_ANON_KEY` | `.env`, GitHub secret | Anon or publishable key |
| `VITE_VAPID_PUBLIC_KEY` | `.env`, GitHub secret | Web Push public key |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET` | Supabase function secrets | Server push |

## Installation and setup

Requirements: Node.js 22 and a Supabase project.

```bash
git clone https://github.com/786riyaz/Personal_Task_Manager___React_JS.git
cd Personal_Task_Manager___React_JS
cp .env.example .env    # set the two Supabase values
npm install
npm run dev
```

Add `http://localhost:5173/**` and your production address to **Supabase > Authentication > URL Configuration > Redirect URLs**.

### Database setup

In the Supabase SQL Editor, run these files in order.

| Step | Files | Source |
|---|---|---|
| Core schema | `001_schema.sql` to `007_skip_today.sql` | [`supabase/` in the Windows repository](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/tree/main/supabase) |
| Server push | `004_push.sql`, `008_push_snooze.sql` | [`supabase/` in the web repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS/tree/main/supabase) |
| Schedule | `005_cron.sql`, after the function is deployed | Web repository |

### Server push

```bash
npx web-push generate-vapid-keys
npx supabase secrets set --project-ref <ref> VAPID_PUBLIC_KEY=<key> VAPID_PRIVATE_KEY=<key> VAPID_SUBJECT=mailto:<email> CRON_SECRET=<secret>
npx supabase functions deploy send-reminders --project-ref <ref> --use-api
```

Then run `005_cron.sql` with your project reference and secret, without committing those values. Details are in [PUSH_SETUP.md](PUSH_SETUP.md).

## Local development

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run typecheck` | Type check |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build on port 4173 |

## Error handling and validation

| Situation | Handling |
|---|---|
| Missing configuration | Setup message |
| Invalid email or short password | Form validation |
| Expired email link | Message with a prompt to request a new one |
| Save while offline | Queued and retried |
| Rejected save | Alert with the reason |
| Destructive actions | Confirmation, or typing `DELETE` |

## Performance considerations

- Screen updates happen before the network request completes
- The service worker caches the app shell with a network-first strategy
- Database indexes cover list, My Day, due date and subtask lookups
- Bulk changes are sent in batches

## Deployment architecture

A push to `main` runs the workflow, which builds with Node.js 22 and publishes `dist/` to GitHub Pages. In the repository set **Settings > Pages > Source** to **GitHub Actions** and add the three `VITE_` secrets.

**Install as an app:** choose **Install app** in Chrome or Edge, or **Add to Home Screen** on iPhone.

## Testing and code quality

TypeScript runs in strict mode (`npm run typecheck`). The images in `00_UT/` come from user testing.

## Important technical implementations

### Offline changes

```mermaid
flowchart LR
    A[User action] --> B[Update screen]
    B --> C[Queue change locally]
    C --> D{Online?}
    D -- Yes --> E[Send in order]
    D -- No --> F[Keep and retry every 15 s]
    E --> G[(Supabase)]
```

Data is refreshed every 30 seconds. A network or server error keeps a change in the queue; a rejected change is reported and dropped. The last loaded data is used when the server cannot be reached.

### Repeating tasks

A repeating task is a single row. When it is ticked it shows as done for that day and records the date in `done_dates`. After the day passes, the app saves a completed copy as history, moves the task to its next scheduled day and resets subtasks and progress. The copy's ID is derived from the task ID and date, so several devices doing this at once produce one record.

### Notifications

```mermaid
sequenceDiagram
    participant Cron as pg_cron (every minute)
    participant Fn as send-reminders
    participant DB as PostgreSQL
    participant Push as Web Push / Expo Push
    participant Device
    Cron->>Fn: POST with x-cron-secret
    Fn->>DB: devices, open tasks, snoozes
    Fn->>Fn: work out due alerts per time zone
    Fn->>DB: claim alert in push_sent
    Fn->>Push: send
    Push->>Device: notification
    Fn->>DB: update push_status
```

The function covers one-time and repeating tasks, skipped days, snoozes, quiet hours and the daily summary. Each alert is claimed per device before sending, which prevents duplicates; a failed send is released and retried. An app relies on the server only while `push_status` shows a run within the last five minutes, and otherwise raises its own reminders.

Browser notifications offer **Mark complete** and **Snooze 10 min**. Clicking a notification opens a card with **Close**, **Mark complete**, **Snooze 10 min** and **Snooze 1 hour**.

## Related applications

Every app has a **Get App** menu that links to the others. All of them use the same account and data.

| Platform | Get it | Source |
|---|---|---|
| Web | [Open the app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS) |
| Windows | [Download latest installer](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/latest) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS) |
| Android | [Download latest APK](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/latest) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_Native) |

## Developer information

**Riyaz Pathan** · [github.com/786riyaz](https://github.com/786riyaz)

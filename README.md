<div align="center">

# Tasks

**A personal task manager with grouped lists, a daily planner, a calendar, offline support and recoverable deletes.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Auth-3FCF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

</div>

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Architectural Decisions](#architectural-decisions)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Database](#database)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [Security](#security)
- [Third-Party Integrations](#third-party-integrations)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Error Handling and Validation](#error-handling-and-validation)
- [Performance](#performance)
- [Deployment](#deployment)
- [Testing and Code Quality](#testing-and-code-quality)
- [Technical Implementations](#technical-implementations)

## Overview

Tasks is a web application for managing personal and office work, inspired by Microsoft To Do. It adds **groups inside a list** and **multi-line tasks**, and works on desktop and mobile browsers. Each user signs in and sees only their own data.

```
List → Group (optional) → Task → Subtask (optional)
```

The full requirements are in the [Software Requirements Specification](000_Documents/SRS%20Task%20Manager%20Application.md).

## Key Features

### Organisation

| Feature | Description |
| --- | --- |
| Lists | Create, rename, reorder and delete lists. A default set (Work, Personal, Grocery, Learning, Entertainment) can be added in one click. |
| Groups | Sections within a list, with collapse, progress bar and done count. |
| Tasks | Multi-line text, important flag, due date and time, repeat rule, subtasks. |
| Drag and drop | Reorder tasks and lists; move tasks between groups and lists. |
| Search | Case-insensitive search across task text. |

### Daily planning

| Feature | Description |
| --- | --- |
| My Day | Today's tasks from every list, with a daily progress bar. |
| Working on now | Highlights one task at the top of My Day. |
| Suggestions | Offers yesterday's My Day tasks and tasks due today. |
| Quick date chips | Today, Tomorrow and Sunday when adding a task. |
| Important and Planned | Views of starred tasks and of dated tasks. |
| Calendar | Week and month views of dated tasks. |
| Recurring tasks | Daily, weekly or monthly. |
| Reminders | Browser notification at a chosen date and time while the app is open. |
| Weekly report | Tasks completed in the last 7 days, by day and by list. |

### Data safety and access

| Feature | Description |
| --- | --- |
| Password reset | Emailed recovery link. |
| Undo | Restores a deleted task for 8 seconds after deletion. |
| Trash | Deleted tasks, lists and groups can be restored for 7 days. |
| Backup | Export to JSON and import into the same account. |
| Offline use | Changes are queued and sent when the connection returns. |
| Installable | Can be installed as a Progressive Web App. |
| Themes | Dark (default) and light. |

### Keyboard shortcuts

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| `n` | New task | `1` | My Day |
| `/` | Search | `2` | Important |
| `r` | Weekly report | `3` | Planned |
| `t` | Switch theme | `Esc` | Close task details |
| `Ctrl/⌘ + Enter` | Save task | `Enter` | New line in a task |

## Technology Stack

| Layer | Technology |
| --- | --- |
| UI | React 18, TypeScript 5 |
| Build | Vite 6 |
| Styling | Tailwind CSS 4, CSS custom properties |
| Drag and drop | dnd-kit |
| Server state | TanStack Query 5 |
| Backend | Supabase (PostgreSQL, Auth, REST API) |
| Scheduled jobs | pg_cron |
| Email | Brevo SMTP through Supabase Auth |
| Offline | Service worker, Web App Manifest, localStorage |

## System Architecture

The application is a single-page client that talks directly to Supabase. There is no custom application server; access rules are enforced in the database.

```mermaid
flowchart LR
  U[User] --> A[React SPA]
  A <--> C[(localStorage<br/>cache and outbox)]
  A --> SW[Service worker]
  A -->|HTTPS| AUTH[Supabase Auth]
  A -->|HTTPS| REST[Supabase REST API]
  REST --> DB[(PostgreSQL with RLS)]
  AUTH -->|SMTP| B[Brevo]
  B --> M[User inbox]
  CRON[pg_cron] -->|daily purge| DB
```

### Write path

```mermaid
sequenceDiagram
  participant UI
  participant Store as useData
  participant Box as Outbox
  participant DB as Supabase
  UI->>Store: add / edit / remove
  Store->>UI: update cache immediately
  Store->>Box: queue operation
  Store->>DB: send in order
  alt offline or server error (5xx)
    Box-->>Box: keep and retry
  else sent or rejected
    Box-->>Box: discard
    Store->>DB: refetch
  end
```

## Architectural Decisions

| Decision | Reason |
| --- | --- |
| React with Vite | The app sits behind a login and does not need server rendering or SEO. |
| Supabase without a custom server | Provides database, authentication and API, with Row Level Security for isolation. |
| Optimistic updates with an outbox | The interface responds instantly and keeps working offline. |
| Soft delete using `deleted_at` | Restoring is a single update and related rows stay intact. |
| Fractional ordering | Moving an item usually changes only that item's `position`. |
| Client-generated UUIDs | Records can be created offline and referenced immediately. |

## Frontend Architecture

| Module | Responsibility |
| --- | --- |
| `main.tsx` | Session handling, password recovery screen, service worker registration |
| `App.tsx` | Login, views, navigation, drag and drop, shortcuts |
| `data.ts` | `useData` hook: queries, optimistic updates, outbox, soft delete |
| `ui.tsx` | Task composer, task row, detail panel, drop zones |
| `extras.tsx` | List items, reminders, weekly report, dialogs |
| `features.tsx` | Date chips, calendar, Trash, backup |
| `lib.ts` | Supabase client, types, date utilities |

View selection is held in React state. Server data lives in one TanStack Query entry per user. `useData` returns `data` (live records) for normal views and `all` (including trashed records) for the Trash view.

## Backend Architecture

| Service | Use |
| --- | --- |
| Supabase Auth | Sign-up, sign-in, sessions, password recovery |
| Supabase REST API | Reads and writes on the four tables |
| PostgreSQL | Storage, constraints, triggers, Row Level Security |
| pg_cron | Job `purge-trash`, daily at 03:00 (database time, UTC by default) |

## Database

```mermaid
erDiagram
  AUTH_USERS ||--o{ lists : owns
  lists ||--o{ task_groups : contains
  lists ||--o{ tasks : contains
  task_groups |o--o{ tasks : groups
  tasks ||--o{ subtasks : has
```

<details>
<summary><b>Table definitions</b></summary>

**lists**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Primary key |
| `user_id` | uuid | Owner, defaults to `auth.uid()` |
| `name` | text | Required |
| `position` | double precision | Sort order |
| `is_my_day` | boolean | One built-in My Day list per user |
| `created_at` | timestamptz | |
| `deleted_at` | timestamptz | Set when in Trash |

**task_groups**

| Column | Type | Notes |
| --- | --- | --- |
| `id`, `user_id` | uuid | Key and owner |
| `list_id` | uuid | Parent list, cascade on delete |
| `name` | text | Required |
| `position` | double precision | Sort order |
| `created_at`, `deleted_at` | timestamptz | |

**tasks**

| Column | Type | Notes |
| --- | --- | --- |
| `id`, `user_id` | uuid | Key and owner |
| `list_id` | uuid | Parent list, cascade on delete |
| `group_id` | uuid | Optional; set to null if the group is purged |
| `title` | text | Multi-line task text |
| `is_important`, `is_completed`, `is_current` | boolean | Task flags |
| `completed_at` | timestamptz | Completion time |
| `due_date`, `due_time` | date, time | Schedule |
| `reminder_at` | timestamptz | Notification time |
| `my_day_date` | date | Day the task was added to My Day |
| `repeat_rule` | text | `daily`, `weekly` or `monthly` |
| `position` | double precision | Sort order |
| `created_at`, `updated_at`, `deleted_at` | timestamptz | `updated_at` is maintained by trigger |

**subtasks**

| Column | Type | Notes |
| --- | --- | --- |
| `id`, `user_id` | uuid | Key and owner |
| `task_id` | uuid | Parent task, cascade on delete |
| `title` | text | Required |
| `is_completed` | boolean | |
| `position` | double precision | Sort order |

</details>

Composite foreign keys that include `user_id` prevent a record from referencing another user's parent. A group must also belong to the same list as its task.

## API Reference

All calls are made with `@supabase/supabase-js`.

### Data (`/rest/v1`)

Resources: `lists`, `task_groups`, `tasks`, `subtasks`.

| Operation | HTTP | Client call |
| --- | --- | --- |
| Load | `GET` | `select('*').order('position')` |
| Create My Day list | `POST` | `insert()` |
| Create or re-create | `POST` | `upsert()` |
| Update or move to Trash | `PATCH` | `update().eq('id', …)` |
| Bulk move to Trash | `PATCH` | `update().in('id', …)`, 100 per request |
| Delete a subtask | `DELETE` | `delete().eq('id', …)` |

### Authentication (`/auth/v1`)

| Client call | Purpose |
| --- | --- |
| `signUp` | Register |
| `signInWithPassword` | Log in |
| `resetPasswordForEmail` | Send recovery link |
| `updateUser` | Set a new password |
| `getSession`, `onAuthStateChange` | Track the session |
| `signOut` | Log out |

## Authentication

Users register and log in with email and password (minimum 6 characters in the app).

```mermaid
sequenceDiagram
  participant User
  participant App
  participant Auth as Supabase Auth
  participant Mail as Brevo
  User->>App: Forgot password?
  App->>Auth: resetPasswordForEmail
  Auth->>Mail: recovery email
  Mail->>User: reset link
  User->>App: open link
  App->>App: show "Set a new password"
  App->>Auth: updateUser
```

An expired or invalid link shows an error on the login screen with instructions to request a new one.

## Security

- **Row Level Security** on all four tables limits each authenticated user to rows where `user_id = auth.uid()`.
- **Ownership constraints** in the foreign keys stop cross-user references.
- **Public client key:** only the Supabase anon or publishable key is used in the browser. SMTP credentials are stored in Supabase, not in the app.
- **Transport:** Supabase services are accessed over HTTPS.
- **Local data:** a cache and pending changes are kept in the browser's localStorage, so use a trusted device.
- **Backups:** exported files are unencrypted JSON.

## Third-Party Integrations

| Service | Purpose | Configured in |
| --- | --- | --- |
| Supabase | Database, authentication, API | `.env` |
| Brevo | Authentication emails | Supabase SMTP settings |
| Google Fonts | Bricolage Grotesque and Figtree | `index.html` |

## Project Structure

```
task-manager/
├── 000_Documents/          Requirements specification
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── App.tsx
│   ├── data.ts
│   ├── extras.tsx
│   ├── features.tsx
│   ├── index.css
│   ├── lib.ts
│   ├── main.tsx
│   └── ui.tsx
├── supabase/
│   ├── schema.sql
│   ├── 002_phase2.sql
│   └── 003_trash.sql
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18, 20 or 22+ and npm
- A Supabase project

### 1. Install

```bash
npm i
```

### 2. Set up the database

Run these in the Supabase SQL Editor, in order:

1. `supabase/schema.sql`
2. `supabase/002_phase2.sql`
3. `supabase/003_trash.sql` (requires the `pg_cron` extension)

### 3. Configure the environment

Copy `.env.example` to `.env`:

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Anon or publishable key |

### 4. Configure authentication

- Under **Authentication → URL Configuration**, add the app's address to the redirect URLs (for development, `http://localhost:5173`).
- Under **Authentication → Emails → SMTP Settings**, enable custom SMTP:

| Setting | Value |
| --- | --- |
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | SMTP login from Brevo |
| Password | Brevo SMTP key |
| Sender | A verified Brevo sender |

SMTP keys can expire; renew the key in Brevo and update Supabase before it does.

### 5. Run

| Command | Action |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check and production build |
| `npm start` | Build and preview the production app |

## Error Handling and Validation

| Situation | Behaviour |
| --- | --- |
| Invalid login or sign-up | Supabase message shown on the form |
| Data cannot load | Cached data is used when offline; otherwise an error is shown |
| Save fails while offline or with a server error | Kept in the outbox and retried |
| Save is rejected | Alert shown and data reloaded from the server |
| Empty task or name | Not saved |
| Destructive bulk actions | Confirmation required; some require typing `DELETE` |
| Invalid backup or another account's backup | Import refused with a message |
| Missing configuration | Setup instruction shown |

## Performance

- Optimistic updates make changes visible without waiting for the network.
- The four tables are loaded in parallel.
- Indexes cover list, owner, due date, My Day date and subtask lookups.
- Bulk changes are sent in batches of 100.
- Live records are derived from the query cache with memoisation.

## Deployment

`npm run build` produces static files in `dist/`, which any static host can serve over HTTPS. Set both environment variables at build time and add the production address to Supabase's redirect URLs. HTTPS (or localhost) is required for installation, offline use and the service worker.

## Testing and Code Quality

- TypeScript strict mode, checked by `npm run build`.
- Verification is manual, against the acceptance criteria in the SRS.

## Technical Implementations

**My Day.** A built-in list is created automatically. The view combines its tasks with any task whose `my_day_date` is today, so borrowed tasks drop off the next day while remaining in their own lists.

**Recurring tasks.** Completing a repeating task creates the next one with a new due date and unchecked copies of its subtasks. Monthly repeats are limited to the last day of shorter months.

**Ordering.** A dropped task receives the midpoint of its neighbours' positions.

**Trash.** Deleting sets `deleted_at`. A trashed list hides its contents, which return when it is restored. Tasks of a trashed group appear ungrouped until the group is restored. Items older than 7 days are purged daily.

**Offline.** `useData` stores the last data set and an ordered outbox per user, and flushes on reconnect and every 15 seconds. The service worker uses the network first and falls back to cached files.

**Reminders.** The open app checks every 20 seconds and records each delivered reminder to avoid repeats.

**Backup.** Import adds missing records and restores trashed ones without overwriting live records.

# SRS: Task Manager Application
Software Requirements Specification · Version 1.1 (Draft) · 23 December 2026
## 1. Introduction
### 1.1 Purpose
This document defines the requirements for the Task Manager application. Development and testing will follow it.
### 1.2 Scope
A web application similar to Microsoft To Do, where users manage tasks in lists. Data is stored in Supabase. It differs from Microsoft To Do in two main ways:
- Tasks can be organised into **groups** within a single list.
- A task can be written over **multiple lines**.
### 1.3 Definitions
| Term | Meaning |
| --- | --- |
| List | A category of tasks, such as Work or Grocery |
| Group | An optional section of related tasks within a list |
| Task | A piece of work, written in one or more lines |
| Subtask | A smaller step within a task (checklist) |
| My Day | A view of today’s current tasks, from any list |
| Planned | A view of tasks that have a due date |
| Overdue | The due date has passed and the task is not complete |
## 2. Overall Description
### 2.1 User
A person managing personal and office work. Each user logs in and sees only their own data.
### 2.2 Structure
`List → Group (optional) → Task → Subtask (optional)`
Example:
- **Work** (list)
- Development (group): add image logo, solve git conflict
- Communication (group): review mails, review Teams message
- Ungrouped task: sits directly in the list
Example default categories: Grocery, Learning, Entertainment, Work, Personal. Users can also create their own lists.
### 2.3 Platform
A web application for modern browsers that also works well on mobile screens.
## 3. Functional Requirements
Phase 1 is the first release. Phase 2 follows later.
### 3.1 Authentication
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-01 | Users can sign up, log in and log out (method to be decided) | 1 |
| FR-02 | Users can view and change only their own data | 1 |
### 3.2 Lists and Groups
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-03 | Create, rename and delete lists | 1 |
| FR-04 | Create, rename and delete groups within a list | 1 |
| FR-05 | Create a task without a group | 1 |
| FR-06 | Collapse or expand a group and show its progress (e.g. 1/2 done) | 1 |
### 3.3 Tasks
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-07 | Add, edit and delete tasks | 1 |
| FR-08 | Multiline tasks: Enter adds a new line, Ctrl + Enter submits | 1 |
| FR-09 | A Save button to submit on mobile | 1 |
| FR-10 | Mark a task complete or incomplete | 1 |
| FR-11 | Mark or unmark a task as important | 1 |
| FR-12 | Undo after deleting a task | 1 |
| FR-13 | Add, complete and delete subtasks | 1 |
| FR-14 | Recurring tasks: daily, weekly, monthly | 1 |
| FR-15 | Search tasks | 1 |
### 3.4 Drag and Drop
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-16 | Drag a task from one list to another | 1 |
| FR-17 | Drag a task between groups, or out of a group | 1 |
| FR-18 | Reorder tasks by dragging, and keep the order saved | 1 |
### 3.5 My Day
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-19 | Add or remove a task from any list in My Day | 1 |
| FR-20 | A task added to My Day also stays in its original list | 1 |
| FR-21 | Highlight the task currently being worked on at the top | 1 |
| FR-22 | My Day resets each new day, based on the user’s local date | 1 |
| FR-23 | Suggestions: add yesterday’s pending and today’s due tasks in one click | 1 |
### 3.6 Planned and Important
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-24 | Set, change and remove a task’s due date | 1 |
| FR-25 | The Planned view shows all tasks with a due date | 1 |
| FR-26 | Show incomplete tasks as due or overdue based on their date | 1 |
| FR-27 | The Important view shows all important tasks | 1 |
### 3.7 Appearance
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-28 | Dark mode is the default theme; users can switch to light mode | 1 |
### 3.8 Phase 2 Features
| ID | Requirement | Phase |
| --- | --- | --- |
| FR-29 | Reminders and notifications | 2 |
| FR-30 | PWA: install on phone and use offline | 2 |
| FR-31 | Keyboard shortcuts | 2 |
| FR-32 | Weekly report of completed tasks | 2 |
## 4. User Interface
The interface opens in dark mode by default.
- **Login screen:** sign up and log in.
- **Sidebar:** My Day, Important, Planned, the user’s lists and Search.
- **List screen:** ungrouped tasks at the top, groups below. Includes the add-task box and a completed tasks section.
- **My Day screen:** the highlighted current task, today’s tasks and suggestions. Each task shows its list name.
- **Task detail panel:** text, due date, repeat, important, My Day and subtasks.
## 5. Data Requirements
Data is stored in Supabase. The main information is:
| Entity | Data stored |
| --- | --- |
| List | Name, order, owner |
| Group | Name, order, parent list |
| Task | Text, list, group (optional), important, completed, due date, My Day date, repeat, order |
| Subtask | Text, completed, order, parent task |
## 6. Non-Functional Requirements
- **Security:** Supabase Row Level Security keeps each user’s data separate, and all traffic uses HTTPS.
- **Performance:** the UI updates immediately on add, complete and drag, while syncing in the background.
- **Reliability:** if a save fails, the user sees an error and the UI returns to its previous state.
- **Usability:** clean, simple and responsive design. Common actions take one or two clicks.
- **Maintainability:** TypeScript and reusable components.
## 7. Technology Stack
| Layer | Technology |
| --- | --- |
| Frontend | React (Vite) + TypeScript |
| Styling | Tailwind CSS |
| Drag and drop | dnd-kit |
| Data fetching | TanStack Query |
| Backend, database, auth | Supabase |
React was chosen over Next.js because the app sits behind a login and does not need SEO.
## 8. Out of Scope
- Image and document attachments (not needed for now)
## 9. Acceptance Criteria
1. A Work list can hold two groups and one ungrouped task.
2. A three-line task saves with Ctrl + Enter and shows all three lines.
3. A task dragged to another list stays there after a refresh.
4. My Day shows tasks from different lists together.
5. An incomplete task due yesterday shows as overdue.
6. One user cannot see another user’s data.
7. A first-time visitor sees the app in dark mode.
## 10. Assumptions and Open Points
The following points still need confirmation:
- **Login method:** email and password, Google login, or both?
- **Deleting a group (proposed):** its tasks are kept in the list without a group.
- **Deleting a list (proposed):** after confirmation, the list, its groups and tasks are deleted.
- **Recurring tasks (proposed):** completing one creates a new task for the next date.

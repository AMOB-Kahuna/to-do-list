# Linen To-Do App — Feature & Implementation Guide

This document breaks down every requirement from the **Warm Up Exercise Brief: To-Do List Web App** and explains how to implement each one using the current project setup (**React 19 + Vite + Tailwind CSS + Lucide React + Supabase**).

---

## Current Setup Overview

- **UI & Design System**: Configured in `tailwind.config.js`, `src/index.css`, and `index.html` using the **Linen** design tokens (including both `light-*` and `dark-*` color tokens).
- **Desktop Workspace**: Implemented with local state in `src/pages/WorkspacePage.jsx` and modular components under `src/components/workspace/` (`WorkspaceHeader`, `ListsSidebar`, `TaskSheet`, `TaskItem`, `ListFormModal`, `DeleteListModal`).
- **Reserved Directories**:
  - `src/lib/` — Supabase client initialization
  - `src/services/` — Supabase queries and mutations
  - `src/hooks/` — React hooks wrapping services
  - `src/context/` — Auth/session state
  - `src/utils/`, `src/constants/`, `src/types/` — shared helpers, constants, and data shapes
  - `src/components/ui/` — shared UI primitives (inputs, buttons, alerts)
  - `supabase/migrations/` — SQL schema and Row Level Security (RLS) policies

---

## Part 1: Required Features

### 1. Authentication

#### Requirements
1. **Sign up** with an email (or username) and password.
2. **Log in and log out** for registered users.
3. **Session persistence** across page refreshes until logout or expiration.
4. **Route protection**: signed-out visitors cannot see or reach any list data and are redirected to the login page.
5. **Clear validation & error messages** for wrong credentials, duplicate accounts, and empty fields.

#### How to Implement with Current Setup
1. **Install Supabase JS client**:
   ```bash
   npm install @supabase/supabase-js
   ```
2. **Initialize client (`src/lib/supabase.js`)**:
   - Read `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY` from `.env.local` (never commit `.env.local`).
3. **Auth service (`src/services/authService.js`)**:
   - Wrap `supabase.auth.signUp({ email, password })`, `supabase.auth.signInWithPassword({ email, password })`, `supabase.auth.signOut()`, and `supabase.auth.getSession()`.
   - Map Supabase auth errors (e.g., `"Invalid login credentials"`, `"User already registered"`) to clear, user-friendly messages in `src/utils/`.
4. **Auth context (`src/context/AuthContext.jsx`) & hook (`src/hooks/useAuth.js`)**:
   - On mount, call `supabase.auth.getSession()` and subscribe to `supabase.auth.onAuthStateChange(...)`.
   - Supabase automatically persists the session in `localStorage` and refreshes tokens across page reloads.
5. **Auth pages & route protection (`src/pages/LoginPage.jsx`, `src/App.jsx`)**:
   - Create a Login/Sign-Up page styled with the Linen tokens (`bg-light-surface`, `bg-light-surface-container-lowest`, `bg-light-primary`, `bg-light-error-container` for error alerts).
   - Validate empty fields before submitting.
   - In `src/App.jsx` (or using `react-router-dom`), render `LoginPage` when `session === null` and `WorkspacePage` only when `session` exists.
   - Wire the **Sign out** button in `src/components/workspace/WorkspaceHeader.jsx` (`onSignOut` prop) to `authService.signOut()`, and pass the signed-in user's email/name into `userName`.

---

### 2. Lists

#### Requirements
1. **Create** a new list with a name.
2. **Rename** a list.
3. **Delete** a list, with a confirmation step.
4. **Isolation**: users see all of their own lists, and only their own.

#### Current Status vs. What to Wire
- **Already in UI**:
  - `ListsSidebar.jsx` + `ListFormModal.jsx` handle creating and renaming lists.
  - `DeleteListModal.jsx` implements the confirmation `<dialog role="alertdialog">` before deletion.
- **How to Wire to Supabase**:
  1. **Database table (`supabase/migrations/001_initial_schema.sql`)**:
     ```sql
     create table public.lists (
       id uuid primary key default gen_random_uuid(),
       user_id uuid not null references auth.users(id) on delete cascade,
       name text not null check (char_length(trim(name)) > 0),
       created_at timestamptz not null default now()
     );
     ```
  2. **Row Level Security (RLS)** on `public.lists`:
     - Enable RLS: `alter table public.lists enable row level security;`
     - Policy for `SELECT`, `INSERT`, `UPDATE`, `DELETE`: `auth.uid() = user_id` (and `with check (auth.uid() = user_id)` for inserts/updates).
  3. **Service (`src/services/listsService.js`) & Hook (`src/hooks/useLists.js`)**:
     - `fetchLists()` -> `supabase.from('lists').select('*, tasks(*)').order('created_at')`
     - `createList(name)` -> `insert({ name, user_id: user.id }).select().single()`
     - `renameList(id, name)` -> `update({ name }).eq('id', id)`
     - `deleteList(id)` -> `delete().eq('id', id)` (cascades to tasks via `on delete cascade`).
  4. Replace `INITIAL_LISTS` in `WorkspacePage.jsx` with data from `useLists()`.

---

### 3. Items (Tasks)

#### Requirements
1. **Add** an item to a list.
2. **Edit** an item's text.
3. **Toggle** an item between done and not done.
4. **Visual distinction** for done items (struck through or moved to bottom).
5. **Delete** an item.
6. **Open count**: each list displays how many items are open.

#### Current Status vs. What to Wire
- **Already in UI**:
  - `TaskSheet.jsx` has the quick-add form, toast feedback, empty state, and all-done banner.
  - `TaskItem.jsx` supports toggling completion, inline editing (`Pencil` -> input -> `Check`/`X`), deletion (`Trash2`), and `line-through` + muted surface styling for done items.
  - `ListsSidebar.jsx` and `TaskSheet.jsx` both display open item counts (`list.tasks.filter(t => !t.done).length`).
- **How to Wire to Supabase**:
  1. **Database table (`supabase/migrations/001_initial_schema.sql`)**:
     ```sql
     create table public.tasks (
       id uuid primary key default gen_random_uuid(),
       list_id uuid not null references public.lists(id) on delete cascade,
       user_id uuid not null references auth.users(id) on delete cascade,
       text text not null check (char_length(trim(text)) > 0),
       done boolean not null default false,
       created_at timestamptz not null default now()
     );
     ```
  2. **RLS on `public.tasks`**:
     - Enable RLS and enforce `auth.uid() = user_id` for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
     - Ensure `list_id` belongs to the authenticated user (either via `user_id = auth.uid()` + checking list ownership in policy: `exists (select 1 from public.lists where id = list_id and user_id = auth.uid())`).
  3. **Service (`src/services/tasksService.js`) & Hook (`src/hooks/useTasks.js`)**:
     - `addTask(listId, text)` -> `insert({ list_id: listId, user_id: user.id, text })`
     - `toggleTask(taskId, done)` -> `update({ done }).eq('id', taskId)`
     - `editTask(taskId, text)` -> `update({ text }).eq('id', taskId)`
     - `deleteTask(taskId)` -> `delete().eq('id', taskId)`

---

### 4. Data Persistence, Sync & Security

#### Requirements
1. **Server storage**: all lists and items stored on the server, not only in the browser.
2. **Cross-device sync**: logging in from another browser/device shows the same lists and items.
3. **Strict access control**: one user can never read or modify another user's data, even by editing URLs or API requests.

#### How to Implement with Current Setup
- Storing all data in **Supabase Postgres** satisfies server storage and cross-device sync automatically.
- **RLS policies** on both `lists` and `tasks` enforce authorization at the database layer—even if a user modifies a URL or crafts a direct REST/PostgREST request with another user's `list_id` or `task_id`, Postgres rejects it.
- Keep `SUPABASE_SERVICE_ROLE_KEY` completely out of the frontend; only use `VITE_SUPABASE_ANON_KEY` in client code.

---

### 5. Deployment & Technical Requirements

| Requirement | Implementation with Current Setup |
| --- | --- |
| **Public HTTPS URL** | Deploy the Vite build (`npm run build` -> `dist/`) to **Vercel** or **Netlify** with HTTPS enabled by default. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting dashboard's environment variables. |
| **Responsive (Phone + Desktop)** | `WorkspacePage.jsx` already uses `grid-cols-1 md:grid-cols-[260px_1fr]`. Verify mobile spacing, modal widths, and touch targets (`min-h-[44px]` is already applied) on narrow viewports (`375px`). |
| **Security** | Passwords are hashed and managed by Supabase Auth. Keep `.env.local` gitignored. |
| **Reproducible Setup** | Document prerequisites, `.env.local` variables, Supabase migration steps, and `npm install && npm run dev` in `README.md`. |

---

## Part 2: Optional Features (Stretch Goals)

> Implement these **only after** all required features work reliably on the live URL.

### 1. Due Dates on Items (with Overdue Highlighting)
- **Database**: Add `due_date date` (nullable) to `public.tasks` in a new migration.
- **UI**:
  - Add an optional date picker (`<input type="date" />`) next to the quick-add input in `TaskSheet.jsx` and inside `TaskItem.jsx` edit mode.
  - Display a formatted date badge on each task.
  - Compare `due_date` against today's date (when `!task.done`) in `src/utils/` and highlight overdue items using Linen error/warning tokens (`text-light-error`, `bg-light-error-container/40`, `border-light-error/40`).

### 2. Reorder Items by Drag and Drop
- **Database**: Add `position integer not null default 0` to `public.tasks` and order queries by `position asc, created_at desc`.
- **UI**:
  - Use `@dnd-kit/core` and `@dnd-kit/sortable` (or HTML5 drag-and-drop) in `TaskSheet.jsx` and `TaskItem.jsx`.
  - Add a drag handle icon (`GripVertical` from `lucide-react`) to `TaskItem.jsx`.
  - On drop, update local state optimistically and persist the new `position` values via `tasksService.js`.

### 3. Filter by All / Open / Done + "Clear Completed" Button
- **UI**:
  - Add `filter` state (`'all' | 'open' | 'done'`) in `TaskSheet.jsx`.
  - Render a segmented pill bar above the task list using Linen surface tokens (`bg-light-surface-container`, active pill `bg-light-primary text-light-on-primary`).
  - Add a **Clear completed** button (shown when at least one task is `done`) that calls `tasksService.clearCompleted(activeList.id)` (`delete().eq('list_id', listId).eq('done', true)`).

### 4. Password Reset by Email or OAuth (Google / GitHub)
- **Email Reset**:
  - Call `supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' })` from a "Forgot password?" flow on `LoginPage.jsx`.
  - Handle the recovery redirect and call `supabase.auth.updateUser({ password: newPassword })`.
- **OAuth (Google / GitHub)**:
  - Enable the provider in the Supabase Dashboard (Authentication -> Providers) and configure the callback URL.
  - Add a "Continue with Google/GitHub" button calling `supabase.auth.signInWithOAuth({ provider: 'google' })`.

### 5. Share a List with Another User
- **Database**:
  - Create a `list_members` join table (`list_id`, `user_id`, `role`, `created_at`) or an invite flow by email.
  - Update RLS policies on `lists` and `tasks` so access is granted if `auth.uid() = user_id` **or** `exists (select 1 from public.list_members where list_id = lists.id and user_id = auth.uid())`.
- **UI**:
  - Add a **Share** button (`Share2` from `lucide-react`) in `TaskSheet.jsx` header opening a share modal to invite collaborators by email and view/remove current members.

### 6. Automated Tests on Every Push (CI)
- **Tests**:
  - Install `vitest`, `@testing-library/react`, and `@testing-library/jest-dom` for unit/component tests (testing `TaskItem`, `TaskSheet`, `ListsSidebar`, and utility functions).
  - Optionally add Playwright for end-to-end tests against a test Supabase project.
- **CI (`.github/workflows/ci.yml`)**:
  - Trigger on `push` and `pull_request` to `main`.
  - Run `npm ci`, `npm run lint`, `npm test`, and `npm run build`.

### 7. Accessibility: Full Keyboard Use & Screen-Reader Labels
- **Current foundation**: Native `<dialog>`, `<button>`, `<label>`, `aria-label`, `role="status"`, `role="alertdialog"`, and `focus-visible:ring-2` are already used across `src/components/workspace/`.
- **Enhancements**:
  - Verify full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) across sidebar lists, inline task editing, and modals.
  - Move focus back to the triggering button when closing `ListFormModal` or `DeleteListModal`, and focus the task input after adding a task.
  - Add `aria-current="page"` (or `aria-pressed`) to the active list button in `ListsSidebar.jsx`.

### 8. Dark Mode
- **Design tokens already ready**: `tailwind.config.js` already has `darkMode: 'class'` and the full `dark-*` color palette (`dark-surface`, `dark-on-surface`, `dark-primary`, `dark-surface-container-*`, etc.).
- **How to Implement**:
  - Create a theme toggle hook/context (`src/hooks/useTheme.js`) that toggles the `dark` class on `document.documentElement` and persists preference in `localStorage`.
  - Add a theme toggle button (`Sun` / `Moon` from `lucide-react`) in `WorkspaceHeader.jsx`.
  - Add `dark:` utility variants alongside `light-*` classes across `index.html` and `src/components/workspace/*` (e.g., `bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface`).

---

## Part 3: Submission Deliverables Checklist

Before the deadline, ensure all four required deliverables are ready:
- [ ] **Live URL** of the deployed HTTPS app
- [ ] **Repository link** (GitHub/GitLab, shared with judges if private)
- [ ] **`README.md`** covering what was built, stack & hosting, local setup instructions, and known issues
- [ ] **Test account** (email + password) pre-populated with at least one list and a mix of open and done items
- [ ] *(Optional)* **Demo video** (max 3 minutes) walking through the live app

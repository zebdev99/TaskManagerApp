# Task Manager App

A complete mobile Task Manager built with Expo, React Navigation, and Supabase.

## Features

- Create, edit, delete, and view tasks
- Mark tasks as pending or completed
- Filter by all, pending, and completed
- Sort by created date, due date, and priority
- Clean mobile UI with loading, empty, and error states
- Supabase backend with a `tasks` table

## Project Structure

```text
TaskManagerApp/
├── App.js
├── components/
│   ├── FilterTabs.js
│   ├── PriorityBadge.js
│   └── TaskCard.js
├── constants/
│   └── colors.js
├── navigation/
│   └── AppNavigator.js
├── screens/
│   ├── AddEditTaskScreen.js
│   └── HomeScreen.js
├── services/
│   ├── supabaseClient.js
│   └── taskService.js
├── supabase/
│   └── tasks.sql
└── .env.example
```

## Installation Commands

If you are starting from scratch:

```bash
npx create-expo-app@latest TaskManagerApp --template blank
cd TaskManagerApp
npm install @react-navigation/native @react-navigation/native-stack @supabase/supabase-js react-native-url-polyfill
npx expo install react-native-gesture-handler react-native-screens react-native-safe-area-context @react-native-community/datetimepicker @react-native-async-storage/async-storage expo-status-bar @expo/vector-icons
```

Expo’s documentation updated on April 20, 2026 notes that the default template includes Expo Router, so `--template blank` is the cleanest starting point for this React Navigation setup.

If you are converting the current Expo Router starter, also remove the router package:

```bash
npm uninstall expo-router
```

## Supabase Setup

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com/).
2. Click **New project**.
3. Choose your organization, set a project name, database password, and region.
4. Wait for the project to finish provisioning.

### 2. Get the Project URL and Key

1. Open your Supabase project dashboard.
2. Go to **Connect** or **Project Settings > API Keys**.
3. Copy:
   - Project URL
   - `anon` key or the newer publishable key

### 3. Configure Environment Variables

Create a `.env` file in the root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Expo only exposes variables prefixed with `EXPO_PUBLIC_`.

## Configure `services/supabaseClient.js`

The app reads:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

The client also accepts `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as a fallback if your project uses the newer Supabase key naming.

## SQL: Create the `tasks` Table

Open the Supabase SQL Editor and run:

```sql
create extension if not exists pgcrypto;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  description text,
  due_date timestamptz,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now()
);
```

The same script is saved in [supabase/tasks.sql](/home/abdullah/TaskManagerApp/supabase/tasks.sql).

## Row Level Security

### Option A: Enable RLS with simple public testing policies

Run this after creating the table:

```sql
alter table public.tasks enable row level security;

create policy "Public can read tasks"
on public.tasks
for select
to anon, authenticated
using (true);

create policy "Public can insert tasks"
on public.tasks
for insert
to anon, authenticated
with check (true);

create policy "Public can update tasks"
on public.tasks
for update
to anon, authenticated
using (true)
with check (true);

create policy "Public can delete tasks"
on public.tasks
for delete
to anon, authenticated
using (true);
```

This is acceptable for public testing or a student project, but not for a real multi-user production app.

### Option B: Disable RLS temporarily for a classroom demo

```sql
alter table public.tasks disable row level security;
```

Use this only for short-lived testing.

## Run the App

1. Install dependencies:

```bash
npm install
```

2. Start Expo:

```bash
npx expo start
```

3. Open the app in:
   - Expo Go
   - Android emulator
   - iOS simulator

## Notes

- The task list uses `FlatList`.
- The add/edit flow is handled in `AddEditTaskScreen`.
- Supabase CRUD logic is isolated in [services/taskService.js](/home/abdullah/TaskManagerApp/services/taskService.js).
- The client setup lives in [services/supabaseClient.js](/home/abdullah/TaskManagerApp/services/supabaseClient.js).

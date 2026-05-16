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

-- Optional for a classroom/demo project instead of policies:
-- alter table public.tasks disable row level security;

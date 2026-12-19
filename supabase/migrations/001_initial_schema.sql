create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(trim(text)) > 0),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists lists_user_id_idx on public.lists (user_id);
create index if not exists tasks_list_id_idx on public.tasks (list_id);
create index if not exists tasks_user_id_idx on public.tasks (user_id);

alter table public.lists enable row level security;
alter table public.tasks enable row level security;

grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

drop policy if exists "Users can read their own lists" on public.lists;
drop policy if exists "Users can create their own lists" on public.lists;
drop policy if exists "Users can update their own lists" on public.lists;
drop policy if exists "Users can delete their own lists" on public.lists;

drop policy if exists "Users can read their own tasks" on public.tasks;
drop policy if exists "Users can create tasks in their own lists" on public.tasks;
drop policy if exists "Users can update their own tasks" on public.tasks;
drop policy if exists "Users can delete their own tasks" on public.tasks;

create policy "Users can read their own lists"
  on public.lists for select
  using (auth.uid() = user_id);

create policy "Users can create their own lists"
  on public.lists for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own lists"
  on public.lists for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own lists"
  on public.lists for delete
  using (auth.uid() = user_id);

create policy "Users can read their own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users can create tasks in their own lists"
  on public.tasks for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.lists
      where public.lists.id = tasks.list_id
        and public.lists.user_id = auth.uid()
    )
  );

create policy "Users can update their own tasks"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.lists
      where public.lists.id = tasks.list_id
        and public.lists.user_id = auth.uid()
    )
  );

create policy "Users can delete their own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);
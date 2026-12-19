alter table public.lists enable row level security;

alter table public.lists alter column user_id set default auth.uid();

drop policy if exists "Users can read their own lists" on public.lists;
drop policy if exists "Users can create their own lists" on public.lists;
drop policy if exists "Users can update their own lists" on public.lists;
drop policy if exists "Users can delete their own lists" on public.lists;
drop policy if exists "Users can read their accessible lists" on public.lists;
drop policy if exists "Owners can update their lists" on public.lists;
drop policy if exists "Owners can delete their lists" on public.lists;

create policy "Users can read their accessible lists"
  on public.lists for select
  to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1
      from public.list_members m
      where m.list_id = public.lists.id
        and m.user_id = auth.uid()
    )
  );

create policy "Users can create their own lists"
  on public.lists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Owners can update their lists"
  on public.lists for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owners can delete their lists"
  on public.lists for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.lists to authenticated;
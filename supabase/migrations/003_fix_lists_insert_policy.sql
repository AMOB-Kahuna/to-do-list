drop policy if exists "Users can create their own lists" on public.lists;

create policy "Users can create their own lists"
  on public.lists for insert
  to authenticated
  with check (auth.uid() = user_id);

grant insert on public.lists to authenticated;
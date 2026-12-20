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

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, username)
  values (new.id, lower(new.email), new.raw_user_meta_data->>'username')
  on conflict (id) do update
    set email = excluded.email,
        username = coalesce(excluded.username, public.profiles.username);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, email, username)
select id, lower(email), raw_user_meta_data->>'username'
from auth.users
on conflict (id) do nothing;

create table if not exists public.list_members (
  list_id uuid not null references public.lists(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create index if not exists list_members_user_id_idx on public.list_members (user_id);

insert into public.list_members (list_id, user_id, role)
select l.id, l.user_id, 'owner'
from public.lists l
on conflict (list_id, user_id) do nothing;

create or replace function public.add_list_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.list_members (list_id, user_id, role)
  values (new.id, new.user_id, 'owner')
  on conflict (list_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_list_owner_added on public.lists;
create trigger on_list_owner_added
  after insert on public.lists
  for each row execute function public.add_list_owner();

create or replace function public.list_role(p_list_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when l.user_id = auth.uid() then 'owner'
    else m.role
  end
  from public.lists l
  left join public.list_members m
    on m.list_id = l.id and m.user_id = auth.uid()
  where l.id = p_list_id;
$$;

create or replace function public.can_access_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.list_role(p_list_id) is not null;
$$;

create or replace function public.can_manage_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.list_role(p_list_id) in ('owner', 'editor');
$$;

revoke execute on function public.list_role(uuid) from public, anon;
revoke execute on function public.can_access_list(uuid) from public, anon;
revoke execute on function public.can_manage_list(uuid) from public, anon;
grant execute on function public.list_role(uuid) to authenticated;
grant execute on function public.can_access_list(uuid) to authenticated;
grant execute on function public.can_manage_list(uuid) to authenticated;

create or replace function public.share_list_by_email(p_list_id uuid, p_email text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  if public.list_role(p_list_id) is distinct from 'owner' then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  select id into v_user_id
  from public.profiles
  where email = lower(trim(p_email))
  limit 1;

  if v_user_id is null then
    raise exception 'No account found with that email' using errcode = 'P0002';
  end if;

  insert into public.list_members (list_id, user_id, role)
  values (p_list_id, v_user_id, 'editor')
  on conflict (list_id, user_id) do nothing;

  return v_user_id;
end;
$$;

revoke execute on function public.share_list_by_email(uuid, text) from public, anon;
grant execute on function public.share_list_by_email(uuid, text) to authenticated;

create or replace function public.fetch_list_members(p_list_id uuid)
returns table (
  user_id uuid,
  role text,
  username text,
  email text
)
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id, m.role, p.username, p.email
  from public.list_members m
  left join public.profiles p on p.id = m.user_id
  where m.list_id = p_list_id
    and public.list_role(p_list_id) is not null
  order by m.created_at asc;
$$;

revoke execute on function public.fetch_list_members(uuid) from public, anon;
grant execute on function public.fetch_list_members(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.list_members enable row level security;

drop policy if exists "People with list access can read memberships" on public.list_members;
drop policy if exists "Owners can add list members" on public.list_members;
drop policy if exists "Owners can remove list members" on public.list_members;

create policy "People with list access can read memberships"
  on public.list_members for select
  to authenticated
  using (public.can_access_list(list_id));

create policy "Owners can add list members"
  on public.list_members for insert
  to authenticated
  with check (public.list_role(list_id) = 'owner' and role = 'editor');

create policy "Owners can remove list members"
  on public.list_members for delete
  to authenticated
  using (public.list_role(list_id) = 'owner');

grant select on public.list_members to authenticated;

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
  using (public.can_access_list(id));

create policy "Users can create their own lists"
  on public.lists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Owners can update their lists"
  on public.lists for update
  to authenticated
  using (public.list_role(id) = 'owner')
  with check (public.list_role(id) = 'owner');

create policy "Owners can delete their lists"
  on public.lists for delete
  to authenticated
  using (public.list_role(id) = 'owner');

grant select, insert, update, delete on public.lists to authenticated;

drop policy if exists "Users can read their own tasks" on public.tasks;
drop policy if exists "Users can create tasks in their own lists" on public.tasks;
drop policy if exists "Users can update their own tasks" on public.tasks;
drop policy if exists "Users can delete their own tasks" on public.tasks;
drop policy if exists "Members can read list tasks" on public.tasks;
drop policy if exists "Editors can create tasks" on public.tasks;
drop policy if exists "Editors can update tasks" on public.tasks;
drop policy if exists "Editors can delete tasks" on public.tasks;

create policy "Members can read list tasks"
  on public.tasks for select
  to authenticated
  using (public.can_access_list(list_id));

create policy "Editors can create tasks"
  on public.tasks for insert
  to authenticated
  with check (public.can_manage_list(list_id));

create policy "Editors can update tasks"
  on public.tasks for update
  to authenticated
  using (public.can_manage_list(list_id))
  with check (public.can_manage_list(list_id));

create policy "Editors can delete tasks"
  on public.tasks for delete
  to authenticated
  using (public.can_manage_list(list_id));

grant select, insert, update, delete on public.tasks to authenticated;
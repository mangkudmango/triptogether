-- TripTogether: วางทั้งไฟล์ใน Supabase > SQL Editor แล้วกด Run (รันซ้ำได้)

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{2,20}$')
);

create table if not exists public.trips (
  id text primary key,
  data jsonb not null,
  owner text not null,
  members text[] not null,
  version integer not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists trips_members_idx on public.trips using gin (members);

-- username มาจากอีเมลจำลอง <username>@triptogether.invalid ที่แอปสร้างให้ตอนสมัคร
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or new.email not like '%@triptogether.invalid' then
    raise exception 'signup is only allowed from the TripTogether app';
  end if;
  insert into public.profiles (id, username) values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.my_username() returns text
language sql stable security definer set search_path = '' as $$
  select username from public.profiles where id = auth.uid()
$$;

create or replace function public.username_exists(name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where username = name)
$$;

-- owner / members / version คำนวณจากข้อมูลทริปเสมอ ฝั่งแอปกำหนดเองไม่ได้
create or replace function public.sync_trip() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.data ->> 'id' is distinct from new.id then
    raise exception 'trip id mismatch';
  end if;
  new.owner := new.data ->> 'ownerUsername';
  new.members := array(select jsonb_array_elements_text(new.data -> 'memberUsernames'));
  if new.owner is null or not (new.owner = any (new.members)) then
    raise exception 'owner must be a member';
  end if;
  if tg_op = 'UPDATE' then
    if new.id <> old.id or new.owner <> old.owner then
      raise exception 'cannot change trip id or owner';
    end if;
    if not (new.members @> old.members) then
      raise exception 'cannot remove members';
    end if;
    new.version := old.version + 1;
  else
    new.version := 1;
  end if;
  return new;
end $$;

drop trigger if exists trips_sync on public.trips;
create trigger trips_sync before insert or update on public.trips
  for each row execute function public.sync_trip();

alter table public.profiles enable row level security;
alter table public.trips enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated
  using (id = auth.uid());

drop policy if exists "members read trips" on public.trips;
create policy "members read trips" on public.trips for select to authenticated
  using (public.my_username() = any (members));

drop policy if exists "owner creates trips" on public.trips;
create policy "owner creates trips" on public.trips for insert to authenticated
  with check (owner = public.my_username());

drop policy if exists "members update trips" on public.trips;
create policy "members update trips" on public.trips for update to authenticated
  using (public.my_username() = any (members))
  with check (public.my_username() = any (members));

drop policy if exists "owner deletes trips" on public.trips;
create policy "owner deletes trips" on public.trips for delete to authenticated
  using (owner = public.my_username());

revoke all on public.profiles, public.trips from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.trips to authenticated;
revoke execute on function public.username_exists(text) from public, anon;
grant execute on function public.username_exists(text) to authenticated;

-- เข้าร่วมทริปด้วยลิงก์ชวน: ต้องล็อกอินและมีรหัสตรงกับทริป
create or replace function public.join_trip(trip_id text, code text) returns void
language plpgsql security definer set search_path = '' as $$
declare me text := public.my_username();
begin
  if me is null or not exists (select 1 from public.trips t where t.id = trip_id and t.data ->> 'inviteCode' = code) then
    raise exception 'invalid invite';
  end if;
  update public.trips t set data = jsonb_set(t.data, '{memberUsernames}', (t.data -> 'memberUsernames') || to_jsonb(me))
    where t.id = trip_id and t.data ->> 'inviteCode' = code and not (me = any (t.members));
end $$;
revoke execute on function public.join_trip(text, text) from public, anon;
grant execute on function public.join_trip(text, text) to authenticated;

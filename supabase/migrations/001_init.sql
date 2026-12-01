create table public.profiles(id uuid primary key references auth.users on delete cascade, full_name text, email text,
  target_exam_year int default 2027, daily_study_target numeric default 3.5, theme text default 'system', created_at timestamptz default now());
create table public.session_progress(user_id uuid not null default auth.uid() references auth.users on delete cascade,
  study_date date not null, session_idx int not null check(session_idx between 0 and 3), done boolean not null default false,
  seconds int not null default 0, updated_at timestamptz default now(), primary key(user_id,study_date,session_idx));
create table public.notes(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject text default 'General', title text default 'Untitled', content text default '', is_pinned boolean default false,
  is_revised boolean default false, created_at timestamptz default now(), updated_at timestamptz default now());
create index on public.notes(user_id,updated_at desc);
alter table public.profiles enable row level security;
alter table public.session_progress enable row level security;
alter table public.notes enable row level security;
create policy own_profile on public.profiles for all using(auth.uid()=id) with check(auth.uid()=id);
create policy own_progress on public.session_progress for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own_notes on public.notes for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email,full_name,target_exam_year,daily_study_target,theme) values(new.id,new.email,
  new.raw_user_meta_data->>'full_name',coalesce((new.raw_user_meta_data->>'target_exam_year')::int,2027),
  coalesce((new.raw_user_meta_data->>'daily_study_target')::numeric,3.5),coalesce(new.raw_user_meta_data->>'theme','system')); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

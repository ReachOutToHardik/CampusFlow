-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create Whitelist Table (The Gatekeeper)
create table public.whitelist (
  roll_no text primary key,
  full_name text not null,
  course text not null,
  semester int not null,
  is_claimed boolean default false
);

-- 2. Create Profiles Table (Linked to Auth Users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  roll_no text unique references public.whitelist(roll_no),
  full_name text,
  course text,
  semester int,
  karma int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Trigger Function: Create Profile on Signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- 4. Trigger: Execute on Auth User Created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Row Level Security (RLS) Policies

-- Whitelist: Read-only for everyone (or restricted to authenticated if strict)
alter table public.whitelist enable row level security;
create policy "Allow read access to whitelist" on public.whitelist for select using (true);

-- Profiles: 
-- Public read access (for leaderboards/search)
-- Update access ONLY for the user themselves
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone" 
on public.profiles for select using (true);

create policy "Users can update own profile" 
on public.profiles for update using (auth.uid() = id);

-- 6. Insert Mock Data into Whitelist
insert into public.whitelist (roll_no, full_name, course, semester) values
('22BCA101', 'Rahul Sharma', 'BCA', 5),
('22BCA102', 'Priya Singh', 'BCA', 5),
('22BCA103', 'Aditya Verma', 'BCA', 3),
('22BSC001', 'Neha Gupta', 'B.Sc', 1);

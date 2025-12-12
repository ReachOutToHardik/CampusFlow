-- COMPLETE SETUP SCRIPT - Run this in Supabase SQL Editor
-- This will create all tables and triggers from scratch

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Whitelist Table
CREATE TABLE IF NOT EXISTS public.whitelist (
  roll_no TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  course TEXT NOT NULL,
  semester INT NOT NULL,
  is_claimed BOOLEAN DEFAULT FALSE
);

-- 2. Create Profiles Table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  roll_no TEXT UNIQUE,
  full_name TEXT,
  username TEXT UNIQUE,
  course TEXT,
  semester INT,
  bio TEXT,
  karma INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Drop existing trigger if any, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Enable RLS
ALTER TABLE public.whitelist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
DROP POLICY IF EXISTS "Allow read whitelist" ON public.whitelist;
CREATE POLICY "Allow read whitelist" ON public.whitelist FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow update whitelist" ON public.whitelist;
CREATE POLICY "Allow update whitelist" ON public.whitelist FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Profiles viewable by all" ON public.profiles;
CREATE POLICY "Profiles viewable by all" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 7. Add test data to whitelist
INSERT INTO public.whitelist (roll_no, full_name, course, semester) VALUES
('22BCA101', 'Rahul Sharma', 'BCA', 5),
('22BCA102', 'Priya Singh', 'BCA', 5),
('22BCA103', 'Aditya Verma', 'BCA', 3)
ON CONFLICT (roll_no) DO NOTHING;

-- Done! Now sign out and sign back in with Google.

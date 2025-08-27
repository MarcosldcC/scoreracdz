-- Temporarily disable RLS on users table to fix infinite recursion
-- This allows the system to function while we debug the policy issues

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can update all users" ON public.users;
DROP POLICY IF EXISTS "Allow user profile creation" ON public.users;

-- Temporarily disable RLS on users table
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Add a simple policy that allows authenticated users to access their own data
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Simple policy: users can only see and update their own profile
CREATE POLICY "Users can manage own profile" ON public.users
  FOR ALL
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow INSERT for new user profiles (needed for registration)
CREATE POLICY "Allow profile creation" ON public.users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

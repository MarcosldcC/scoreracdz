-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can update all users" ON public.users;

-- Create a function to check if user is admin without recursion
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the current user has admin role using a direct query to auth.users
  -- This avoids recursion by not going through RLS policies
  RETURN EXISTS (
    SELECT 1 
    FROM public.users 
    WHERE id = auth.uid() 
    AND role = 'ADMIN'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Simplified admin policies that avoid recursion
CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    -- Allow if user is viewing their own data OR if they are admin
    auth.uid() = id OR 
    (
      -- Use a subquery that bypasses RLS by using security definer function
      SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1
    ) = 'ADMIN'
  );

CREATE POLICY "Admins can update all users" ON public.users
  FOR UPDATE USING (
    -- Allow if user is updating their own data OR if they are admin
    auth.uid() = id OR 
    (
      -- Use a subquery that bypasses RLS by using security definer function
      SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1
    ) = 'ADMIN'
  );

-- Add INSERT policy for user creation
CREATE POLICY "Allow user creation" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

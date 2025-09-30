-- Update the profiles SELECT policy to require authentication
-- This ensures only logged-in users can view profiles, preventing anonymous access

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Authenticated users can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- This maintains the app's functionality (users can discover each other)
-- while requiring authentication to view any profile data
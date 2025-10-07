-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON public.profiles;

-- Policy 1: Users can view their own full profile
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Policy 2: Users can view full profiles of people they've messaged with
CREATE POLICY "Users can view profiles of message partners"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.messages
    WHERE (sender_id = auth.uid() AND receiver_id = profiles.id)
       OR (receiver_id = auth.uid() AND sender_id = profiles.id)
  )
);

-- Policy 3: Users can view full profiles of people they've had calls with
CREATE POLICY "Users can view profiles of call partners"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.call_sessions
    WHERE (caller_id = auth.uid() AND callee_id = profiles.id)
       OR (callee_id = auth.uid() AND caller_id = profiles.id)
  )
);

-- Create a view for basic profile info (Search/Matches functionality)
-- This exposes only non-sensitive data to all authenticated users
CREATE OR REPLACE VIEW public.basic_profiles AS
SELECT 
  id,
  full_name
FROM public.profiles;

-- Grant access to the view for authenticated users
GRANT SELECT ON public.basic_profiles TO authenticated;

-- Create a function to get basic profile info with skills (for Search/Matches)
-- This combines basic profile data with user skills
CREATE OR REPLACE FUNCTION public.get_users_for_matching()
RETURNS TABLE (
  id uuid,
  full_name text,
  teach_skills text[],
  learn_skills text[]
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.id,
    p.full_name,
    ARRAY_AGG(DISTINCT us_teach.skill_name) FILTER (WHERE us_teach.skill_type = 'teach') as teach_skills,
    ARRAY_AGG(DISTINCT us_learn.skill_name) FILTER (WHERE us_learn.skill_type = 'learn') as learn_skills
  FROM profiles p
  LEFT JOIN user_skills us_teach ON us_teach.user_id = p.id AND us_teach.skill_type = 'teach'
  LEFT JOIN user_skills us_learn ON us_learn.user_id = p.id AND us_learn.skill_type = 'learn'
  GROUP BY p.id, p.full_name;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_users_for_matching() TO authenticated;
-- Drop the basic_profiles view as it's no longer used
-- The get_users_for_matching() function provides the same functionality securely
DROP VIEW IF EXISTS public.basic_profiles;
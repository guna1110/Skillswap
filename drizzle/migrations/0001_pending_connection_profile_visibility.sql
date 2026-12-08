-- Allow a request recipient to identify the person who invited them.
-- Safe to re-run if this policy was applied manually before migration tracking was updated.
DROP POLICY IF EXISTS pending_connection_profiles ON public.profiles;
-- This does not expose profiles to anonymous users or unrelated authenticated users.
CREATE POLICY pending_connection_profiles ON public.profiles
FOR SELECT TO authenticated
USING (
  auth.uid() IN (
    SELECT c.requester_id FROM public.connections c
    WHERE c.recipient_id = profiles.id AND c.status = 'pending'
    UNION
    SELECT c.recipient_id FROM public.connections c
    WHERE c.requester_id = profiles.id AND c.status = 'pending'
  )
);

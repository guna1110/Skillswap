-- Consolidate profile visibility rules into one authenticated SELECT policy.
-- This preserves the previous OR semantics while removing redundant permissive policies.

drop policy if exists profiles_owner_select on public.profiles;
drop policy if exists accepted_contacts on public.profiles;
drop policy if exists pending_connection_profiles on public.profiles;

create policy profiles_select_visible on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or public.is_connected((select auth.uid()), id)
  or (select auth.uid()) in (
    select c.requester_id from public.connections c
    where c.recipient_id = profiles.id and c.status = 'pending'
    union
    select c.recipient_id from public.connections c
    where c.requester_id = profiles.id and c.status = 'pending'
  )
);

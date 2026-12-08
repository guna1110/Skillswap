-- Optimize auth function evaluation in frequently used RLS policies.
-- Authorization predicates are unchanged; auth.uid() is evaluated as a scalar subquery.

drop policy if exists connections_insert on public.connections;
create policy connections_insert on public.connections for insert to authenticated
with check (((select auth.uid()) = requester_id) and status = 'pending');

drop policy if exists connections_read on public.connections;
create policy connections_read on public.connections for select to authenticated
using (((select auth.uid()) = requester_id) or ((select auth.uid()) = recipient_id));

drop policy if exists connections_update on public.connections;
create policy connections_update on public.connections for update to authenticated
using (((select auth.uid()) = requester_id) or ((select auth.uid()) = recipient_id))
with check (((select auth.uid()) = requester_id) or ((select auth.uid()) = recipient_id));

drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated
using ((((select auth.uid()) = sender_id) or ((select auth.uid()) = receiver_id)) and public.is_connected(sender_id, receiver_id));

drop policy if exists messages_receipt on public.messages;
create policy messages_receipt on public.messages for update to authenticated
using ((receiver_id = (select auth.uid())) and public.is_connected(sender_id, receiver_id))
with check ((receiver_id = (select auth.uid())) and public.is_connected(sender_id, receiver_id));

drop policy if exists messages_send on public.messages;
create policy messages_send on public.messages for insert to authenticated
with check ((sender_id = (select auth.uid())) and public.is_connected(sender_id, receiver_id)
  and exists (select 1 from public.terms_acceptance where user_id = (select auth.uid())));

drop policy if exists accepted_contacts on public.profiles;
create policy accepted_contacts on public.profiles for select to authenticated
using (public.is_connected((select auth.uid()), id));

drop policy if exists pending_connection_profiles on public.profiles;
create policy pending_connection_profiles on public.profiles for select to authenticated
using ((select auth.uid()) in (
  select c.requester_id from public.connections c
  where c.recipient_id = profiles.id and c.status = 'pending'
  union
  select c.recipient_id from public.connections c
  where c.requester_id = profiles.id and c.status = 'pending'
));

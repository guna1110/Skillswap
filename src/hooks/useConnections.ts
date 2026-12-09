import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

type ConnectionAction = 'request' | 'accepted' | 'declined' | 'blocked';

export function useConnections() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ['connections', user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    refetchInterval: 15000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('connections')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data || [];
    },
  });

  const act = async (partnerId: string, action: ConnectionAction) => {
    if (!user) throw new Error('Please sign in before sending a connection request.');
    if (!partnerId || partnerId === user.id) throw new Error('You cannot connect with your own account.');

    // Always read the current relationship from Supabase. React Query data can be stale
    // when a user clicks quickly or another tab has already changed the relationship.
    const findPair = async () => {
      const direct = await supabase.from('connections').select('*')
        .eq('requester_id', user.id).eq('recipient_id', partnerId).maybeSingle();
      if (direct.error) throw direct.error;
      if (direct.data) return direct.data;

      const reverse = await supabase.from('connections').select('*')
        .eq('requester_id', partnerId).eq('recipient_id', user.id).maybeSingle();
      if (reverse.error) throw reverse.error;
      return reverse.data;
    };

    if (action === 'request') {
      const existing = await findPair();
      if (existing) {
        if (existing.status === 'pending') throw new Error('A connection request is already pending.');
        if (existing.status === 'accepted') throw new Error('You are already connected.');
        throw new Error('This connection was previously closed. Please contact support if you believe this is a mistake.');
      }

      const { error } = await supabase.from('connections').insert({
        requester_id: user.id,
        recipient_id: partnerId,
        status: 'pending',
      });
      if (error) {
        if (error.code === '23505') throw new Error('A connection request already exists.');
        if (error.code === 'P0001') throw new Error(error.message);
        throw new Error(`Could not send request: ${error.message}`);
      }
    } else {
      const existing = await findPair();
      if (!existing) throw new Error('No connection request was found for this person.');
      if (action === 'accepted' && existing.recipient_id !== user.id) {
        throw new Error('Only the person who received the request can accept it.');
      }
      if (existing.status !== 'pending' && !(action === 'declined' && existing.status === 'accepted')) {
        throw new Error('This connection request is no longer pending.');
      }

      const { error } = await supabase.from('connections')
        .update({ status: action })
        .eq('id', existing.id)
        .select('id')
        .single();
      if (error) throw new Error(`Could not update connection: ${error.message}`);
    }

    await client.invalidateQueries({ queryKey: key });
  };

  return { ...query, connections: query.data || [], act };
}

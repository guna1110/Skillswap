import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
export function useConnections() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ['connections',user?.id];
  const query = useQuery({queryKey:key,enabled:!!user,refetchInterval:15000,queryFn:async () => {
    const {data,error}=await supabase.from('connections').select('*').order('created_at',{ascending:false}).limit(100);
    if(error) throw error;
    return data || [];
  }});
  const act = async (partnerId:string,action:'request'|'accepted'|'declined'|'blocked') => {
    if(!user) throw new Error('Sign in required');
    const existing=query.data?.find(c => c.requester_id===partnerId || c.recipient_id===partnerId);
    const result=action==='request' ? await supabase.from('connections').insert({requester_id:user.id,recipient_id:partnerId}) : existing ? await supabase.from('connections').update({status:action}).eq('id',existing.id).select().single() : {error:new Error('Request not found')};
    if(result.error) throw result.error;
    await client.invalidateQueries({queryKey:key});
  };
  return {...query,connections:query.data || [],act};
}

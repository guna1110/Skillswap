import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
export interface SearchUser { id: string; full_name: string | null; bio: string | null; avatar_url: string | null; teachSkills: string[]; learnSkills: string[]; }
export function useSearch(query = '', type: 'all'|'teach'|'learn' = 'all') {
  const { user } = useAuth();
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const refetch = useCallback(() => setRevision(n => n+1), []);
  useEffect(() => { setPage(0); }, [query, type]);
  useEffect(() => {
    let active = true;
    setUsers([]); setError('');
    if (!user) { setLoading(false); return; }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data, error: queryError } = await supabase.rpc('discover_users', { p_offset: page*24, p_query: query.trim(), p_type: type });
        if (queryError) throw queryError;
        if (active) { setUsers((data || []).map(p => ({ id:p.id, full_name:p.full_name, bio:null, avatar_url:null, teachSkills:p.teach_skills || [], learnSkills:p.learn_skills || [] }))); setHasMore((data?.length || 0) === 24 && page < 100); }
      } catch (err) { if (active) setError(err instanceof Error ? err.message : 'Could not load people. Please retry.'); }
      finally { if (active) setLoading(false); }
    }, 250);
    return () => { active=false; clearTimeout(timer); };
  }, [user?.id, page, query, type, revision]);
  const allSkills = [...new Set(users.flatMap(u => [...u.teachSkills,...u.learnSkills]))].sort();
  return { users, loading, error, allSkills, refetch, page, setPage, hasMore };
}

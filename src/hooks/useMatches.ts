import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { matchSkills } from '@/lib/matching';
export interface MatchedUser {
  id: string; full_name: string | null; bio: string | null; avatar_url: string | null;
  teachSkills: string[]; learnSkills: string[];
  matchedSkills: { theyTeach: string[]; theyLearn: string[] };
  matchScore: number; matchType: 'perfect' | 'related';
}
export function useMatches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const refetch = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    let active = true;
    setMatches([]); setError('');
    if (!user) { setLoading(false); return; }
    setLoading(true);
    (async () => {
      try {
        const { data: skills, error: skillError } = await supabase.from('user_skills').select('skill_name,skill_type').eq('user_id', user.id);
        if (skillError) throw skillError;
        const teach = (skills || []).filter(s => s.skill_type === 'teach').map(s => s.skill_name);
        const learn = (skills || []).filter(s => s.skill_type === 'learn').map(s => s.skill_name);
        if (!teach.length || !learn.length) { if (active) setHasMore(false); return; }
        const { data, error: queryError } = await supabase.rpc('discover_users', { p_offset: page * 24 });
        if (queryError) throw queryError;
        const result: MatchedUser[] = [];
        for (const other of data || []) {
          const match = matchSkills(teach, learn, other.teach_skills || [], other.learn_skills || []);
          if (match) result.push({ id: other.id, full_name: other.full_name, bio: null, avatar_url: null, teachSkills: other.teach_skills || [], learnSkills: other.learn_skills || [], ...match });
        }
        // Keep related exchanges visible; rank exact mutual matches above related matches.
        result.sort((a, b) => Number(b.matchType === 'perfect') - Number(a.matchType === 'perfect') || b.matchScore - a.matchScore);
        if (active) { setMatches(result); setHasMore((data?.length || 0) === 24 && page < 100); }
      } catch (err) { if (active) setError(err instanceof Error ? err.message : 'Could not load matches. Please retry.'); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [user?.id, page, revision]);
  return { matches, loading, error, refetch, page, setPage, hasMore };
}

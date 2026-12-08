import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { validateProfile } from '@/lib/matching';
export interface UserProfile { id: string; full_name: string | null; bio: string | null; avatar_url: string | null; teachSkills: string[]; learnSkills: string[]; }
export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const refetch = useCallback(() => setRevision(n => n+1), []);
  useEffect(() => {
    let active=true;
    setProfile(null); setError('');
    if (!user) { setLoading(false); return; }
    setLoading(true);
    (async () => {
      try {
        const [p,s] = await Promise.all([supabase.from('profiles').select('*').eq('id',user.id).maybeSingle(),supabase.from('user_skills').select('skill_type,skill_name').eq('user_id',user.id)]);
        if (p.error) throw p.error; if (s.error) throw s.error;
        if (active) setProfile({ id:user.id, full_name:p.data?.full_name || user.user_metadata?.full_name || '', bio:p.data?.bio || '', avatar_url:p.data?.avatar_url || '', teachSkills:(s.data || []).filter(s => s.skill_type==='teach').map(s => s.skill_name), learnSkills:(s.data || []).filter(s => s.skill_type==='learn').map(s => s.skill_name) });
      } catch (err) { if (active) setError(err instanceof Error ? err.message : 'Could not load profile. Please retry.'); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active=false; };
  }, [user?.id, revision]);
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile || saving) return false;
    const next={...profile,...updates};
    const validation=validateProfile({...next,full_name:next.full_name || '',bio:next.bio || '',avatar_url:next.avatar_url || ''});
    if (validation) { setError(validation); return false; }
    setSaving(true); setError('');
    try {
      const { error: saveError } = await supabase.rpc('save_profile',{p_name:next.full_name || '',p_bio:next.bio || '',p_avatar:next.avatar_url || '',p_teach:next.teachSkills,p_learn:next.learnSkills});
      if (saveError) throw saveError;
      setProfile(next); return true;
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save profile. Your edits have been kept.'); return false; }
    finally { setSaving(false); }
  };
  return {profile,loading,saving,error,updateProfile,refetch};
}

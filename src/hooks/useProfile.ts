import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'

export interface UserProfile {
  id: string
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  teachSkills: string[]
  learnSkills: string[]
}

export function useProfile() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError
      }

      // Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('user_skills')
        .select('*')
        .eq('user_id', user.id)

      if (skillsError) {
        throw skillsError
      }

      const teachSkills = skillsData?.filter(s => s.skill_type === 'teach').map(s => s.skill_name) || []
      const learnSkills = skillsData?.filter(s => s.skill_type === 'learn').map(s => s.skill_name) || []

      setProfile({
        id: user.id,
        full_name: profileData?.full_name || user.user_metadata?.full_name || '',
        bio: profileData?.bio || '',
        avatar_url: profileData?.avatar_url || '',
        teachSkills,
        learnSkills,
      })
    } catch (error: any) {
      toast({
        title: "Error loading profile",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile) return

    try {
      // Update profile
      if (updates.full_name !== undefined || updates.bio !== undefined || updates.avatar_url !== undefined) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            full_name: updates.full_name ?? profile.full_name,
            bio: updates.bio ?? profile.bio,
            avatar_url: updates.avatar_url ?? profile.avatar_url,
            updated_at: new Date().toISOString(),
          })

        if (profileError) throw profileError
      }

      // Update skills if provided
      if (updates.teachSkills !== undefined || updates.learnSkills !== undefined) {
        // Delete existing skills
        const { error: deleteError } = await supabase
          .from('user_skills')
          .delete()
          .eq('user_id', user.id)

        if (deleteError) throw deleteError

        // Insert new skills
        const allSkills = [
          ...(updates.teachSkills || profile.teachSkills).map(skill => ({
            user_id: user.id,
            skill_name: skill,
            skill_type: 'teach' as const,
          })),
          ...(updates.learnSkills || profile.learnSkills).map(skill => ({
            user_id: user.id,
            skill_name: skill,
            skill_type: 'learn' as const,
          })),
        ]

        if (allSkills.length > 0) {
          const { error: insertError } = await supabase
            .from('user_skills')
            .insert(allSkills)

          if (insertError) throw insertError
        }
      }

      // Update local state
      setProfile(prev => prev ? { ...prev, ...updates } : null)

      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      })
    } catch (error: any) {
      toast({
        title: "Error updating profile",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [user])

  return { profile, loading, updateProfile, refetch: fetchProfile }
}
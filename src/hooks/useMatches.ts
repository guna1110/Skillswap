import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'

export interface MatchedUser {
  id: string
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  teachSkills: string[]
  learnSkills: string[]
  matchedSkills: {
    theyTeach: string[]
    theyLearn: string[]
  }
}

export function useMatches() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [matches, setMatches] = useState<MatchedUser[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMatches = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      // Get current user's skills
      const { data: mySkills, error: mySkillsError } = await supabase
        .from('user_skills')
        .select('*')
        .eq('user_id', user.id)

      if (mySkillsError) throw mySkillsError

      const myTeachSkills = mySkills?.filter(s => s.skill_type === 'teach').map(s => s.skill_name) || []
      const myLearnSkills = mySkills?.filter(s => s.skill_type === 'learn').map(s => s.skill_name) || []

      if (myTeachSkills.length === 0 || myLearnSkills.length === 0) {
        setMatches([])
        setLoading(false)
        return
      }

      // Find potential matches using separate queries
      const { data: allUsers, error: usersError } = await supabase
        .from('profiles')
        .select('id, full_name, bio, avatar_url')
        .neq('id', user.id)

      if (usersError) throw usersError

      // Get all user skills
      const { data: allUserSkills, error: skillsError } = await supabase
        .from('user_skills')
        .select('user_id, skill_name, skill_type')

      if (skillsError) throw skillsError

      const matchedUsers: MatchedUser[] = []

      allUsers?.forEach(otherUser => {
        const otherUserSkills = allUserSkills?.filter(skill => skill.user_id === otherUser.id) || []
        const theirTeachSkills = otherUserSkills.filter(s => s.skill_type === 'teach').map(s => s.skill_name)
        const theirLearnSkills = otherUserSkills.filter(s => s.skill_type === 'learn').map(s => s.skill_name)

        // Find mutual skill swaps
        const theyTeachWhatILearn = theirTeachSkills.filter(skill => myLearnSkills.includes(skill))
        const theyLearnWhatITeach = theirLearnSkills.filter(skill => myTeachSkills.includes(skill))

        // Only include if it's a two-way match
        if (theyTeachWhatILearn.length > 0 && theyLearnWhatITeach.length > 0) {
          matchedUsers.push({
            id: otherUser.id,
            full_name: otherUser.full_name,
            bio: otherUser.bio,
            avatar_url: otherUser.avatar_url,
            teachSkills: theirTeachSkills,
            learnSkills: theirLearnSkills,
            matchedSkills: {
              theyTeach: theyTeachWhatILearn,
              theyLearn: theyLearnWhatITeach,
            },
          })
        }
      })

      setMatches(matchedUsers)
    } catch (error: any) {
      toast({
        title: "Error loading matches",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMatches()
  }, [user])

  return { matches, loading, refetch: fetchMatches }
}
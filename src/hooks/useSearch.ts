import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'

export interface SearchUser {
  id: string
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  teachSkills: string[]
  learnSkills: string[]
}

export function useSearch() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<SearchUser[]>([])
  const [loading, setLoading] = useState(true)
  const [allSkills, setAllSkills] = useState<string[]>([])

  const fetchUsers = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      // Get all users except current user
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

      // Process users with their skills
      const processedUsers: SearchUser[] = []
      const skillsSet = new Set<string>()

      allUsers?.forEach(user => {
        const userSkills = allUserSkills?.filter(skill => skill.user_id === user.id) || []
        const teachSkills = userSkills.filter(s => s.skill_type === 'teach').map(s => s.skill_name)
        const learnSkills = userSkills.filter(s => s.skill_type === 'learn').map(s => s.skill_name)

        // Add skills to the skills set
        teachSkills.forEach(skill => skillsSet.add(skill))
        learnSkills.forEach(skill => skillsSet.add(skill))

        processedUsers.push({
          id: user.id,
          full_name: user.full_name,
          bio: user.bio,
          avatar_url: user.avatar_url,
          teachSkills,
          learnSkills,
        })
      })

      setUsers(processedUsers)
      setAllSkills(Array.from(skillsSet).sort())
    } catch (error: any) {
      toast({
        title: "Error loading users",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [user])

  return { users, loading, allSkills, refetch: fetchUsers }
}
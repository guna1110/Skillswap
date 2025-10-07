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
      // Use secure function that returns only basic profile info for matching
      const { data: allUsers, error: usersError } = await supabase
        .rpc('get_users_for_matching')

      if (usersError) throw usersError

      // Process users with their skills
      const processedUsers: SearchUser[] = []
      const skillsSet = new Set<string>()

      allUsers?.forEach(userData => {
        // Skip current user
        if (userData.id === user.id) return

        const teachSkills = userData.teach_skills || []
        const learnSkills = userData.learn_skills || []

        // Add skills to the skills set
        teachSkills.forEach(skill => skillsSet.add(skill))
        learnSkills.forEach(skill => skillsSet.add(skill))

        processedUsers.push({
          id: userData.id,
          full_name: userData.full_name,
          bio: null, // Basic profiles don't include bio for privacy
          avatar_url: null, // Basic profiles don't include avatar for privacy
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
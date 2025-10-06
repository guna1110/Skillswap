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
  matchScore: number
  matchType: 'perfect' | 'related'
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

      // Process each potential match
      for (const otherUser of allUsers || []) {
        const otherUserSkills = allUserSkills?.filter(skill => skill.user_id === otherUser.id) || []
        const theirTeachSkills = otherUserSkills.filter(s => s.skill_type === 'teach').map(s => s.skill_name)
        const theirLearnSkills = otherUserSkills.filter(s => s.skill_type === 'learn').map(s => s.skill_name)

        // Find exact mutual skill swaps
        const exactTheyTeach = theirTeachSkills.filter(skill => 
          myLearnSkills.some(mySkill => mySkill.toLowerCase() === skill.toLowerCase())
        )
        const exactTheyLearn = theirLearnSkills.filter(skill => 
          myTeachSkills.some(mySkill => mySkill.toLowerCase() === skill.toLowerCase())
        )

        // Perfect match: both have exact mutual skills
        if (exactTheyTeach.length > 0 && exactTheyLearn.length > 0) {
          const matchScore = (exactTheyTeach.length + exactTheyLearn.length) / 
                           (myLearnSkills.length + myTeachSkills.length) * 100
          
          matchedUsers.push({
            id: otherUser.id,
            full_name: otherUser.full_name,
            bio: otherUser.bio,
            avatar_url: otherUser.avatar_url,
            teachSkills: theirTeachSkills,
            learnSkills: theirLearnSkills,
            matchedSkills: {
              theyTeach: exactTheyTeach,
              theyLearn: exactTheyLearn,
            },
            matchScore: Math.min(Math.round(matchScore), 100),
            matchType: 'perfect'
          })
        } else {
          // Check for related skills using AI semantic matching
          const relatedTheyTeach: string[] = []
          const relatedTheyLearn: string[] = []
          let totalSimilarity = 0
          let comparisonCount = 0

          // Check if they can teach something related to what I want to learn
          for (const theirSkill of theirTeachSkills) {
            for (const mySkill of myLearnSkills) {
              try {
                const { data: similarityData } = await supabase.functions.invoke('match-skills', {
                  body: { skill1: theirSkill, skill2: mySkill }
                })
                
                const similarity = similarityData?.similarity || 0
                if (similarity >= 0.7) {
                  if (!relatedTheyTeach.includes(theirSkill)) {
                    relatedTheyTeach.push(theirSkill)
                  }
                  totalSimilarity += similarity
                  comparisonCount++
                }
              } catch (error) {
                console.error('Similarity check failed:', error)
              }
            }
          }

          // Check if they want to learn something related to what I can teach
          for (const theirSkill of theirLearnSkills) {
            for (const mySkill of myTeachSkills) {
              try {
                const { data: similarityData } = await supabase.functions.invoke('match-skills', {
                  body: { skill1: theirSkill, skill2: mySkill }
                })
                
                const similarity = similarityData?.similarity || 0
                if (similarity >= 0.7) {
                  if (!relatedTheyLearn.includes(theirSkill)) {
                    relatedTheyLearn.push(theirSkill)
                  }
                  totalSimilarity += similarity
                  comparisonCount++
                }
              } catch (error) {
                console.error('Similarity check failed:', error)
              }
            }
          }

          // If we found related skills in both directions, add as a match
          if (relatedTheyTeach.length > 0 && relatedTheyLearn.length > 0) {
            const avgSimilarity = comparisonCount > 0 ? totalSimilarity / comparisonCount : 0
            const matchScore = Math.round(avgSimilarity * 100)

            matchedUsers.push({
              id: otherUser.id,
              full_name: otherUser.full_name,
              bio: otherUser.bio,
              avatar_url: otherUser.avatar_url,
              teachSkills: theirTeachSkills,
              learnSkills: theirLearnSkills,
              matchedSkills: {
                theyTeach: relatedTheyTeach,
                theyLearn: relatedTheyLearn,
              },
              matchScore,
              matchType: 'related'
            })
          }
        }
      }

      // Sort by match score (highest first)
      matchedUsers.sort((a, b) => b.matchScore - a.matchScore)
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
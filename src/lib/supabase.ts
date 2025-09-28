import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          updated_at: string | null
          full_name: string | null
          bio: string | null
          avatar_url: string | null
        }
        Insert: {
          id: string
          updated_at?: string | null
          full_name?: string | null
          bio?: string | null
          avatar_url?: string | null
        }
        Update: {
          id?: string
          updated_at?: string | null
          full_name?: string | null
          bio?: string | null
          avatar_url?: string | null
        }
      }
      user_skills: {
        Row: {
          id: string
          user_id: string
          skill_name: string
          skill_type: 'teach' | 'learn'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          skill_name: string
          skill_type: 'teach' | 'learn'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          skill_name?: string
          skill_type?: 'teach' | 'learn'
          created_at?: string
        }
      }
    }
  }
}
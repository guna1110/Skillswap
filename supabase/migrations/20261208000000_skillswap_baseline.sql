-- SkillSwap baseline schema. Apply before drizzle/migrations/0000-0002.
-- Creates the foundational tables expected by the Drizzle feature migrations.
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  bio text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.user_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_name text NOT NULL,
  skill_type text NOT NULL CHECK (skill_type IN ('teach','learn')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  is_read boolean DEFAULT false
);
CREATE TABLE IF NOT EXISTS public.call_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  caller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  callee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer,
  rating integer
);
CREATE TABLE IF NOT EXISTS public.session_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_type text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.terms_acceptance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  accepted_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_skills_user_type_idx ON public.user_skills(user_id,skill_type);
CREATE INDEX IF NOT EXISTS user_skills_name_idx ON public.user_skills(skill_name);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.terms_acceptance ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.profiles TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.user_skills TO authenticated;
GRANT SELECT,INSERT,UPDATE ON public.messages TO authenticated;
GRANT SELECT ON public.call_sessions TO authenticated;
GRANT SELECT,INSERT ON public.session_reports TO authenticated;
GRANT SELECT,INSERT ON public.terms_acceptance TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
DROP POLICY IF EXISTS profiles_owner_select ON public.profiles;
CREATE POLICY profiles_owner_select ON public.profiles FOR SELECT TO authenticated USING (id=(select auth.uid()));
DROP POLICY IF EXISTS profiles_owner_insert ON public.profiles;
CREATE POLICY profiles_owner_insert ON public.profiles FOR INSERT TO authenticated WITH CHECK (id=(select auth.uid()));
DROP POLICY IF EXISTS profiles_owner_update ON public.profiles;
CREATE POLICY profiles_owner_update ON public.profiles FOR UPDATE TO authenticated USING (id=(select auth.uid())) WITH CHECK (id=(select auth.uid()));
DROP POLICY IF EXISTS user_skills_owner_select ON public.user_skills;
CREATE POLICY user_skills_owner_select ON public.user_skills FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
DROP POLICY IF EXISTS user_skills_owner_insert ON public.user_skills;
CREATE POLICY user_skills_owner_insert ON public.user_skills FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()));
DROP POLICY IF EXISTS user_skills_owner_update ON public.user_skills;
CREATE POLICY user_skills_owner_update ON public.user_skills FOR UPDATE TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid()));
DROP POLICY IF EXISTS user_skills_owner_delete ON public.user_skills;
CREATE POLICY user_skills_owner_delete ON public.user_skills FOR DELETE TO authenticated USING (user_id=(select auth.uid()));
DROP POLICY IF EXISTS terms_owner_select ON public.terms_acceptance;
CREATE POLICY terms_owner_select ON public.terms_acceptance FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
DROP POLICY IF EXISTS terms_owner_insert ON public.terms_acceptance;
CREATE POLICY terms_owner_insert ON public.terms_acceptance FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()));
DROP POLICY IF EXISTS reports_owner_select ON public.session_reports;
CREATE POLICY reports_owner_select ON public.session_reports FOR SELECT TO authenticated USING (reporter_id=(select auth.uid()));
DROP POLICY IF EXISTS reports_owner_insert ON public.session_reports;
CREATE POLICY reports_owner_insert ON public.session_reports FOR INSERT TO authenticated WITH CHECK (reporter_id=(select auth.uid()) AND reported_id<>(select auth.uid()));
DROP POLICY IF EXISTS call_sessions_participant_select ON public.call_sessions;
CREATE POLICY call_sessions_participant_select ON public.call_sessions FOR SELECT TO authenticated USING ((select auth.uid()) IN (caller_id,callee_id));
CREATE OR REPLACE FUNCTION public.get_users_for_matching()
RETURNS TABLE(id uuid, full_name text, teach_skills text[], learn_skills text[])
LANGUAGE sql STABLE SET search_path='' AS $$ SELECT NULL::uuid, NULL::text, ARRAY[]::text[], ARRAY[]::text[] WHERE false $$;

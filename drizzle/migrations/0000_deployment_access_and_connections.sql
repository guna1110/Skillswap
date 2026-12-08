CREATE TABLE public.connections (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 requester_id uuid NOT NULL REFERENCES public.profiles(id),
 recipient_id uuid NOT NULL REFERENCES public.profiles(id),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','blocked')),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (requester_id <> recipient_id)
);
GRANT SELECT, INSERT, UPDATE ON public.connections TO authenticated;
GRANT ALL ON public.connections TO service_role;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX connections_pair ON public.connections (least(requester_id,recipient_id), greatest(requester_id,recipient_id));
CREATE POLICY connections_read ON public.connections FOR SELECT TO authenticated USING (auth.uid() IN (requester_id,recipient_id));
CREATE POLICY connections_insert ON public.connections FOR INSERT TO authenticated WITH CHECK (auth.uid()=requester_id AND status='pending');
CREATE POLICY connections_update ON public.connections FOR UPDATE TO authenticated USING (auth.uid() IN (requester_id,recipient_id)) WITH CHECK (auth.uid() IN (requester_id,recipient_id));
CREATE FUNCTION public.skill_similarity(a text,b text) RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN lower(trim(a))=lower(trim(b)) THEN 1 WHEN EXISTS (
 SELECT 1 FROM (VALUES (ARRAY['guitar','music theory']), (ARRAY['budgeting','finance']), (ARRAY['javascript','typescript']), (ARRAY['photography','photo editing'])) AS tags(g)
 WHERE lower(trim(a))=ANY(g) AND lower(trim(b))=ANY(g)) THEN 0.8 ELSE 0 END;
$$;
CREATE FUNCTION public.mutual_skills(a uuid,b uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT auth.uid() IN (a,b) AND EXISTS(SELECT 1 FROM public.user_skills x JOIN public.user_skills y ON public.skill_similarity(x.skill_name,y.skill_name)>=0.7 WHERE x.user_id=a AND y.user_id=b AND x.skill_type='teach' AND y.skill_type='learn') AND EXISTS(SELECT 1 FROM public.user_skills x JOIN public.user_skills y ON public.skill_similarity(x.skill_name,y.skill_name)>=0.7 WHERE x.user_id=b AND y.user_id=a AND x.skill_type='teach' AND y.skill_type='learn');
$$;
CREATE FUNCTION public.guard_connection() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  IF NOT public.mutual_skills(NEW.requester_id,NEW.recipient_id) THEN RAISE EXCEPTION 'A mutual skill exchange is required'; END IF;
 ELSE
  IF NEW.id<>OLD.id OR NEW.requester_id<>OLD.requester_id OR NEW.recipient_id<>OLD.recipient_id OR NEW.created_at<>OLD.created_at THEN RAISE EXCEPTION 'Connection participants cannot change'; END IF;
  IF NEW.status='accepted' AND (auth.uid()<>OLD.recipient_id OR OLD.status<>'pending') THEN RAISE EXCEPTION 'Only the invited person can accept a pending request'; END IF;
  IF NEW.status='pending' OR OLD.status IN ('declined','blocked') THEN RAISE EXCEPTION 'This connection is closed'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER guard_connection BEFORE INSERT OR UPDATE ON public.connections FOR EACH ROW EXECUTE FUNCTION public.guard_connection();
CREATE FUNCTION public.is_connected(a uuid,b uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT auth.uid() IN (a,b) AND EXISTS(SELECT 1 FROM public.connections WHERE status='accepted' AND ((requester_id=a AND recipient_id=b) OR (requester_id=b AND recipient_id=a)));
$$;
DROP POLICY IF EXISTS "User skills are viewable by everyone" ON public.user_skills;
REVOKE ALL ON public.user_skills FROM anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.user_skills TO authenticated;
GRANT ALL ON public.user_skills TO service_role;
DROP POLICY IF EXISTS "Users can view profiles of call partners" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles of message partners" ON public.profiles;
CREATE POLICY accepted_contacts ON public.profiles FOR SELECT TO authenticated USING (public.is_connected(auth.uid(),id));
REVOKE ALL ON public.profiles FROM anon;
GRANT SELECT,INSERT,UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO public.profiles(id,full_name) VALUES(NEW.id, left(coalesce(nullif(trim(NEW.raw_user_meta_data->>'full_name'),''),'Member'),100)) ON CONFLICT(id) DO NOTHING;
 RETURN NEW;
END; $$;
CREATE TRIGGER skillswap_create_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
CREATE FUNCTION public.save_profile(p_name text,p_bio text,p_avatar text,p_teach text[],p_learn text[]) RETURNS void LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF length(trim(p_name)) NOT BETWEEN 2 AND 100 OR length(p_bio)>1000 OR cardinality(p_teach)>20 OR cardinality(p_learn)>20 THEN RAISE EXCEPTION 'Check name, bio and skill limits'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(p_teach||p_learn) s WHERE s IS NULL OR length(trim(s)) NOT BETWEEN 1 AND 60) THEN RAISE EXCEPTION 'Skills must contain 1 to 60 characters'; END IF;
 IF p_avatar IS NOT NULL AND p_avatar<>'' AND p_avatar NOT LIKE 'https://%' THEN RAISE EXCEPTION 'Photo URL must use HTTPS'; END IF;
 INSERT INTO public.profiles(id,full_name,bio,avatar_url) VALUES(auth.uid(),trim(p_name),p_bio,nullif(p_avatar,'')) ON CONFLICT(id) DO UPDATE SET full_name=excluded.full_name,bio=excluded.bio,avatar_url=excluded.avatar_url,updated_at=now();
 DELETE FROM public.user_skills WHERE user_id=auth.uid();
 INSERT INTO public.user_skills(user_id,skill_name,skill_type) SELECT auth.uid(),min(trim(s)),'teach' FROM unnest(p_teach) s GROUP BY lower(trim(s));
 INSERT INTO public.user_skills(user_id,skill_name,skill_type) SELECT auth.uid(),min(trim(s)),'learn' FROM unnest(p_learn) s GROUP BY lower(trim(s));
END; $$;
CREATE FUNCTION public.discover_users(p_offset integer DEFAULT 0,p_query text DEFAULT '',p_type text DEFAULT 'all') RETURNS TABLE(id uuid,full_name text,teach_skills text[],learn_skills text[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT p.id, split_part(coalesce(nullif(p.full_name,''),'Member'),' ',1),
 coalesce((SELECT array_agg(s.skill_name ORDER BY s.skill_name) FROM public.user_skills s WHERE s.user_id=p.id AND s.skill_type='teach'),ARRAY[]::text[]),
 coalesce((SELECT array_agg(s.skill_name ORDER BY s.skill_name) FROM public.user_skills s WHERE s.user_id=p.id AND s.skill_type='learn'),ARRAY[]::text[])
 FROM public.profiles p WHERE auth.uid() IS NOT NULL AND p.id<>auth.uid()
 AND NOT EXISTS(SELECT 1 FROM public.connections c WHERE c.status IN ('blocked','declined') AND ((c.requester_id=auth.uid() AND c.recipient_id=p.id) OR(c.recipient_id=auth.uid() AND c.requester_id=p.id)))
 AND EXISTS(SELECT 1 FROM public.user_skills s WHERE s.user_id=p.id AND (p_type='all' OR s.skill_type=p_type) AND s.skill_name ILIKE '%'||left(p_query,60)||'%')
 ORDER BY p.id LIMIT 24 OFFSET greatest(0,least(p_offset,2400));
$$;
REVOKE EXECUTE ON FUNCTION public.get_users_for_matching() FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.discover_users(integer,text,text),public.save_profile(text,text,text,text[],text[]),public.is_connected(uuid,uuid),public.mutual_skills(uuid,uuid),public.guard_connection(),public.skill_similarity(text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.discover_users(integer,text,text),public.save_profile(text,text,text,text[],text[]),public.is_connected(uuid,uuid),public.mutual_skills(uuid,uuid),public.skill_similarity(text,text) TO authenticated;
DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Users can view their own messages" ON public.messages;
DROP POLICY IF EXISTS "Users can update their received messages" ON public.messages;
CREATE POLICY messages_send ON public.messages FOR INSERT TO authenticated WITH CHECK (sender_id=auth.uid() AND public.is_connected(sender_id,receiver_id) AND EXISTS(SELECT 1 FROM public.terms_acceptance WHERE user_id=auth.uid()));
CREATE POLICY messages_read ON public.messages FOR SELECT TO authenticated USING (auth.uid() IN(sender_id,receiver_id) AND public.is_connected(sender_id,receiver_id));
CREATE POLICY messages_receipt ON public.messages FOR UPDATE TO authenticated USING (receiver_id=auth.uid() AND public.is_connected(sender_id,receiver_id)) WITH CHECK (receiver_id=auth.uid() AND public.is_connected(sender_id,receiver_id));
REVOKE ALL ON public.messages FROM anon,authenticated;
GRANT SELECT,INSERT ON public.messages TO authenticated;
GRANT UPDATE(is_read) ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
CREATE FUNCTION public.validate_message() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF length(trim(NEW.content)) NOT BETWEEN 1 AND 2000 OR NEW.sender_id=NEW.receiver_id THEN RAISE EXCEPTION 'Message must contain 1 to 2000 characters'; END IF;
 IF (SELECT count(*) FROM public.messages WHERE sender_id=auth.uid() AND created_at>now()-interval '1 minute')>=30 THEN RAISE EXCEPTION 'Too many messages; wait a minute'; END IF;
 NEW.is_read=false; NEW.created_at=now(); RETURN NEW;
END; $$;
CREATE TRIGGER validate_message BEFORE INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION public.validate_message();
REVOKE EXECUTE ON FUNCTION public.validate_message() FROM PUBLIC,anon,authenticated;
CREATE INDEX messages_conversation_time ON public.messages(sender_id,receiver_id,created_at);
GRANT SELECT,INSERT ON public.terms_acceptance,public.session_reports TO authenticated;
GRANT ALL ON public.terms_acceptance,public.session_reports,public.call_sessions TO service_role;
REVOKE ALL ON public.terms_acceptance,public.session_reports,public.call_sessions FROM anon;
REVOKE INSERT,UPDATE ON public.call_sessions FROM authenticated;
GRANT SELECT ON public.call_sessions TO authenticated;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

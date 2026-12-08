-- Prevent recipients from rewriting message content or participants.
-- Recipients may only mark their own incoming messages as read.
CREATE OR REPLACE FUNCTION public.guard_message_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> OLD.receiver_id THEN
    RAISE EXCEPTION 'Only the message recipient can update a message';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.sender_id IS DISTINCT FROM OLD.sender_id
     OR NEW.receiver_id IS DISTINCT FROM OLD.receiver_id
     OR NEW.content IS DISTINCT FROM OLD.content
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Message content and participants are immutable';
  END IF;

  IF OLD.is_read IS TRUE AND NEW.is_read IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Read receipts cannot be reversed';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_message_update ON public.messages;
CREATE TRIGGER guard_message_update
BEFORE UPDATE ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.guard_message_update();

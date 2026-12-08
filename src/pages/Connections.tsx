import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useConnections } from "@/hooks/useConnections";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, Clock3, Inbox, MessageSquare, X } from "lucide-react";
import { ChatInterface } from "@/components/ChatInterface";
import { TermsModal } from "@/components/TermsModal";

type PublicProfile = { id: string; full_name: string | null; avatar_url: string | null; bio: string | null };

export default function Connections() {
  const { user, loading: authLoading } = useAuth();
  const { connections, isLoading, error, refetch, act } = useConnections();
  const [profiles, setProfiles] = useState<Record<string, PublicProfile>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [chatPartnerId, setChatPartnerId] = useState<string | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [pendingChatId, setPendingChatId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => { if (!authLoading && !user) navigate("/"); }, [authLoading, user, navigate]);

  const incoming = connections.filter((item) => item.recipient_id === user?.id && item.status === "pending");
  const outgoing = connections.filter((item) => item.requester_id === user?.id && item.status === "pending");
  const accepted = connections.filter((item) => item.status === "accepted");
  const relatedIds = useMemo(() => !user ? [] : [...new Set(connections.map((item) => item.requester_id === user.id ? item.recipient_id : item.requester_id))], [connections, user?.id]);

  useEffect(() => {
    let active = true;
    if (!user || relatedIds.length === 0) { setProfiles({}); return; }
    supabase.from("profiles").select("id,full_name,avatar_url,bio").in("id", relatedIds).then(({ data, error: profileError }) => {
      if (!active) return;
      if (profileError) { setActionError("Could not load connection profiles. Please retry."); return; }
      setProfiles(Object.fromEntries((data || []).map((profile) => [profile.id, profile])));
    });
    return () => { active = false; };
  }, [user?.id, relatedIds]);

  if (authLoading || isLoading) return <div className="min-h-screen bg-background"><Navigation /><p className="p-8 text-center text-muted-foreground">Loading your connection requests…</p></div>;
  if (!user) return null;

  const update = async (partnerId: string, status: "accepted" | "declined") => {
    setBusyId(partnerId); setActionError("");
    try { await act(partnerId, status); }
    catch (err) { setActionError(err instanceof Error ? err.message : "Could not update this request."); }
    finally { setBusyId(null); }
  };
  const prepareChat = async (partnerId: string) => {
    setActionError("");
    const { data, error: consentError } = await supabase.from("terms_acceptance").select("id").eq("user_id", user.id).limit(1);
    if (consentError) { setActionError("Could not verify communication consent. Please retry."); return; }
    if (data?.length) setChatPartnerId(partnerId);
    else { setPendingChatId(partnerId); setTermsOpen(true); }
  };
  const personName = (id: string) => profiles[id]?.full_name || "SkillSwap member";
  const personCard = (id: string, description: string, controls?: React.ReactNode) => (
    <Card key={id} className="border-border/70"><CardContent className="flex flex-wrap items-center gap-4 p-4">
      <Avatar><AvatarImage src={profiles[id]?.avatar_url || undefined} /><AvatarFallback>{personName(id).slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
      <div className="min-w-0 flex-1"><p className="font-semibold break-words">{personName(id)}</p><p className="text-sm text-muted-foreground">{description}</p>{profiles[id]?.bio && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{profiles[id].bio}</p>}</div>
      {controls}
    </CardContent></Card>
  );

  return <div className="min-h-screen bg-background"><Navigation /><main className="mx-auto max-w-4xl px-4 py-8">
    <div className="mb-8 flex items-center gap-3"><div className="rounded-xl bg-primary/10 p-3"><Inbox className="h-6 w-6 text-primary" /></div><div><h1 className="text-3xl font-bold">Connections</h1><p className="text-muted-foreground">Manage skill-exchange invitations and your accepted contacts.</p></div></div>
    {(error || actionError) && <div role="alert" className="mb-4 rounded-lg border border-destructive/30 p-3 text-sm">{actionError || "Could not load your requests."} <Button variant="link" onClick={() => { setActionError(""); void refetch(); }}>Retry</Button></div>}
    <section className="mb-8 space-y-3"><h2 className="flex items-center gap-2 text-xl font-semibold"><Inbox className="h-5 w-5" /> Received requests <span className="text-sm text-muted-foreground">({incoming.length})</span></h2>
      {incoming.length ? incoming.map((item) => personCard(item.requester_id, "Wants to exchange skills with you", <div className="flex gap-2"><Button size="sm" disabled={busyId === item.requester_id} onClick={() => void update(item.requester_id, "accepted")}><Check className="mr-1 h-4 w-4" />Accept</Button><Button size="sm" variant="outline" disabled={busyId === item.requester_id} onClick={() => void update(item.requester_id, "declined")}><X className="mr-1 h-4 w-4" />Decline</Button></div>))
      : <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">No new requests. Keep your skills updated to find a good match.</p>}
    </section>
    <section className="mb-8 space-y-3"><h2 className="flex items-center gap-2 text-xl font-semibold"><Clock3 className="h-5 w-5" /> Sent requests <span className="text-sm text-muted-foreground">({outgoing.length})</span></h2>
      {outgoing.length ? outgoing.map((item) => personCard(item.recipient_id, "Waiting for their response")) : <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">You have no pending outgoing requests.</p>}
    </section>
    <section className="space-y-3"><h2 className="flex items-center gap-2 text-xl font-semibold"><MessageSquare className="h-5 w-5" /> Accepted connections <span className="text-sm text-muted-foreground">({accepted.length})</span></h2>
      {accepted.length ? accepted.map((item) => { const partnerId = item.requester_id === user.id ? item.recipient_id : item.requester_id; return personCard(partnerId, "You can now start a conversation", <Button size="sm" onClick={() => void prepareChat(partnerId)}><MessageSquare className="mr-1 h-4 w-4" />Chat</Button>); }) : <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">Accepted contacts will appear here. <Link className="text-primary underline" to="/search">Discover people</Link></p>}
    </section>
  </main>
  <TermsModal open={termsOpen} onClose={() => { setTermsOpen(false); setPendingChatId(null); }} onAccept={() => { setTermsOpen(false); setChatPartnerId(pendingChatId); setPendingChatId(null); }} />
  {chatPartnerId && <ChatInterface open onClose={() => setChatPartnerId(null)} partnerId={chatPartnerId} partnerName={personName(chatPartnerId)} partnerSkills={{ teach: [], learn: [] }} onVideoCall={() => setActionError("Video calling is not available yet. Continue using chat.")} />}
  </div>;
}

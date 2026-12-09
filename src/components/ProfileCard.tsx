import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SkillTag } from "./SkillTag";
import { MessageSquare, Video, User } from "lucide-react";
import { ChatInterface } from "./ChatInterface";
import { VideoCallInterface } from "./VideoCallInterface";
import { TermsModal } from "./TermsModal";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useConnections } from "@/hooks/useConnections";

interface ProfileCardProps {
  user: {
    id: string;
    full_name: string | null;
    bio: string | null;
    teachSkills: string[];
    learnSkills: string[];
    avatar_url?: string | null;
  };
  showMatches?: boolean;
  matchedSkills?: {
    theyTeach: string[];
    theyLearn: string[];
  };
  matchScore?: number;
  matchType?: 'perfect' | 'related';
}

export function ProfileCard({ user, showMatches, matchedSkills, matchScore, matchType }: ProfileCardProps) {
  const { user: currentUser } = useAuth();
  const [showChat, setShowChat] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [pendingAction, setPendingAction] = useState<'chat'|'video'|'request'>('chat');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { connections, act, isLoading, error: connectionError } = useConnections();
  const connection = connections.find(c => c.requester_id === user.id || c.recipient_id === user.id);
  const { full_name, bio, avatar_url, teachSkills, learnSkills } = user;
  const runAction = async (action: 'request'|'accepted'|'declined'|'blocked') => {
    setBusy(true); setError('');
    try { await act(user.id, action); } catch (err) { setError(err instanceof Error ? err.message : 'Could not update connection. Please retry.'); }
    finally { setBusy(false); }
  };
  const enter = async (action: 'chat'|'video'|'request') => {
    if (!currentUser) return;
    // A connection invitation is not a chat session. Do not gate it behind
    // communication terms; those are checked when the user starts chat/video.
    if (action === 'request') { await runAction('request'); return; }
    setPendingAction(action); setError(''); setBusy(true);
    const { data, error } = await supabase.from('terms_acceptance').select('id').eq('user_id',currentUser.id).limit(1);
    setBusy(false);
    if (error) { setError('Could not check consent. Please retry.'); return; }
    if (!data?.length) { setShowTerms(true); return; }
    if (action === 'request') await runAction('request');
    else if (action === 'video') setShowVideo(true);
    else setShowChat(true);
  };
  const handleTermsAccept = () => {
    setShowTerms(false);
    if (pendingAction === 'request') void runAction('request');
    else if (pendingAction === 'video') setShowVideo(true);
    else setShowChat(true);
  };

  return (
    <>
      <Card className="bg-card border-primary/10 hover:shadow-lg transition-all duration-300 hover:border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 shrink-0 bg-card-accent rounded-full flex items-center justify-center border-2 border-primary/20">
              {avatar_url ? (
                <img 
                  src={avatar_url} 
                  alt={full_name || 'User'}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-foreground mb-1 break-words">{full_name}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{bio}</p>
              
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Can Teach
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(showMatches ? matchedSkills?.theyTeach || [] : teachSkills.slice(0, 3)).map((skill) => (
                      <SkillTag key={skill} skill={skill} variant="teach" size="sm" />
                    ))}
                    {!showMatches && teachSkills.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{teachSkills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Wants to Learn
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(showMatches ? matchedSkills?.theyLearn || [] : learnSkills.slice(0, 3)).map((skill) => (
                      <SkillTag key={skill} skill={skill} variant="learn" size="sm" />
                    ))}
                    {!showMatches && learnSkills.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{learnSkills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {showMatches && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium text-foreground">
                    {matchType === 'perfect' ? '✨ Perfect Match' : '🔗 Related Skills'}
                  </div>
                  <div className="px-2 py-1 bg-primary/10 rounded-full">
                    <span className="text-xs font-semibold text-foreground">
                      {matchScore}% Match
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {!connection && <Button disabled={busy || isLoading || !!connectionError} onClick={() => void enter('request')}>{busy ? 'Connecting…' : 'Request connection'}</Button>}
                {connection?.status === 'pending' && <p className="text-sm text-muted-foreground">Connection request pending</p>}
                {connection?.status === 'accepted' && <>
                  <Button disabled={busy} onClick={() => void enter('chat')}><MessageSquare className="w-4 h-4"/>Chat</Button>
                  <Button variant="outline" disabled={busy} onClick={() => void enter('video')}><Video className="w-4 h-4"/>Video availability</Button>
                  <Button variant="ghost" disabled={busy} onClick={() => void runAction('declined')}>Unmatch</Button>
                  <Button variant="ghost" disabled={busy} onClick={() => void runAction('blocked')}>Block</Button>
                </>}
                {connection && ['declined','blocked'].includes(connection.status) && <p className="text-muted-foreground">Connection closed</p>}
              </div>
              {(error || connectionError) && <p role="alert" className="text-sm text-destructive mt-2">{error || 'Could not load connection status.'}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {showChat && (
        <ChatInterface
          open={showChat}
          onClose={() => setShowChat(false)}
          partnerId={user.id}
          partnerName={user.full_name || 'Anonymous User'}
          partnerSkills={{
            teach: user.teachSkills,
            learn: user.learnSkills,
          }}
          onVideoCall={() => {
            setShowChat(false);
            setShowVideo(true);
          }}
        />
      )}

      {showVideo && (
        <VideoCallInterface
          open={showVideo}
          onClose={() => setShowVideo(false)}
          partnerId={user.id}
          partnerName={user.full_name || 'Anonymous User'}
          partnerSkills={{
            teach: user.teachSkills,
            learn: user.learnSkills,
          }}
        />
      )}

      {showTerms && (
        <TermsModal
          open={showTerms}
          onClose={() => setShowTerms(false)}
          onAccept={handleTermsAccept}
        />
      )}
    </>
  );
}

import { useState, useEffect } from "react";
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
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const { full_name, bio, avatar_url, teachSkills, learnSkills } = user;

  useEffect(() => {
    checkTermsAcceptance();
  }, [currentUser]);

  const checkTermsAcceptance = async () => {
    if (!currentUser) return;

    const { data } = await supabase
      .from('terms_acceptance')
      .select('*')
      .eq('user_id', currentUser.id)
      .single();

    setHasAcceptedTerms(!!data);
  };

  const handleChatClick = () => {
    if (!hasAcceptedTerms) {
      setShowTerms(true);
    } else {
      setShowChat(true);
    }
  };

  const handleVideoClick = () => {
    if (!hasAcceptedTerms) {
      setShowTerms(true);
    } else {
      setShowVideo(true);
    }
  };

  const handleTermsAccept = () => {
    setHasAcceptedTerms(true);
    setShowTerms(false);
    setShowChat(true);
  };

  return (
    <>
      <Card className="bg-card border-primary/10 hover:shadow-lg transition-all duration-300 hover:border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-card-accent rounded-full flex items-center justify-center border-2 border-primary/20">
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
              <h3 className="font-semibold text-lg text-foreground mb-1">{full_name}</h3>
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
                    <span className="text-xs font-semibold text-primary">
                      {matchScore}% Match
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  onClick={handleChatClick}
                  className="flex-1 bg-accent hover:bg-accent/90 text-foreground"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Chat
                </Button>
                <Button
                  onClick={handleVideoClick}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  <Video className="w-4 h-4 mr-2" />
                  Video Call
                </Button>
              </div>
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
          onAccept={handleTermsAccept}
        />
      )}
    </>
  );
}

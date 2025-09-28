import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SkillTag } from "./SkillTag";
import { MessageCircle, User } from "lucide-react";

export interface UserProfile {
  id: string;
  name: string;
  bio: string;
  profilePicture?: string;
  teachSkills: string[];
  learnSkills: string[];
}

interface ProfileCardProps {
  profile: UserProfile;
  showMatchInfo?: boolean;
  compact?: boolean;
}

export function ProfileCard({ profile, showMatchInfo = false, compact = false }: ProfileCardProps) {
  const { name, bio, profilePicture, teachSkills, learnSkills } = profile;

  return (
    <Card className="bg-card border-primary/10 hover:shadow-lg transition-all duration-300 hover:border-primary/20">
      <CardContent className={cn(
        "p-6",
        compact && "p-4"
      )}>
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-card-accent rounded-full flex items-center justify-center border-2 border-primary/20">
            {profilePicture ? (
              <img 
                src={profilePicture} 
                alt={name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-foreground mb-1">{name}</h3>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{bio}</p>
            
            {!compact && (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Can Teach
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {teachSkills.slice(0, 3).map((skill) => (
                      <SkillTag key={skill} skill={skill} variant="teach" size="sm" />
                    ))}
                    {teachSkills.length > 3 && (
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
                    {learnSkills.slice(0, 3).map((skill) => (
                      <SkillTag key={skill} skill={skill} variant="learn" size="sm" />
                    ))}
                    {learnSkills.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{learnSkills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {showMatchInfo && (
          <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              <span className="text-primary font-medium">2 skills</span> in common
            </div>
            <Button variant="default" size="sm">
              <MessageCircle className="w-4 h-4" />
              Connect
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function cn(...classes: (string | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
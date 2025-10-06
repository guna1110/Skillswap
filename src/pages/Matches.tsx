import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { ProfileCard } from "@/components/ProfileCard";
import { useAuth } from "@/contexts/AuthContext";
import { useMatches } from "@/hooks/useMatches";

export default function Matches() {
  const { user, loading: authLoading } = useAuth();
  const { matches, loading } = useMatches();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Finding your matches...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Your Skill Matches</h1>
        
        {matches.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-muted-foreground mb-4">No matches found yet</h2>
            <p className="text-muted-foreground mb-6">
              Add more skills to your profile to find more matches!<br />
              Remember: you need both skills to teach AND skills to learn to get matches.
            </p>
            <button 
              onClick={() => navigate('/profile')}
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              Update My Profile
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <ProfileCard
                key={match.id}
                user={{
                  id: match.id,
                  full_name: match.full_name || 'Anonymous User',
                  bio: match.bio || '',
                  teachSkills: match.teachSkills,
                  learnSkills: match.learnSkills,
                  avatar_url: match.avatar_url || null
                }}
                showMatches={true}
                matchedSkills={{
                  theyTeach: match.matchedSkills.theyTeach,
                  theyLearn: match.matchedSkills.theyLearn
                }}
                matchScore={match.matchScore}
                matchType={match.matchType}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
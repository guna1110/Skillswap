import { Navigation } from "@/components/Navigation";
import { ProfileCard } from "@/components/ProfileCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { currentUser, mockUsers, findMatches } from "@/data/mockData";
import { Heart, Users, Sparkles } from "lucide-react";

export default function Matches() {
  const matches = findMatches(currentUser, mockUsers);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">My Matches</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            These are people who can teach what you want to learn, and want to learn what you can teach!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-primary">{matches.length}</div>
              <div className="text-sm text-muted-foreground">Perfect Matches</div>
            </CardContent>
          </Card>
          
          <Card className="bg-accent/5 border-accent/20">
            <CardContent className="p-6 text-center">
              <Sparkles className="w-8 h-8 text-accent-foreground mx-auto mb-2" />
              <div className="text-2xl font-bold text-accent-foreground">12</div>
              <div className="text-sm text-muted-foreground">Skills in Common</div>
            </CardContent>
          </Card>
          
          <Card className="bg-card-accent border-primary/10">
            <CardContent className="p-6 text-center">
              <Heart className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">85%</div>
              <div className="text-sm text-muted-foreground">Match Success Rate</div>
            </CardContent>
          </Card>
        </div>

        {matches.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">
                Found {matches.length} perfect match{matches.length !== 1 ? 'es' : ''} for you
              </h2>
              <Button variant="outline" size="sm">
                Refine Matches
              </Button>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-6">
              {matches.map((match) => (
                <ProfileCard
                  key={match.id}
                  profile={match}
                  showMatchInfo={true}
                />
              ))}
            </div>
          </>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No matches yet
              </h3>
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                Add more skills to your profile or check back later as more people join the community!
              </p>
              <Button variant="default">
                Update My Profile
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Tips Section */}
        {matches.length > 0 && (
          <Card className="mt-12 bg-card-accent/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Tips for Great Connections
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">Starting Conversations:</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• Mention specific skills you're excited to learn</li>
                    <li>• Share your teaching style or approach</li>
                    <li>• Suggest a casual meet-up or video call</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">Making It Work:</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• Set clear expectations and schedules</li>
                    <li>• Be patient and encouraging with each other</li>
                    <li>• Celebrate progress and milestones together</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Navigation } from "@/components/Navigation";
import { SkillTag } from "@/components/SkillTag";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit2, Save, User } from "lucide-react";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [localProfile, setLocalProfile] = useState({
    full_name: "",
    bio: "",
    avatar_url: "",
    teachSkills: [] as string[],
    learnSkills: [] as string[]
  });
  const [newTeachSkill, setNewTeachSkill] = useState("");
  const [newLearnSkill, setNewLearnSkill] = useState("");
  
  const { user, loading: authLoading } = useAuth();
  const { profile, loading, saving, error, refetch, updateProfile } = useProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setLocalProfile({
        full_name: profile.full_name || "",
        bio: profile.bio || "",
        avatar_url: profile.avatar_url || "",
        teachSkills: [...profile.teachSkills],
        learnSkills: [...profile.learnSkills]
      });
    }
  }, [profile]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const addTeachSkill = () => {
    if (newTeachSkill.trim() && !localProfile.teachSkills.some(s => s.toLowerCase() === newTeachSkill.trim().toLowerCase())) {
      setLocalProfile(prev => ({
        ...prev,
        teachSkills: [...prev.teachSkills, newTeachSkill.trim()]
      }));
      setNewTeachSkill("");
    }
  };

  const addLearnSkill = () => {
    if (newLearnSkill.trim() && !localProfile.learnSkills.some(s => s.toLowerCase() === newLearnSkill.trim().toLowerCase())) {
      setLocalProfile(prev => ({
        ...prev,
        learnSkills: [...prev.learnSkills, newLearnSkill.trim()]
      }));
      setNewLearnSkill("");
    }
  };

  const removeSkill = (skill: string, type: "teach" | "learn") => {
    setLocalProfile(prev => ({
      ...prev,
      [type === "teach" ? "teachSkills" : "learnSkills"]: 
        prev[type === "teach" ? "teachSkills" : "learnSkills"].filter(s => s !== skill)
    }));
  };

  const handleSave = async () => {
    if (await updateProfile(localProfile)) setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {error && <p role="alert" className="text-destructive mb-4">{error} <Button variant="link" onClick={refetch}>Reload</Button></p>}
        <div className="flex flex-wrap gap-3 items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </Button>
          ) : (
            <Button onClick={handleSave} variant="default" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          )}
        </div>

        <div className="grid gap-8">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-card-accent rounded-full flex items-center justify-center border-2 border-primary/20">
                  {localProfile.avatar_url ? <img src={localProfile.avatar_url} alt="Your profile" className="w-full h-full rounded-full object-cover"/> : <User className="w-12 h-12 text-muted-foreground" />}
                </div>
                {isEditing && (
                  <div className="min-w-0"><Label htmlFor="photo-url">Photo URL (HTTPS)</Label><Input id="photo-url" type="url" value={localProfile.avatar_url} onChange={e => setLocalProfile(prev => ({...prev,avatar_url:e.target.value}))}/></div>
                )}
              </div>
              
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={localProfile.full_name}
                      onChange={(e) => setLocalProfile(prev => ({...prev, full_name: e.target.value}))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-medium mt-1">{localProfile.full_name || 'No name set'}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={localProfile.bio}
                      onChange={(e) => setLocalProfile(prev => ({...prev, bio: e.target.value}))}
                      className="mt-1 min-h-[100px]"
                      placeholder="Tell others about yourself..."
                    />
                  ) : (
                    <p className="text-muted-foreground mt-1">{localProfile.bio || 'No bio yet'}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills I Can Teach */}
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Skills I Can Teach</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {localProfile.teachSkills.map((skill) => (
                  <SkillTag
                    key={skill}
                    skill={skill}
                    variant="teach"
                    removable={isEditing}
                    onRemove={() => removeSkill(skill, "teach")}
                  />
                ))}
              </div>
              
              {isEditing && (
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label htmlFor="new-teach-skill">Add Teaching Skill</Label>
                    <Input
                      id="new-teach-skill"
                      value={newTeachSkill}
                      onChange={(e) => setNewTeachSkill(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addTeachSkill();
                        }
                      }}
                      placeholder="e.g., JavaScript, Photography, Cooking..."
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={addTeachSkill}
                    variant="outline"
                    size="sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills I Want to Learn */}
          <Card>
            <CardHeader>
              <CardTitle className="text-accent-foreground">Skills I Want to Learn</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {localProfile.learnSkills.map((skill) => (
                  <SkillTag
                    key={skill}
                    skill={skill}
                    variant="learn"
                    removable={isEditing}
                    onRemove={() => removeSkill(skill, "learn")}
                  />
                ))}
              </div>
              
              {isEditing && (
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label htmlFor="new-learn-skill">Add Learning Interest</Label>
                    <Input
                      id="new-learn-skill"
                      value={newLearnSkill}
                      onChange={(e) => setNewLearnSkill(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addLearnSkill();
                        }
                      }}
                      placeholder="e.g., Spanish, Guitar, Yoga..."
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={addLearnSkill}
                    variant="outline"
                    size="sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
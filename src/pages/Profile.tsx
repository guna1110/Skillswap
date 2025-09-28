import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Navigation } from "@/components/Navigation";
import { SkillTag } from "@/components/SkillTag";
import { currentUser, allSkills } from "@/data/mockData";
import { Plus, Edit2, Save, User } from "lucide-react";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(currentUser);
  const [newSkill, setNewSkill] = useState("");
  const [skillType, setSkillType] = useState<"teach" | "learn">("teach");

  const addSkill = () => {
    if (newSkill.trim()) {
      if (skillType === "teach" && !profile.teachSkills.includes(newSkill)) {
        setProfile(prev => ({
          ...prev,
          teachSkills: [...prev.teachSkills, newSkill.trim()]
        }));
      } else if (skillType === "learn" && !profile.learnSkills.includes(newSkill)) {
        setProfile(prev => ({
          ...prev,
          learnSkills: [...prev.learnSkills, newSkill.trim()]
        }));
      }
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string, type: "teach" | "learn") => {
    setProfile(prev => ({
      ...prev,
      [type === "teach" ? "teachSkills" : "learnSkills"]: 
        prev[type === "teach" ? "teachSkills" : "learnSkills"].filter(s => s !== skill)
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
    // In a real app, this would save to the backend
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </Button>
          ) : (
            <Button onClick={handleSave} variant="default">
              <Save className="w-4 h-4" />
              Save Changes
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
                  <User className="w-12 h-12 text-muted-foreground" />
                </div>
                {isEditing && (
                  <Button variant="outline" size="sm">
                    Upload Photo
                  </Button>
                )}
              </div>
              
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile(prev => ({...prev, name: e.target.value}))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-medium mt-1">{profile.name}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => setProfile(prev => ({...prev, bio: e.target.value}))}
                      className="mt-1 min-h-[100px]"
                      placeholder="Tell others about yourself..."
                    />
                  ) : (
                    <p className="text-muted-foreground mt-1">{profile.bio}</p>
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
                {profile.teachSkills.map((skill) => (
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
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          setSkillType("teach");
                          addSkill();
                        }
                      }}
                      placeholder="e.g., JavaScript, Photography, Cooking..."
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={() => {
                      setSkillType("teach");
                      addSkill();
                    }}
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
                {profile.learnSkills.map((skill) => (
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
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          setSkillType("learn");
                          addSkill();
                        }
                      }}
                      placeholder="e.g., Spanish, Guitar, Yoga..."
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={() => {
                      setSkillType("learn");
                      addSkill();
                    }}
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
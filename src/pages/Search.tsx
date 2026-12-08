import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { ProfileCard } from "@/components/ProfileCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSearch } from "@/hooks/useSearch";
import { useAuth } from "@/contexts/AuthContext";
import { Search as SearchIcon, Filter, Users, BookOpen, Heart } from "lucide-react";

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "teach" | "learn">("all");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  
  const { user, loading: authLoading } = useAuth();
  const { users, loading, error, refetch, page, setPage, hasMore, allSkills } = useSearch(searchQuery, selectedFilter);
  const navigate = useNavigate();

  // Move useMemo BEFORE any conditional returns
  // Move useMemo BEFORE any conditional returns
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Text search in name, bio, or skills
      const searchLower = searchQuery.trim().toLowerCase();
      const matchesSearch = !searchQuery || 
        user.full_name?.toLowerCase().includes(searchLower) ||
        user.bio?.toLowerCase().includes(searchLower) ||
        user.teachSkills.some(skill => skill.toLowerCase().includes(searchLower)) ||
        user.learnSkills.some(skill => skill.toLowerCase().includes(searchLower));

      // Filter by skill type
      let matchesFilter = true;
      if (selectedFilter === "teach") {
        matchesFilter = user.teachSkills.some(skill => 
          skill.toLowerCase().includes(searchLower) || selectedSkills.includes(skill)
        );
      } else if (selectedFilter === "learn") {
        matchesFilter = user.learnSkills.some(skill => 
          skill.toLowerCase().includes(searchLower) || selectedSkills.includes(skill)
        );
      }

      // Filter by selected skills
      const matchesSelectedSkills = selectedSkills.length === 0 || 
        selectedSkills.some(skill => 
          user.teachSkills.includes(skill) || user.learnSkills.includes(skill)
        );

      return matchesSearch && matchesFilter && matchesSelectedSkills;
    });
  }, [searchQuery, selectedFilter, selectedSkills, users]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedFilter("all");
    setSelectedSkills([]);
  };

  // NOW handle redirects and loading states AFTER all hooks
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <Heart className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading people...</p>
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
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && <p role="alert">{error} <Button onClick={refetch}>Retry</Button></p>}
        <div className="flex gap-2 mb-4"><Button variant="outline" disabled={page===0} onClick={()=>setPage(page-1)}>Previous</Button><Button variant="outline" disabled={!hasMore} onClick={()=>setPage(page+1)}>Next people</Button></div>
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
              <SearchIcon className="w-5 h-5 text-accent-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Discover People</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Find amazing people to learn from and teach in our community
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  aria-label="Search skills"
                  placeholder="Search skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={selectedFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("all")}
                >
                  <Users className="w-4 h-4" />
                  All People
                </Button>
                <Button
                  variant={selectedFilter === "teach" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("teach")}
                >
                  <BookOpen className="w-4 h-4" />
                  Can Teach
                </Button>
                <Button
                  variant={selectedFilter === "learn" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("learn")}
                >
                  <Filter className="w-4 h-4" />
                  Want to Learn
                </Button>
                {(selectedSkills.length > 0 || searchQuery || selectedFilter !== "all") && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
              </div>

              {/* Popular Skills Filter */}
              {allSkills.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Popular Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {allSkills.slice(0, 12).map((skill) => (
                      <Button size="sm"
                        key={skill}
                        variant={selectedSkills.includes(skill) ? "default" : "outline"}
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                        onClick={() => toggleSkill(skill)}
                      >
                        {skill}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {selectedSkills.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Selected Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedSkills.map((skill) => (
                      <Button size="sm" 
                        key={skill} 
                        variant="default"
                        className="cursor-pointer"
                        onClick={() => toggleSkill(skill)}
                      >
                        {skill} ×
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-foreground">
            {filteredUsers.length} {filteredUsers.length === 1 ? 'person' : 'people'} found
          </h2>
        </div>

        {filteredUsers.length > 0 ? (
          <div className="grid lg:grid-cols-2 gap-6">
            {filteredUsers.map((user) => (
              <ProfileCard
                key={user.id}
                user={user}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <SearchIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {users.length === 0 ? "No users found" : "No results found"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {users.length === 0 
                  ? "Be the first to create a profile and add your skills!" 
                  : "Try adjusting your search terms or filters to find more people."
                }
              </p>
              {users.length > 0 && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
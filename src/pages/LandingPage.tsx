import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Users, BookOpen, Heart, Star, User } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { AuthModal } from "@/components/AuthModal";
import { useAuth } from "@/contexts/AuthContext";
import heroImage from "@/assets/hero-image.jpg";

export default function LandingPage() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/profile');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-background to-card-accent py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                  Skill Swap
                </h1>
                <p className="text-2xl lg:text-3xl text-primary font-medium">
                  "Teach what you know. Learn what you love."
                </p>
                <p className="text-lg text-muted-foreground max-w-lg">
                  Connect with amazing people in your community. Share your skills, 
                  discover new passions, and grow together in our supportive learning network.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  variant="hero" 
                  size="lg" 
                  onClick={() => setAuthModalOpen(true)}
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  onClick={() => setAuthModalOpen(true)}
                >
                  Sign In
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src={heroImage} 
                alt="People sharing skills and learning together"
                className="rounded-2xl shadow-2xl w-full h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent rounded-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Join a community where everyone teaches and everyone learns. 
              Find your perfect skill-swap partner in three simple steps.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-primary/10 hover:border-primary/20 transition-all duration-300">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Create Your Profile</h3>
                <p className="text-muted-foreground">
                  Share what you can teach and what you'd love to learn. 
                  Let your personality shine through your bio and skills.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-primary/10 hover:border-primary/20 transition-all duration-300">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Heart className="w-8 h-8 text-accent-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Get Matched</h3>
                <p className="text-muted-foreground">
                  Our smart matching finds people who can teach what you want to learn, 
                  and want to learn what you can teach.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-primary/10 hover:border-primary/20 transition-all duration-300">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Start Learning</h3>
                <p className="text-muted-foreground">
                  Connect with your matches and begin your skill-swapping journey. 
                  Learn, teach, and grow together.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-card-accent/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">500+</div>
              <div className="text-muted-foreground">Active Learners</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">1,200+</div>
              <div className="text-muted-foreground">Skills Shared</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">250+</div>
              <div className="text-muted-foreground">Successful Swaps</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl font-bold text-foreground">
            Ready to Start Your Learning Journey?
          </h2>
          <p className="text-xl text-muted-foreground">
            Join our community of passionate learners and teachers. 
            Your next favorite skill is just a swap away.
          </p>
          <Button 
            variant="hero" 
            size="lg" 
            onClick={() => setAuthModalOpen(true)}
          >
            Join Skill Swap Today
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>
      
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}
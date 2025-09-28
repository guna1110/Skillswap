import { Button } from "@/components/ui/button";
import { Search, User, Users, Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function Navigation() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">SS</span>
            </div>
            <span className="font-bold text-xl text-foreground">Skill Swap</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
              isActive('/') ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}>
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <Link to="/matches" className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
              isActive('/matches') ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}>
              <Users className="w-4 h-4" />
              <span>Matches</span>
            </Link>
            <Link to="/search" className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
              isActive('/search') ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}>
              <Search className="w-4 h-4" />
              <span>Search</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/profile">
              <Button variant="outline" size="sm">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </Link>
            <Button variant="ghost" size="sm">
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
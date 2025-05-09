
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import UserProfile from "@/components/UserProfile";

interface NavbarProps {
  onLoginClick: () => void;
}

const Navbar = ({ onLoginClick }: NavbarProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  return (
    <header className="w-full border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/" className="text-xl font-semibold">SlideMaker</Link>
          
          <nav className="hidden md:flex ml-10 space-x-6">
            <Link to="/#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link to="/#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
            {user && (
              <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                Dashboard
              </Link>
            )}
          </nav>
        </div>
        
        <div className="flex items-center space-x-3">
          {user ? (
            <>
              <Button variant="outline" onClick={() => navigate("/editor")}>
                New Presentation
              </Button>
              <Button onClick={() => navigate("/dashboard")}>
                Dashboard
              </Button>
              <UserProfile />
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onLoginClick}>Sign In</Button>
              <Button onClick={onLoginClick}>Get Started</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

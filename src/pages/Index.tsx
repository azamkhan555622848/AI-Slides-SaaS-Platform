
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Github, Files, Presentation, Settings, BookOpen } from "lucide-react";
import { loadPresentations } from "@/services/exportService";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import Pricing from "@/components/landing/Pricing";
import Footer from "@/components/landing/Footer";
import LoginModal from "@/components/landing/LoginModal";
import Navbar from "@/components/landing/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [presentations] = useState(() => loadPresentations());
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Handle auth redirects and hash params
  useEffect(() => {
    const handleAuthRedirect = async () => {
      // Check if we're returning from an OAuth redirect
      const { data, error } = await supabase.auth.getSession();
      
      if (data?.session && !error) {
        toast({
          title: "Login Successful",
          description: "You have been successfully logged in!"
        });
        navigate("/editor");
      }
    };

    handleAuthRedirect();
  }, [navigate, toast]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onLoginClick={() => setIsLoginOpen(true)} />
      
      <main className="flex-grow">
        <Hero />
        <Features />
        <Pricing />
      </main>
      
      <Footer />
      
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </div>
  );
};

export default Index;

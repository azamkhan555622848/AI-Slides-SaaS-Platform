
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Presentation, ArrowRight } from "lucide-react";

const Hero = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center space-y-6 mb-12">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Create Stunning Presentations with 
            <span className="text-primary"> AI</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Transform your ideas into professional presentations in minutes. Just describe what you want, 
            and our AI will generate beautiful slides for you.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
            <Button size="lg" asChild>
              <Link to="/editor" className="gap-2">
                Start Creating
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#features">
                Learn More
              </a>
            </Button>
          </div>
        </div>
        
        <div className="relative rounded-xl overflow-hidden shadow-2xl border border-border">
          <img 
            src="/lovable-uploads/13d57f0c-6f55-409a-ad6f-8a516d3e18e9.png" 
            alt="AI Slide Builder Interface" 
            className="w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

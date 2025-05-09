
import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

// Sample templates - in a real app, these could come from an API or database
const templates = [
  {
    id: "1",
    title: "Business Pitch",
    description: "Perfect for startup presentations and business proposals",
    slides: 8,
    image: "/placeholder.svg",
    premium: false
  },
  {
    id: "2",
    title: "Educational Lecture",
    description: "Designed for classroom presentations and online courses",
    slides: 12,
    image: "/placeholder.svg",
    premium: false
  },
  {
    id: "3",
    title: "Marketing Strategy",
    description: "Present your marketing plan with this professional template",
    slides: 10,
    image: "/placeholder.svg",
    premium: true
  },
  {
    id: "4",
    title: "Portfolio Showcase",
    description: "Showcase your work with this elegant portfolio template",
    slides: 6,
    image: "/placeholder.svg",
    premium: true
  }
];

const PresentationTemplates = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profile } = useAuth();
  const isPremium = profile?.subscription === "premium" || profile?.subscription === "enterprise";

  const handleUseTemplate = (templateId: string, isPremiumTemplate: boolean) => {
    if (isPremiumTemplate && !isPremium) {
      toast({
        title: "Premium Template",
        description: "Upgrade to premium to use this template",
        variant: "destructive"
      });
      return;
    }

    // In a real app, this would load the template and create a new presentation
    toast({
      title: "Template Selected",
      description: "Creating new presentation from template",
    });
    
    // Navigate to editor with template parameter
    navigate(`/editor?template=${templateId}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Presentation Templates</CardTitle>
        <CardDescription>Start with a professionally designed template</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {templates.map((template) => (
            <Card key={template.id} className="overflow-hidden">
              <div 
                className="h-32 bg-muted bg-center bg-cover" 
                style={{ backgroundImage: `url(${template.image})` }}
              >
                {template.premium && (
                  <div className="bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-br-md inline-block">
                    Premium
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-1">{template.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{template.slides} slides</span>
                  <Button 
                    size="sm" 
                    onClick={() => handleUseTemplate(template.id, template.premium)}
                    variant={template.premium && !isPremium ? "outline" : "default"}
                  >
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PresentationTemplates;

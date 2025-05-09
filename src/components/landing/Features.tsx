
import React from "react";
import { 
  Files, 
  Settings, 
  BookOpen, 
  Presentation 
} from "lucide-react";

const featuresList = [
  {
    title: "AI-Powered Content Generation",
    description: "Let our advanced AI generate comprehensive slide content based on your simple prompts and ideas.",
    icon: <Presentation className="h-10 w-10 text-primary" />,
  },
  {
    title: "Professional Templates",
    description: "Choose from dozens of professionally designed templates to make your presentations stand out.",
    icon: <Files className="h-10 w-10 text-primary" />,
  },
  {
    title: "Smart Formatting",
    description: "Our AI automatically formats your content with optimal layouts, fonts, and color schemes.",
    icon: <Settings className="h-10 w-10 text-primary" />,
  },
  {
    title: "Knowledge Integration",
    description: "Include up-to-date information and data from credible sources automatically in your slides.",
    icon: <BookOpen className="h-10 w-10 text-primary" />,
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Powerful Features</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our AI-powered platform makes creating professional presentations faster and easier than ever before.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featuresList.map((feature, index) => (
            <div key={index} className="bg-background p-8 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold mb-4">How It Works</h3>
          <div className="flex flex-col md:flex-row justify-center gap-8 mt-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg mb-4">1</div>
              <h4 className="text-lg font-semibold mb-2">Describe Your Idea</h4>
              <p className="text-muted-foreground">Tell us what your presentation should be about</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg mb-4">2</div>
              <h4 className="text-lg font-semibold mb-2">AI Generates Slides</h4>
              <p className="text-muted-foreground">Our AI creates comprehensive slides based on your input</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg mb-4">3</div>
              <h4 className="text-lg font-semibold mb-2">Edit & Refine</h4>
              <p className="text-muted-foreground">Customize and perfect your presentation</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;

import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import EditorLayout from "@/components/editor/EditorLayout";
import { SlideProvider, useSlideContext } from "@/contexts/SlideContext";
import { v4 as uuidv4 } from "uuid";

// Sample initial data for the editor
const initialData = {
  user: {
    id: "1",
    name: "Demo User",
    email: "demo@example.com",
    subscription: "free"
  },
  presentationTitle: "AI Slide Builder Demo",
  presentationId: uuidv4(),
  slides: [
    {
      id: "slide1",
      title: "Introduction",
      code: `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; box-sizing: border-box;">
  <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">AI Slide Builder</h1>
  <p style="font-size: 1.2rem; text-align: center; max-width: 80%;">Create beautiful presentations with AI assistance. Just describe what you want, and we'll generate the slides for you.</p>
</div>
      `,
      html: `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; box-sizing: border-box;">
  <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">AI Slide Builder</h1>
  <p style="font-size: 1.2rem; text-align: center; max-width: 80%;">Create beautiful presentations with AI assistance. Just describe what you want, and we'll generate the slides for you.</p>
</div>
      `,
      order: 0
    },
    {
      id: "slide2",
      title: "Features",
      code: `
<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem; color: #764ba2;">Key Features</h2>
  <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
    <li>AI-powered slide generation</li>
    <li>HTML and CSS editing capabilities</li>
    <li>Live preview as you type</li>
    <li>Save and share your presentations</li>
  </ul>
</div>
      `,
      html: `
<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem; color: #764ba2;">Key Features</h2>
  <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
    <li>AI-powered slide generation</li>
    <li>HTML and CSS editing capabilities</li>
    <li>Live preview as you type</li>
    <li>Save and share your presentations</li>
  </ul>
</div>
      `,
      order: 1
    }
  ],
  messages: [
    {
      id: "msg1",
      content: "Welcome to AI Slide Builder! How can I help you create your presentation today?",
      role: "assistant",
      timestamp: new Date()
    }
  ],
  currentSlideId: "slide1",
  currentTheme: {
    id: "default",
    name: "Default",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#764ba2",
      secondary: "#667eea"
    },
    fonts: {
      heading: "system-ui, -apple-system, sans-serif",
      body: "system-ui, -apple-system, sans-serif"
    }
  },
  savedPresentations: []
};

const EditorPage = () => {
  const { id } = useParams();
  
  // Load presentation data based on ID (would come from API/database in production)
  useEffect(() => {
    if (id) {
      console.log(`Loading presentation with ID: ${id}`);
      // In a real app, we would fetch the presentation data here
    }
  }, [id]);

  return (
    <SlideProvider initialData={{
      slides: initialData.slides,
      currentSlideId: initialData.currentSlideId,
      currentTheme: initialData.currentTheme
    }}>
      <SidebarProvider>
        <div className="w-full h-screen">
          <EditorLayout />
        </div>
      </SidebarProvider>
    </SlideProvider>
  );
};

export default EditorPage;

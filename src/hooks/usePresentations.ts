import { useToast } from '@/hooks/use-toast';
import { useSlideContext } from '@/contexts/SlideContext';
import { savePresentation, updatePresentation, getPresentation } from '@/services/presentationService';
import { useState } from 'react';
import { Theme, Slide } from '@/types';
import { nanoid } from 'nanoid';

// Check if we're in development mode
const isDev = import.meta.env.MODE === 'development';

export function usePresentations() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  // Get the SlideContext to update presentationId
  const { slides, currentTheme, presentationId, setPresentationId } = useSlideContext();

  const handleSavePresentation = async (title: string) => {
    try {
      setIsLoading(true);
      
      if (!currentTheme) {
        throw new Error("No theme selected");
      }
      
      // Use development mock if authentication is not set up
      if (isDev) {
        console.log("[DEV MODE] Using mock presentation save");
        // Create a mock presentation ID
        const mockId = nanoid();
        // Update the presentationId in the context
        setPresentationId(mockId);
        
        toast({
          title: "Presentation Saved (Dev Mode)",
          description: `${title} has been mock-saved successfully with ID: ${mockId}`,
        });
        
        return {
          id: mockId,
          title,
          slides,
          theme: currentTheme,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      // Real implementation for production
      const result = await savePresentation(title, slides, currentTheme);
      
      if (result && result.id) {
        // Update the presentationId in the context
        setPresentationId(result.id);
        
        toast({
          title: "Presentation Saved",
          description: `${title} has been saved successfully.`,
        });
        
        return result;
      }
    } catch (error) {
      console.error("Error saving presentation:", error);
      
      // In development, fall back to mock implementation if auth error
      if (isDev && error instanceof Error && error.message.includes("not authenticated")) {
        console.log("[DEV MODE] Falling back to mock save due to auth error");
        const mockId = nanoid();
        setPresentationId(mockId);
        
        toast({
          title: "Presentation Saved (Dev Mode)",
          description: `${title} has been mock-saved with ID: ${mockId}`,
        });
        
        return {
          id: mockId,
          title,
          slides,
          theme: currentTheme,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      toast({
        title: "Save Failed",
        description: "There was an error saving your presentation.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
    return null;
  };

  const handleUpdatePresentation = async (id: string, title: string) => {
    try {
      setIsLoading(true);
      
      if (!currentTheme) {
        throw new Error("No theme selected");
      }
      
      await updatePresentation(id, title, slides, currentTheme);
      
      toast({
        title: "Presentation Updated",
        description: `${title} has been updated successfully.`,
      });
      
      return true;
    } catch (error) {
      console.error("Error updating presentation:", error);
      toast({
        title: "Update Failed",
        description: "There was an error updating your presentation.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadPresentation = async (id: string) => {
    try {
      setIsLoading(true);
      
      // Use development mock if authentication is not set up
      if (isDev) {
        console.log("[DEV MODE] Using mock presentation load for ID:", id);
        
        // In a real app, we'd load from a database
        // For mock purposes, we'll just use the current data
        const mockPresentation = {
          id,
          title: "Mock Loaded Presentation",
          slides,
          theme: currentTheme || {
            id: "default",
            name: "Default Theme",
            fontFamily: "Arial, sans-serif",
            colors: {
              primary: "#764ba2",
              secondary: "#667eea", 
              background: "#FFFFFF",
              text: "#333333"
            }
          },
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        setPresentationId(id);
        
        toast({
          title: "Presentation Loaded (Dev Mode)",
          description: `Mock presentation has been loaded successfully.`,
        });
        
        return mockPresentation;
      }
      
      // Real implementation for production
      const presentation = await getPresentation(id);
      
      if (presentation) {
        // Here you would update the SlideContext with the presentation data
        toast({
          title: "Presentation Loaded",
          description: `${presentation.title} has been loaded successfully.`,
        });
        
        return presentation;
      }
    } catch (error) {
      console.error("Error loading presentation:", error);
      
      // In development, fall back to mock implementation if auth error
      if (isDev && error instanceof Error && error.message.includes("not authenticated")) {
        console.log("[DEV MODE] Falling back to mock load due to auth error");
        
        const mockPresentation = {
          id,
          title: "Mock Loaded Presentation",
          slides,
          theme: currentTheme || {
            id: "default",
            name: "Default Theme",
            fontFamily: "Arial, sans-serif",
            colors: {
              primary: "#764ba2",
              secondary: "#667eea",
              background: "#FFFFFF",
              text: "#333333"
            }
          },
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        setPresentationId(id);
        
        toast({
          title: "Presentation Loaded (Dev Mode)",
          description: "Mock presentation has been loaded successfully.",
        });
        
        return mockPresentation;
      }
      
      toast({
        title: "Load Failed",
        description: "There was an error loading the presentation.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
    return null;
  };

  return {
    isLoading,
    handleSavePresentation,
    handleUpdatePresentation,
    handleLoadPresentation,
    presentationId
  };
} 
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
      
      // Use the presentationService for both development and production
      const result = await savePresentation(title, slides, currentTheme);
      
      if (result && result.id) {
        // Update the presentationId in the context
        setPresentationId(result.id);
        
        toast({
          title: "Presentation Saved",
          description: isDev 
            ? `${title} has been saved successfully with ID: ${result.id} (Development Mode)`
            : `${title} has been saved successfully.`,
        });
        
        return result;
      }
    } catch (error) {
      console.error("Error saving presentation:", error);
      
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
      
      const presentation = await getPresentation(id);
      
      if (presentation) {
        // Set the presentation ID in context when loaded
        setPresentationId(id);
        
        toast({
          title: "Presentation Loaded",
          description: isDev
            ? `${presentation.title} has been loaded successfully (Development Mode).`
            : `${presentation.title} has been loaded successfully.`,
        });
        
        return presentation;
      }
    } catch (error) {
      console.error("Error loading presentation:", error);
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
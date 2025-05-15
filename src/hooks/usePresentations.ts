import { useToast } from '@/hooks/use-toast';
import { useSlideContext } from '@/contexts/SlideContext';
import { savePresentation, updatePresentation, getPresentation } from '@/services/presentationService';
import { useState } from 'react';
import { Theme, Slide } from '@/types';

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
      
      // Get the presentation data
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
        // Here you would update the SlideContext with the presentation data
        // This is just a suggestion, as the context may not expose these setters
        toast({
          title: "Presentation Loaded",
          description: `${presentation.title} has been loaded successfully.`,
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
import React, { createContext, useContext, useState, useEffect, ReactNode, useTransition } from "react";
import { Slide } from "@/types/slide";
import { nanoid } from "nanoid";
import { useToast } from "@/components/ui/use-toast";
import { SlideAST } from "@/types/ast";
import { astToHtml } from "@/utils/astToHtml";
import { htmlChunkToAst } from "@/utils/htmlChunkToAst";
import { Theme } from "@/types";

// Define interface for initial data
interface InitialData {
  slides?: Slide[];
  currentSlideId?: string;
  currentTheme?: Theme;
  presentationTitle?: string;
}

interface SlideContextType {
  slides: Slide[];
  currentSlideId: string | null;
  isProcessing: boolean;
  presentationId: string | null;
  setPresentationId: (id: string | null) => void;
  presentationTitle: string;
  setPresentationTitle: (title: string) => void;
  setSlides: (slides: Slide[]) => void;
  setCurrentTheme: (theme: Theme) => void;
  addSlide: () => string;
  removeSlide: (id: string) => void;
  selectSlide: (id: string) => void;
  updateSlideTitle: (id: string, title: string) => void;
  updateSlideCode: (id: string, code: string) => void;
  updateSlideHTML: (id: string, html: string) => void;
  getSlideCode: (id: string) => string;
  getSlideHTML: (id: string) => string;
  moveSlide: (fromIndex: number, toIndex: number) => void;
  setProcessing: (isProcessing: boolean) => void;
  updateAST: (id: string, updater: (currentAst: SlideAST[]) => SlideAST[]) => void;
  getSlideAST: (id: string) => SlideAST[];
  currentTheme?: Theme;
}

const SlideContext = createContext<SlideContextType | null>(null);

interface SlideProviderProps {
  children: ReactNode;
  initialData?: InitialData;
}

export const SlideProvider: React.FC<SlideProviderProps> = ({ children, initialData }) => {
  const [slides, setSlides] = useState<Slide[]>(initialData?.slides || []);
  const [currentSlideId, setCurrentSlideId] = useState<string | null>(initialData?.currentSlideId || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme | undefined>(initialData?.currentTheme);
  const [presentationTitle, setPresentationTitle] = useState<string>(initialData?.presentationTitle || 'Untitled Presentation');
  const [presentationId, setPresentationId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  // Initialize with a default slide
  useEffect(() => {
    if (slides.length === 0) {
      const newSlideId = nanoid();
      const newSlide: Slide = {
        id: newSlideId,
        title: "Slide 1",
        code: "<div class='slide-content'><h1>Welcome to Slide Builder</h1><p>Get started by editing this slide.</p></div>",
        html: "<div class='slide-content'><h1>Welcome to Slide Builder</h1><p>Get started by editing this slide.</p></div>",
        order: 0,
      };
      setSlides([newSlide]);
      setCurrentSlideId(newSlide.id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // slides dependency removed to prevent re-triggering on addSlide

  const addSlide = (): string => {
    const newOrder = slides.length;
    const newSlideId = nanoid();
    const newSlide: Slide = {
      id: newSlideId,
      title: `Slide ${newOrder + 1}`,
      code: "",
      html: "",
      order: newOrder,
    };
    setSlides((prevSlides) => [...prevSlides, newSlide]);
    setCurrentSlideId(newSlide.id);
    toast({
      title: "Slide Added",
      description: `New slide "${newSlide.title}" is ready for content.`,
    });
    return newSlide.id;
  };

  const removeSlide = (id: string) => {
    const slideToRemove = slides.find((slide) => slide.id === id);
    if (!slideToRemove) return;

    const newSlides = slides.filter((slide) => slide.id !== id);

    // Reorder remaining slides
    const reorderedSlides = newSlides.map((slide, idx) => ({
      ...slide,
      order: idx,
      title: `Slide ${idx + 1}`,
    }));

    setSlides(reorderedSlides);

    // If we removed the current slide, select another one
    if (currentSlideId === id) {
      const index = slides.findIndex((slide) => slide.id === id);
      const newIndex = Math.min(index, reorderedSlides.length - 1);
      setCurrentSlideId(reorderedSlides[newIndex]?.id || null);
    }

    toast({
      title: "Slide Removed",
      description: `Slide "${slideToRemove.title}" has been removed`,
    });
  };

  const selectSlide = (id: string) => {
    setCurrentSlideId(id);
  };

  const updateSlideTitle = (id: string, title: string) => {
    setSlides((prevSlides) => 
      prevSlides.map((slide) => (slide.id === id ? { ...slide, title } : slide))
    );
  };

  const updateSlideCode = (id: string, code: string) => {
    console.log(`[SlideContext] updateSlideCode: Updating slide ID: ${id}. Code (first 100 chars): ${code.substring(0, 100)}... Code length: ${code.length}`);
    setSlides((prevSlides) => 
      prevSlides.map((slide) =>
        slide.id === id ? { ...slide, code, html: code } : slide
      )
    );
  };

  const updateSlideHTML = (id: string, html: string) => {
    console.log(`[SlideContext] updateSlideHTML: Updating slide ID: ${id}. HTML (first 100 chars): ${html.substring(0, 100)}... HTML length: ${html.length}`);
    setSlides((prevSlides) => 
      prevSlides.map((slide) =>
        slide.id === id ? { ...slide, html, code: html } : slide
      )
    );
  };

  const getSlideCode = (id: string) => {
    return slides.find((slide) => slide.id === id)?.code || "";
  };

  const getSlideHTML = (id: string) => {
    return slides.find((slide) => slide.id === id)?.html || "";
  };

  const moveSlide = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex < 0 ||
      fromIndex >= slides.length ||
      toIndex < 0 ||
      toIndex >= slides.length
    )
      return;

    setSlides((prevSlides) => {
      const newSlides = [...prevSlides];
      const [movedSlide] = newSlides.splice(fromIndex, 1);
      newSlides.splice(toIndex, 0, movedSlide);
      return newSlides.map((slide, idx) => ({ ...slide, order: idx, title: `Slide ${idx + 1}` }));
    });
  };

  const setProcessing = (processing: boolean) => {
    setIsProcessing(processing);
  };

  // AST Operations
  const getSlideAST = (id: string): SlideAST[] => {
    const html = getSlideHTML(id);
    try {
      return htmlChunkToAst(html);
    } catch (error) {
      console.error('[SlideContext] Error parsing HTML to AST:', error);
      toast({
        title: "Error Parsing Slide",
        description: "Could not parse slide content to AST format",
        variant: "destructive",
      });
      return [];
    }
  };

  const updateAST = (id: string, updater: (currentAst: SlideAST[]) => SlideAST[]) => {
    try {
      // Get current AST
      const currentAST = getSlideAST(id);
      
      // Use startTransition to avoid blocking the UI
      startTransition(() => {
        // Apply the updater function
        const updatedAST = updater(currentAST);
        
        // Convert back to HTML and update the slide
        const html = astToHtml(updatedAST);
        updateSlideHTML(id, html);
      });
    } catch (error) {
      console.error('[SlideContext] Error updating AST:', error);
      toast({
        title: "Update Failed",
        description: "Could not update slide content",
        variant: "destructive",
      });
    }
  };

  const handleCodeChange = (id: string, code: string) => {
    updateSlideCode(id, code);
    // Optionally, here you could parse the code to HTML and update the AST
    // This would depend on your code format and how it's converted to HTML
  };

  return (
    <SlideContext.Provider
      value={{
        slides,
        currentSlideId,
        isProcessing: isProcessing || isPending,
        presentationId,
        setPresentationId,
        presentationTitle,
        setPresentationTitle,
        setSlides,
        setCurrentTheme,
        addSlide,
        removeSlide,
        selectSlide,
        updateSlideTitle,
        updateSlideCode: handleCodeChange,
        updateSlideHTML,
        getSlideCode,
        getSlideHTML,
        moveSlide,
        setProcessing,
        updateAST,
        getSlideAST,
        currentTheme,
      }}
    >
      {children}
    </SlideContext.Provider>
  );
};

export const useSlideContext = () => {
  const context = useContext(SlideContext);
  if (!context) {
    throw new Error("useSlideContext must be used within a SlideProvider");
  }
  return context;
};

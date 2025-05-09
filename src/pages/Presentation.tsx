
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getPresentation } from "@/services/presentationService";
import { Presentation as PresentationType } from "@/types";
import { applyThemeToSlideCode } from "@/services/themeService";

const Presentation = () => {
  const { id } = useParams<{ id: string }>();
  const [presentation, setPresentation] = useState<PresentationType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    const loadPresentation = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const data = await getPresentation(id);
        if (data) {
          setPresentation(data);
        } else {
          setError("Presentation not found");
        }
      } catch (err) {
        setError("Error loading presentation");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    loadPresentation();
  }, [id]);

  const nextSlide = () => {
    if (!presentation) return;
    if (currentSlideIndex < presentation.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading presentation...</p>
        </div>
      </div>
    );
  }

  if (error || !presentation) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p>{error || "Presentation not found"}</p>
        </div>
      </div>
    );
  }

  const currentSlide = presentation.slides[currentSlideIndex];
  const themedCode = applyThemeToSlideCode(currentSlide.code, presentation.theme);

  return (
    <div className="h-screen w-screen flex flex-col bg-black">
      <div className="flex-1 flex items-center justify-center">
        <div 
          className="w-full max-w-5xl h-full max-h-[80vh] bg-white shadow-xl overflow-hidden"
          dangerouslySetInnerHTML={{ __html: themedCode }}
        />
      </div>
      
      <div className="h-16 flex items-center justify-between px-6 text-white">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={prevSlide}
            disabled={currentSlideIndex === 0}
            className="text-white border-white hover:bg-white/10"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={nextSlide}
            disabled={currentSlideIndex === presentation.slides.length - 1}
            className="text-white border-white hover:bg-white/10"
          >
            Next
          </Button>
        </div>
        
        <div className="text-sm">
          Slide {currentSlideIndex + 1} of {presentation.slides.length}
        </div>
      </div>
    </div>
  );
};

export default Presentation;

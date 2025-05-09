
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getPresentation } from "@/services/presentationService";
import { Presentation as PresentationType, Slide } from "@/types";
import { applyThemeToSlideCode } from "@/services/themeService";
import { ChevronLeft, ChevronRight, X, Maximize, Minimize, Grid3X3, Keyboard } from "lucide-react";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";

const PresentationView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [presentation, setPresentation] = useState<PresentationType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showGrid, setShowGrid] = useState(false);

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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const nextSlide = useCallback(() => {
    if (!presentation) return;
    if (currentSlideIndex < presentation.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  }, [currentSlideIndex, presentation]);

  const prevSlide = useCallback(() => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  }, [currentSlideIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "Escape" && !showControls) {
        setShowControls(true);
      } else if (e.key === "f") {
        toggleFullscreen();
      } else if (e.key === "g") {
        setShowGrid(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide, showControls]);

  // Toggle controls visibility on mouse movement
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      clearTimeout(timeout);
    };
  }, []);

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
      <div 
        className="flex-1 flex items-center justify-center"
        onClick={() => nextSlide()}
      >
        {showGrid ? (
          <div className="grid grid-cols-3 gap-4 p-6 w-full h-full overflow-auto">
            {presentation.slides.map((slide, index) => (
              <div 
                key={slide.id}
                className={`w-full h-60 bg-white shadow-xl overflow-hidden cursor-pointer ${
                  index === currentSlideIndex ? "ring-4 ring-primary" : ""
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlideIndex(index);
                  setShowGrid(false);
                }}
                dangerouslySetInnerHTML={{ 
                  __html: applyThemeToSlideCode(slide.code, presentation.theme) 
                }}
              />
            ))}
          </div>
        ) : (
          <div 
            className="w-full max-w-5xl h-full max-h-[80vh] bg-white shadow-xl overflow-hidden"
            dangerouslySetInnerHTML={{ __html: themedCode }}
          />
        )}
      </div>
      
      <div 
        className={`fixed bottom-0 left-0 right-0 transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-6 text-white bg-black/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={prevSlide}
              disabled={currentSlideIndex === 0}
              className="text-white border-white hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
              <kbd className="ml-1 opacity-70 text-[10px] px-1 py-0.5 rounded bg-white/10 hidden sm:inline-block">←</kbd>
            </Button>
            <Button
              variant="outline"
              onClick={nextSlide}
              disabled={currentSlideIndex === presentation.slides.length - 1}
              className="text-white border-white hover:bg-white/10"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
              <kbd className="ml-1 opacity-70 text-[10px] px-1 py-0.5 rounded bg-white/10 hidden sm:inline-block">→</kbd>
            </Button>
          </div>
          
          <div className="text-sm">
            {presentation.title} | Slide {currentSlideIndex + 1} of {presentation.slides.length}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowGrid(!showGrid)}
              className="text-white border-white hover:bg-white/10"
            >
              <Grid3X3 className="h-4 w-4" />
              <kbd className="ml-1 opacity-70 text-[10px] px-1 py-0.5 rounded bg-white/10 hidden md:inline-block">G</kbd>
            </Button>
            <Button
              variant="outline"
              onClick={toggleFullscreen}
              className="text-white border-white hover:bg-white/10"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              <kbd className="ml-1 opacity-70 text-[10px] px-1 py-0.5 rounded bg-white/10 hidden md:inline-block">F</kbd>
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="text-white border-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
              Exit
            </Button>
          </div>
        </div>
      </div>
      
      {/* Add keyboard shortcuts component */}
      <KeyboardShortcuts />
      
      {!showControls && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-black/60 text-white text-xs py-1 px-3 rounded-full backdrop-blur-sm">
          <Keyboard size={12} className="inline mr-1 opacity-70" /> Press any key to show controls
        </div>
      )}
    </div>
  );
};

export default PresentationView;

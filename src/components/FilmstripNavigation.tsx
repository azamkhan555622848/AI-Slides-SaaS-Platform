import React from "react";
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious 
} from "@/components/ui/carousel";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger 
} from "@/components/ui/tooltip";
import { GalleryHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slide, Theme } from "@/types";
import { applyThemeToSlideCode, defaultThemes } from "@/services/themeService";

interface FilmstripNavigationProps {
  slides: Slide[];
  currentSlideId: string;
  onSlideSelect: (slideId: string) => void;
  currentTheme?: Theme;
}

const FilmstripNavigation: React.FC<FilmstripNavigationProps> = ({
  slides,
  currentSlideId,
  onSlideSelect,
  currentTheme
}) => {
  // Use the first default theme if currentTheme is undefined
  const theme = currentTheme || defaultThemes[0];
  const currentIndex = slides.findIndex(slide => slide.id === currentSlideId);

  return (
    <div className="py-2 border-t border-border">
      <div className="px-4 mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <GalleryHorizontal size={14} />
          <span>Slide Thumbnails</span>
        </div>
        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
          {currentIndex + 1} / {slides.length}
        </span>
      </div>
      
      <TooltipProvider>
        <Carousel
          opts={{ align: "start", loop: false }}
          className="w-full"
        >
          <CarouselContent className="-ml-2">
            {slides.map((slide, index) => {
              const isActive = slide.id === currentSlideId;
              // Apply theme to create the thumbnail preview using the safe theme object
              const themedCode = applyThemeToSlideCode(slide.code, theme);
              
              return (
                <CarouselItem key={slide.id} className="pl-2 basis-1/5 min-w-[100px]">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => onSlideSelect(slide.id)}
                        className={cn(
                          "w-full aspect-video rounded-md overflow-hidden border-2 transition-all duration-200 hover:opacity-100 hover:border-primary/70",
                          isActive ? "border-primary shadow-md shadow-primary/20" : "border-transparent opacity-70"
                        )}
                        aria-label={`Select slide ${index + 1}`}
                      >
                        <div className="w-full h-full relative group">
                          {/* Thumbnail preview */}
                          <div 
                            className="absolute inset-0 w-full h-full scale-[0.8] origin-center pointer-events-none overflow-hidden bg-white"
                            dangerouslySetInnerHTML={{ __html: themedCode }}
                          />
                          <div className={cn(
                            "absolute inset-0 flex items-center justify-center bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity",
                            isActive && "bg-primary/10"
                          )}>
                            <span className="bg-primary/10 text-primary text-xs font-medium px-1.5 py-0.5 rounded">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {slide.title || `Slide ${index + 1}`}
                    </TooltipContent>
                  </Tooltip>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious className="left-1 bg-background border-border" />
          <CarouselNext className="right-1 bg-background border-border" />
        </Carousel>
      </TooltipProvider>
    </div>
  );
};

export default FilmstripNavigation;

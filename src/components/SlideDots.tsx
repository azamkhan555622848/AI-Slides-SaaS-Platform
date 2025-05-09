import React from 'react';
import { cn } from '@/lib/utils';
import { CircleDot } from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger 
} from "@/components/ui/tooltip";

interface SlideDotsProps {
  totalSlides: number;
  currentIndex: number;
  onDotClick: (index: number) => void;
}

const SlideDots: React.FC<SlideDotsProps> = ({ 
  totalSlides, 
  currentIndex, 
  onDotClick 
}) => {
  // Show max 7 dots with ellipses for many slides
  const maxDisplayDots = 7;
  let dotsToRender = [];
  
  if (totalSlides <= maxDisplayDots) {
    // If fewer than maxDisplayDots, show all dots
    dotsToRender = Array.from({ length: totalSlides }, (_, i) => i);
  } else {
    // Otherwise, show dots with ellipses
    const sideDotsCount = 2; // Dots on each side of current
    
    // Always include first and last dots
    dotsToRender.push(0);
    
    // Add dots around current position
    for (let i = Math.max(1, currentIndex - sideDotsCount); i <= Math.min(totalSlides - 2, currentIndex + sideDotsCount); i++) {
      dotsToRender.push(i);
    }
    
    // Add last dot
    dotsToRender.push(totalSlides - 1);
    
    // Sort and remove duplicates
    dotsToRender = [...new Set(dotsToRender)].sort((a, b) => a - b);
    
    // Add ellipses where needed
    let finalDots: (number | string)[] = [];
    for (let i = 0; i < dotsToRender.length; i++) {
      finalDots.push(dotsToRender[i]);
      
      // If there's a gap between this dot and the next one, add ellipsis
      if (i < dotsToRender.length - 1 && dotsToRender[i + 1] - dotsToRender[i] > 1) {
        finalDots.push('ellipsis');
      }
    }
    
    dotsToRender = finalDots;
  }

  return (
    <TooltipProvider>
      <div className="flex items-center justify-center gap-1.5 mt-3 px-2 py-1.5 bg-background/80 backdrop-blur-sm rounded-full border border-border shadow-sm">
        {dotsToRender.map((dot, idx) => {
          if (dot === 'ellipsis') {
            return (
              <div key={`ellipsis-${idx}`} className="mx-0.5">
                <span className="text-muted-foreground text-xs">•••</span>
              </div>
            );
          }
          
          const slideIndex = dot as number;
          const isActive = slideIndex === currentIndex;
          
          return (
            <Tooltip key={slideIndex}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onDotClick(slideIndex)}
                  className={cn(
                    "transition-all duration-300 ease-in-out focus:outline-none",
                    isActive ? "scale-110" : "opacity-70 hover:opacity-100"
                  )}
                  aria-label={`Go to slide ${slideIndex + 1}`}
                >
                  <div className={cn(
                    "relative flex items-center justify-center",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}>
                    <CircleDot 
                      size={isActive ? 18 : 14} 
                      strokeWidth={isActive ? 2.5 : 2} 
                      className={cn(
                        "transition-all duration-300",
                        isActive && "drop-shadow-[0_0_3px_rgba(139,92,246,0.5)]"
                      )}
                    />
                    <span className={cn(
                      "absolute text-[8px] font-bold",
                      isActive ? "text-primary-foreground" : "text-muted-foreground"
                    )}>
                      {slideIndex + 1}
                    </span>
                  </div>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="py-1 px-2 text-xs">
                Slide {slideIndex + 1}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
};

export default SlideDots;

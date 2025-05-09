
import React from "react";
import { Copy, Trash, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Slide } from "@/types";

interface SlideActionsProps {
  slide: Slide;
  slideIndex: number;
  totalSlides: number;
  onDuplicate: (slideId: string) => void;
  onDelete: (slideId: string) => void;
  onMoveUp: (slideId: string) => void;
  onMoveDown: (slideId: string) => void;
}

const SlideActions = ({
  slide,
  slideIndex,
  totalSlides,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
}: SlideActionsProps) => {
  return (
    <div className="flex items-center space-x-1">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onDuplicate(slide.id)}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Duplicate Slide</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMoveUp(slide.id)}
              disabled={slideIndex === 0}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Move Up</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMoveDown(slide.id)}
              disabled={slideIndex === totalSlides - 1}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Move Down</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:bg-destructive/10"
              onClick={() => onDelete(slide.id)}
              disabled={totalSlides <= 1}
            >
              <Trash className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete Slide</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

export default SlideActions;

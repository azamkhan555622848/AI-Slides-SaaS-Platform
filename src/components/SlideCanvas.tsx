import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slide, Theme } from "@/types";
import { cn } from "@/lib/utils";
import { Code, Eye, Brain, ChevronLeft, ChevronRight, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import Editor from "@monaco-editor/react";
import SlideActions from "./SlideActions";
import { applyThemeToSlideCode, defaultThemes } from "@/services/themeService";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import KeyboardShortcuts from "./KeyboardShortcuts";
import FilmstripNavigation from "./FilmstripNavigation";
import SlideDots from "./SlideDots";

interface SlideCanvasProps {
  slides: Slide[];
  currentSlideId?: string;
  onSlideSelect: (slideId: string) => void;
  onCodeChange: (slideId: string, code: string) => void;
  onDuplicateSlide: (slideId: string) => void;
  onDeleteSlide: (slideId: string) => void;
  onMoveSlide: (slideId: string, direction: "up" | "down") => void;
  currentTheme?: Theme;
}

const SlideCanvas = ({ 
  slides, 
  currentSlideId, 
  onSlideSelect, 
  onCodeChange, 
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
  currentTheme
}: SlideCanvasProps) => {
  const [activeTab, setActiveTab] = useState<"preview" | "code" | "thinking">("preview");
  const [isThemeApplied, setIsThemeApplied] = useState<boolean>(false);
  const [showKeyboardHints, setShowKeyboardHints] = useState<boolean>(true);
  const [showFilmstrip, setShowFilmstrip] = useState<boolean>(true);

  const theme = currentTheme || defaultThemes[0];

  const currentSlide = slides.find((slide) => slide.id === currentSlideId) || slides[0];
  
  // Enhanced logging for currentSlide
  if (currentSlide) {
    // Ensure properties exist before accessing length, providing default of 0 if undefined
    const htmlLength = currentSlide.html ? currentSlide.html.length : 0;
    const codeLength = currentSlide.code ? currentSlide.code.length : 0;
    console.log(`[SlideCanvas] Determining current slide. ID: ${currentSlide.id}, Title: "${currentSlide.title}", HTML Length: ${htmlLength}, Code Length: ${codeLength}`);
  } else if (currentSlideId) {
    console.log(`[SlideCanvas] currentSlide not found for ID: ${currentSlideId}, but currentSlideId is present. Slides array length: ${slides.length}`);
  } else {
    console.log(`[SlideCanvas] currentSlide is undefined and currentSlideId is null/undefined. Slides array length: ${slides.length}`);
  }

  const currentIndex = slides.findIndex((slide) => slide.id === currentSlideId);
  
  const handleCodeChange = (value: string | undefined) => {
    if (currentSlide && value) {
      onCodeChange(currentSlide.id, value);
      setIsThemeApplied(false);
    }
  };

  const navigateSlide = (direction: "next" | "prev") => {
    if (direction === "next" && currentIndex < slides.length - 1) {
      onSlideSelect(slides[currentIndex + 1].id);
    } else if (direction === "prev" && currentIndex > 0) {
      onSlideSelect(slides[currentIndex - 1].id);
    }
  };

  const renderPreview = (htmlCode: string) => {
    console.log(`[SlideCanvas] renderPreview called. Raw HTML length: ${htmlCode?.length || 0}`);
    // Apply theme to the slide code if needed
    const themedCode = isThemeApplied 
      ? applyThemeToSlideCode(htmlCode, theme)
      : htmlCode;
    console.log(`[SlideCanvas] renderPreview: Themed HTML to render length: ${themedCode?.length || 0}`);
    
    return (
      <div className="slide-preview-wrapper">
        <div className="slide-preview-container">
          <div 
            className="slide-preview p-4 h-full overflow-auto bg-white shadow-xl rounded-md"
            dangerouslySetInnerHTML={{ __html: themedCode }}
          />
        </div>
        
        {showKeyboardHints && (
          <div className="keyboard-hint">
            <Keyboard size={12} className="inline mr-1" /> 
            Use arrow keys to navigate slides
          </div>
        )}
        
        {/* Enhanced Slide Dots Navigation */}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center pointer-events-none">
          <div className="pointer-events-auto">
            <SlideDots 
              totalSlides={slides.length} 
              currentIndex={currentIndex} 
              onDotClick={(index) => onSlideSelect(slides[index].id)} 
            />
          </div>
        </div>
      </div>
    );
  };

  // Apply theme when it changes
  useEffect(() => {
    // setIsThemeApplied(true); // Let's manage this manually for now or via a UI toggle later
                              // Forcing it true here might always apply the theme over AI's direct output.
                              // We want to see AI's raw output first clearly.
  }, [theme]);

  // Hide keyboard hints after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowKeyboardHints(false);
    }, 10000);
    
    return () => clearTimeout(timer);
  }, []);

  // Monaco editor options with correct type for lineNumbers
  const editorOptions = {
    readOnly: false,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    lineNumbers: "on" as const,
    wordWrap: "on" as const,
    automaticLayout: true
  };

  // Keyboard navigation for slides
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        navigateSlide("next");
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        navigateSlide("prev");
      } else if (e.key === "f" || e.key === "F") {
        setShowFilmstrip(prev => !prev);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentIndex, slides.length]);

  return (
    <div className="flex flex-col h-full">
      <TooltipProvider>
        <Tabs 
          defaultValue="preview" 
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "preview" | "code" | "thinking")}
          className="w-full h-full flex flex-col"
        >
          <div className="border-b px-4 flex items-center justify-between bg-gradient-to-r from-primary to-purple-700 text-white">
            <TabsList className="h-10 bg-black/20 rounded-t-lg">
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger 
                    value="preview" 
                    className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/80 transition-all duration-200"
                  >
                    <Eye size={16} className="mr-1" />
                    Preview
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">View your slides</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger 
                    value="code" 
                    className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/80 transition-all duration-200"
                  >
                    <Code size={16} className="mr-1" />
                    Code
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">Edit HTML/CSS directly</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger 
                    value="thinking" 
                    className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/80 transition-all duration-200"
                  >
                    <Brain size={16} className="mr-1" />
                    Thinking
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">View AI design analysis</TooltipContent>
              </Tooltip>
            </TabsList>
            
            <div className="flex items-center space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => navigateSlide("prev")}
                    disabled={currentIndex === 0}
                    className="h-8 w-8 p-0 bg-white/10 border-white/20 hover:bg-white/20 text-white"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Previous slide (←)</TooltipContent>
              </Tooltip>
              
              <span className="text-sm font-medium">
                {currentIndex + 1} / {slides.length}
              </span>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => navigateSlide("next")}
                    disabled={currentIndex === slides.length - 1}
                    className="h-8 w-8 p-0 bg-white/10 border-white/20 hover:bg-white/20 text-white"
                    aria-label="Next slide"
                  >
                    <ChevronRight size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Next slide (→ or Space)</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilmstrip(prev => !prev)}
                    className="h-8 ml-2 px-2 py-0 bg-white/10 border-white/20 hover:bg-white/20 text-white text-xs flex items-center gap-1"
                  >
                    <span>Filmstrip</span>
                    <kbd className="px-1 py-0.5 bg-white/20 rounded text-[10px]">F</kbd>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Toggle thumbnail view (F)</TooltipContent>
              </Tooltip>
            </div>
          </div>

          <Progress 
            value={(currentIndex + 1) / slides.length * 100} 
            className="h-1 w-full rounded-none bg-purple-900/20"
            indicatorClassName="bg-gradient-to-r from-primary to-purple-400" 
          />
          
          {/* Filmstrip Navigation */}
          {showFilmstrip && (
            <FilmstripNavigation
              slides={slides}
              currentSlideId={currentSlideId || ""}
              onSlideSelect={onSlideSelect}
              currentTheme={theme}
            />
          )}
          
          <div className="flex-grow overflow-auto bg-gray-100">
            <ScrollArea className="h-full">
              {slides.map((slide, index) => (
                <div 
                  key={slide.id} 
                  className={cn(
                    "p-6 min-h-[500px] border-b border-border",
                    slide.id === currentSlide?.id ? "bg-background" : "hidden"
                  )}
                >
                  <h3 className="text-lg font-medium mb-4 flex justify-between items-center">
                    <span>{slide.title || `Slide ${index + 1}`}</span>
                    <SlideActions 
                      slide={slide}
                      slideIndex={index}
                      totalSlides={slides.length}
                      onDuplicate={onDuplicateSlide}
                      onDelete={onDeleteSlide}
                      onMoveUp={() => onMoveSlide(slide.id, "up")}
                      onMoveDown={() => onMoveSlide(slide.id, "down")}
                    />
                  </h3>
                  
                  <div className="h-[calc(100%-2rem)]">
                    <TabsContent value="preview" className="mt-0 h-full">
                      <div className="border rounded-md h-full overflow-hidden shadow-lg bg-gradient-to-br from-gray-200 to-gray-300 p-4">
                        {renderPreview(slide.code)}
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="code" className="mt-0 h-full">
                      <div className="border rounded-md overflow-hidden h-full shadow-sm">
                        <Editor
                          height="100%"
                          defaultLanguage="html"
                          value={slide.code}
                          options={editorOptions}
                          onChange={handleCodeChange}
                          theme="vs-dark"
                          className="monaco-editor"
                        />
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="thinking" className="mt-0 h-full">
                      <div className="border rounded-md h-full p-6 bg-white shadow-sm overflow-y-auto">
                        <h4 className="text-lg mb-3 font-medium text-primary">AI Presentation Design</h4>
                        <div className="space-y-4">
                          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-md border border-purple-100 shadow-sm">
                            <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                              <span className="bg-primary text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">1</span>
                              Content Strategy
                            </h5>
                            <ul className="text-sm text-gray-600 space-y-1 pl-7">
                              <li className="list-disc">Adapting content to audience knowledge level</li>
                              <li className="list-disc">Organizing information in logical sequence</li>
                              <li className="list-disc">Balancing text with visual elements</li>
                            </ul>
                          </div>
                          
                          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-md border border-indigo-100 shadow-sm">
                            <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                              <span className="bg-indigo-500 text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">2</span>
                              Visual Storytelling
                            </h5>
                            <ul className="text-sm text-gray-600 space-y-1 pl-7">
                              <li className="list-disc">Creating narrative flow between slides</li>
                              <li className="list-disc">Using visual metaphors to enhance comprehension</li>
                              <li className="list-disc">Maintaining consistent design language</li>
                            </ul>
                          </div>
                          
                          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-md border border-blue-100 shadow-sm">
                            <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                              <span className="bg-blue-500 text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">3</span>
                              Presentation Psychology
                            </h5>
                            <ul className="text-sm text-gray-600 space-y-1 pl-7">
                              <li className="list-disc">Using color psychology for emotional impact</li>
                              <li className="list-disc">Applying the rule of thirds for visual interest</li>
                              <li className="list-disc">Creating focal points to guide viewer attention</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </div>
        </Tabs>
        
        {/* Add keyboard shortcuts component */}
        <KeyboardShortcuts />
      </TooltipProvider>
    </div>
  );
};

export default SlideCanvas;

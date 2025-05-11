import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Eye, Brain, ChevronLeft, ChevronRight, Keyboard, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import Editor from "@monaco-editor/react";
import { cn } from "@/lib/utils";
import { useSlideContext } from "@/contexts/SlideContext";
import SlideActions from "@/components/SlideActions";
import { applyThemeToSlideCode, defaultThemes } from "@/services/themeService";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import FilmstripNavigation from "@/components/FilmstripNavigation";
import SlideDots from "@/components/SlideDots";
import { Skeleton } from "@/components/ui/skeleton";
import ThinkingPanel from "@/components/ThinkingPanel";

// Define your slide's design resolution
const DESIGN_WIDTH = 1280; // HD
const DESIGN_HEIGHT = 720;

// ⬇️ new lazy wrapper
const IFrameSlide = lazy(() => import("@/components/viewers/IFrameSlide"));

// Sample AI function calls for demonstration
const sampleFunctionCalls = [
  {
    name: "insertImage",
    params: {
      src: "https://example.com/chart.png",
      alt: "Sales performance chart",
      width: 640,
      position: "center"
    },
    reasoning: "Adding visual data representation to reinforce key metrics"
  },
  {
    name: "applyTheme",
    params: {
      colorScheme: "blue-gradient",
      fontFamily: "Montserrat",
      spacing: "comfortable"
    },
    reasoning: "Corporate presentation requires professional appearance with adequate whitespace"
  },
  {
    name: "structureContent",
    params: {
      layout: "two-column",
      emphasis: "right",
      balance: 0.4
    },
    reasoning: "Content hierarchy places explanatory text left, key points right for visual flow"
  }
];

// Sample design principles
const designPrinciples = [
  'Visual Hierarchy', 
  'Rule of Thirds', 
  'Color Harmony', 
  'Typography Scale', 
  'White Space', 
  'Alignment'
];

const EditorCanvas = () => {
  const [activeTab, setActiveTab] = useState<"code" | "preview" | "thinking">("preview");
  const [isThemeApplied, setIsThemeApplied] = useState<boolean>(false);
  const [showKeyboardHints, setShowKeyboardHints] = useState<boolean>(true);
  const [showFilmstrip, setShowFilmstrip] = useState<boolean>(true);
  
  // Thinking tab state
  const [thinkingLog, setThinkingLog] = useState<string[]>([]);
  const [expandedFunctions, setExpandedFunctions] = useState<Record<number, boolean>>({});
  const thinkingLogBottomRef = useRef<HTMLDivElement>(null);
  
  const [previewScale, setPreviewScale] = useState(1);
  const aspectContainerRef = useRef<HTMLDivElement>(null);

  const { 
    slides, 
    currentSlideId, 
    selectSlide, 
    updateSlideCode,
    removeSlide,
    moveSlide,
    isProcessing
  } = useSlideContext();
  
  const currentTheme = defaultThemes[0];
  
  const currentIndex = slides.findIndex((slide) => slide.id === currentSlideId);
  
  const onCodeChange = (slideId: string) => (value: string | undefined) => {
    if (value !== undefined) {
      updateSlideCode(slideId, value);
    }
  };

  const navigateSlide = (direction: "next" | "prev") => {
    if (direction === "next" && currentIndex < slides.length - 1) {
      selectSlide(slides[currentIndex + 1].id);
    } else if (direction === "prev" && currentIndex > 0) {
      selectSlide(slides[currentIndex - 1].id);
    }
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        navigateSlide("next");
      } else if (e.key === "ArrowLeft") {
        navigateSlide("prev");
      } else if (e.key === "f" || e.key === "F") {
        setShowFilmstrip(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    
    // Hide keyboard hints after 10 seconds
    const timer = setTimeout(() => {
      setShowKeyboardHints(false);
    }, 10000);
    
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [currentIndex, slides.length, navigateSlide]);

  // Calculate scale for preview
  useEffect(() => {
    const calculateScale = () => {
      if (aspectContainerRef.current) {
        const containerWidth = aspectContainerRef.current.offsetWidth;
        const containerHeight = aspectContainerRef.current.offsetHeight;
        
        // Guard against zero dimensions
        if (containerWidth <= 0 || containerHeight <= 0) {
          console.log("[EditorCanvas] Container has zero dimensions, scheduling recalculation");
          setTimeout(calculateScale, 100);
          return;
        }
        
        const scale = Math.min(containerWidth / DESIGN_WIDTH, containerHeight / DESIGN_HEIGHT);
        setPreviewScale(Math.max(0.1, scale)); // Ensure minimum scale
        console.log(`[EditorCanvas] Calculated scale: ${scale}, Container: ${containerWidth}x${containerHeight}`);
      }
    };

    calculateScale(); // Initial calculation
    
    // Use ResizeObserver for more reliable size detection
    let resizeObserver: ResizeObserver;
    if (aspectContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        calculateScale();
      });
      resizeObserver.observe(aspectContainerRef.current);
    }
    
    // Still keep the window resize listener as a fallback
    window.addEventListener("resize", calculateScale);
    
    // Recalculate on currentSlideId or showFilmstrip change as container size might change
    // This timeout ensures that the DOM has updated after state changes affecting layout
    const timeoutId = setTimeout(calculateScale, 100);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("resize", calculateScale);
      clearTimeout(timeoutId);
    };
  }, [currentSlideId, showFilmstrip, slides, activeTab]);

  // Toggle function call details
  const toggleFunctionExpand = (index: number) => {
    setExpandedFunctions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };
  
  // Simulate adding to thinking log - in a real app, this would be called when AI generates content
  const addToThinkingLog = (message: string) => {
    setThinkingLog(prev => [...prev, message]);
  };

  // Simulate a thinking process when switching to the thinking tab
  useEffect(() => {
    if (activeTab === "thinking" && thinkingLog.length === 0) {
      // Simulate streaming thoughts
      const thoughts = [
        "Analyzing slide content structure...",
        "Identifying key message points...",
        "Evaluating visual hierarchy...",
        "Determining optimal layout based on content density...",
        "Applying color theory principles for visual appeal...",
        "Adjusting typography for readability at presentation distance...",
        "Finalizing slide design with balanced visual weight..."
      ];
      
      // Add thoughts with delay to simulate streaming
      let delay = 0;
      thoughts.forEach(thought => {
        setTimeout(() => {
          addToThinkingLog(thought);
        }, delay);
        delay += 800;
      });
    }
  }, [activeTab, thinkingLog.length]);
  
  // Auto-scroll to bottom when thinking log updates
  useEffect(() => {
    if (activeTab === "thinking" && thinkingLogBottomRef.current) {
      thinkingLogBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [thinkingLog, activeTab]);

  const renderPreview = (htmlCode: string) => {
    let finalCode = htmlCode;
    
    // Apply theme if needed
    if (isThemeApplied && htmlCode) {
      finalCode = applyThemeToSlideCode(htmlCode, currentTheme);
    }
    
    // Ensure we have at least a basic HTML structure
    if (finalCode.length < 30) {
      finalCode = `<div style="height: 100%; display: flex; justify-content: center; align-items: center; font-family: sans-serif; color: #666;">Add your HTML content</div>`;
    }
    
    return (
      <div ref={aspectContainerRef} className="relative h-full flex items-center justify-center bg-gray-200 rounded-md overflow-hidden">
        <div
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${DESIGN_HEIGHT}px`,
            transform: `scale(${previewScale})`,
            transformOrigin: "center center",
          }}
          className="bg-white shadow-md transition-transform duration-300 ease-in-out"
        >
          <Suspense fallback={<Skeleton className="w-full h-full" />}>
            <IFrameSlide html={finalCode} />
          </Suspense>
        </div>
      </div>
    );
  };

  // Apply theme when it changes
  useEffect(() => {
    setIsThemeApplied(true);
  }, [currentTheme]);

  // Add logging for slide changes
  useEffect(() => {
    console.log("[EditorCanvas] Current slide changed:", currentSlideId);
    console.log("[EditorCanvas] Current slide content length:", 
      slides.find(s => s.id === currentSlideId)?.code?.length || 0);
  }, [currentSlideId, slides]);

  // Monaco editor options
  const editorOptions = {
    minimap: { enabled: false },
    fontSize: 14,
    wordWrap: "on" as const,
    scrollBeyondLastLine: false,
    renderLineHighlight: "all" as const,
    scrollbar: { vertical: "auto" as const },
  };

  return (
    <div className="flex flex-col h-full">
      <TooltipProvider>
        <Tabs 
          defaultValue="preview" 
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "code" | "preview" | "thinking")}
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
                <TooltipContent side="bottom" align="end">View AI design analysis</TooltipContent>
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
          
          {showFilmstrip && (
            <FilmstripNavigation
              slides={slides}
              currentSlideId={currentSlideId}
              onSlideSelect={selectSlide}
              currentTheme={currentTheme}
            />
          )}
          
          <div className="flex-grow overflow-auto bg-gray-100">
            <ScrollArea className="h-full">
              {slides.map((slide, index) => (
                <div 
                  key={slide.id} 
                  className={cn(
                    "p-6 min-h-[500px] border-b border-border",
                    slide.id === currentSlideId ? "bg-background" : "hidden"
                  )}
                  onClick={() => selectSlide(slide.id)}
                >
                  <h3 className="text-lg font-medium mb-4 flex justify-between items-center">
                    <span>
                      {index + 1} / {slides.length}: {slide.title || `Slide ${index + 1}`}
                    </span>
                    <SlideActions 
                      slide={slide}
                      slideIndex={index}
                      totalSlides={slides.length}
                      onDuplicate={() => {}}
                      onDelete={() => removeSlide(slide.id)}
                      onMoveUp={() => {
                        if (index > 0) {
                          moveSlide(index, index - 1);
                        }
                      }}
                      onMoveDown={() => {
                        if (index < slides.length - 1) {
                          moveSlide(index, index + 1);
                        }
                      }}
                    />
                  </h3>
                  
                  <div className="mb-4 h-[calc(100%-2rem)]">
                    <Tabs defaultValue="preview" className="h-full">
                      <TabsList className="bg-gray-100 rounded-t-md">
                        <TabsTrigger 
                          value="preview"
                          className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary text-gray-600 transition-all duration-200"
                        >
                          <Eye size={14} className="mr-1" />
                          Preview
                        </TabsTrigger>
                        <TabsTrigger 
                          value="code"
                          className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary text-gray-600 transition-all duration-200"
                        >
                          <Code size={14} className="mr-1" />
                          Code
                        </TabsTrigger>
                      </TabsList>
                      <div className="mt-2 h-[calc(100%-42px)]">
                        <TabsContent value="preview" className="m-0 h-full">
                          <div className="h-full">
                            {renderPreview(slide.code)}
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="code" className="m-0 h-full">
                          <div className="border rounded-md overflow-hidden h-full shadow-sm">
                            <Editor
                              height="100%"
                              defaultLanguage="html"
                              value={slide.code}
                              options={editorOptions}
                              onChange={onCodeChange(slide.id)}
                              theme="vs-dark"
                              className="monaco-editor"
                            />
                          </div>
                        </TabsContent>
                      </div>
                    </Tabs>
                  </div>

                  {activeTab === "thinking" && (
                    <ThinkingPanel 
                      logEntries={thinkingLog}
                      functionCalls={sampleFunctionCalls}
                      expandedFunctions={expandedFunctions}
                      onToggleFunction={toggleFunctionExpand}
                      designPrinciples={designPrinciples}
                    />
                  )}
                </div>
              ))}
            </ScrollArea>
          </div>
        </Tabs>
        
        <KeyboardShortcuts />
      </TooltipProvider>
    </div>
  );
};

export default EditorCanvas;

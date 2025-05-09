import { useState, useEffect, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Eye, Brain, ChevronLeft, ChevronRight, Keyboard } from "lucide-react";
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

// Define your slide's design resolution
const DESIGN_WIDTH = 1280; // HD
const DESIGN_HEIGHT = 720;

const EditorCanvas = () => {
  const [activeTab, setActiveTab] = useState<"code" | "preview" | "thinking">("preview");
  const [isThemeApplied, setIsThemeApplied] = useState<boolean>(false);
  const [showKeyboardHints, setShowKeyboardHints] = useState<boolean>(true);
  const [showFilmstrip, setShowFilmstrip] = useState<boolean>(true);
  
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
    if (value) {
      updateSlideCode(slideId, value);
      setIsThemeApplied(false);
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

  const renderPreview = (htmlCode: string) => {
    console.log("[EditorCanvas] renderPreview called, Raw HTML length:", htmlCode?.length || 0);
    
    const themedCode = isThemeApplied 
      ? htmlCode 
      : applyThemeToSlideCode(htmlCode, currentTheme);
    console.log("[EditorCanvas] Themed HTML to render length:", themedCode?.length || 0);

    // Add a minimum viable HTML if the code is too short or empty
    const safeHtmlCode = (!themedCode || themedCode.length < 20) ? 
      `<!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Empty Slide</title>
        <style>
          body {
            font-family: system-ui, -apple-system, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            background: #f5f5f5;
            color: #333;
          }
        </style>
      </head>
      <body>
        <div>Click to edit this slide.</div>
      </body>
      </html>` : themedCode;

    return (
      <div className="slide-preview-outer-wrapper w-full h-full flex flex-col items-center justify-center p-1 bg-gray-200">
        <div
          ref={aspectContainerRef}
          className="slide-preview-aspect-container bg-gray-400 shadow-xl rounded-sm overflow-hidden flex items-center justify-center"
          style={{
            width: "100%",
            maxWidth: "1200px", 
            aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}`,
            position: "relative",
            minHeight: "200px", // Ensure minimum height
            minWidth: "300px",  // Ensure minimum width
          }}
        >
          <iframe
            srcDoc={safeHtmlCode}
            title="Slide Preview"
            className="border-0 shadow-inner"
            style={{
              width: `${DESIGN_WIDTH}px`,
              height: `${DESIGN_HEIGHT}px`,
              transform: `scale(${previewScale || 0.1})`,
              transformOrigin: "0 0",
              backgroundColor: "white",
              transition: "transform 0.2s ease-out",
              minWidth: "300px",  // Ensure minimum content size
              minHeight: "200px", // Ensure minimum content size
            }}
            sandbox="allow-scripts allow-same-origin"
            loading="eager" // Load eagerly
            onLoad={() => {
              // Force recalculation after iframe load
              setTimeout(() => {
                if (aspectContainerRef.current) {
                  const containerWidth = aspectContainerRef.current.offsetWidth;
                  const containerHeight = aspectContainerRef.current.offsetHeight;
                  const scale = Math.min(containerWidth / DESIGN_WIDTH, containerHeight / DESIGN_HEIGHT);
                  setPreviewScale(Math.max(0.1, scale));
                }
              }, 50);
            }}
          />
        </div>
        <div className="preview-controls-area w-full max-w-3xl p-2 mt-1 flex flex-col items-center">
          {showKeyboardHints && (
            <div className="keyboard-hint text-xs text-gray-600 text-center mb-2">
              <Keyboard size={12} className="inline mr-1" />
              Use arrow keys to navigate slides (Space for next, F for filmstrip)
            </div>
          )}
          <div className="flex justify-center pointer-events-auto">
            <SlideDots
              totalSlides={slides.length}
              currentIndex={currentIndex}
              onDotClick={(index) => selectSlide(slides[index].id)}
            />
          </div>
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
    readOnly: false,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    lineNumbers: "on" as const,
    wordWrap: "on" as const,
    automaticLayout: true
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
                    <div className="border rounded-md h-[300px] p-6 bg-white shadow-sm overflow-y-auto">
                      <h4 className="text-lg mb-3 font-medium text-primary">AI Design Analysis</h4>
                      <div className="space-y-4">
                        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-md border border-purple-100 shadow-sm">
                          <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                            <span className="bg-primary text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">1</span>
                            Content Analysis
                          </h5>
                          <ul className="text-sm text-gray-600 space-y-1 pl-7">
                            <li className="list-disc">Analyzing slide content structure and hierarchy</li>
                            <li className="list-disc">Identifying key message points</li>
                            <li className="list-disc">Evaluating content-to-space ratio</li>
                          </ul>
                        </div>
                        
                        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-md border border-indigo-100 shadow-sm">
                          <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                            <span className="bg-indigo-500 text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">2</span>
                            Visual Layout
                          </h5>
                          <ul className="text-sm text-gray-600 space-y-1 pl-7">
                            <li className="list-disc">Applying visual weight principles</li>
                            <li className="list-disc">Optimizing white space distribution</li>
                            <li className="list-disc">Creating balanced element alignment</li>
                          </ul>
                        </div>
                        
                        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-md border border-blue-100 shadow-sm">
                          <h5 className="font-medium text-sm mb-2 text-gray-700 flex items-center">
                            <span className="bg-blue-500 text-white w-5 h-5 inline-flex items-center justify-center rounded-full text-xs mr-2">3</span>
                            Theme Integration
                          </h5>
                          <ul className="text-sm text-gray-600 space-y-1 pl-7">
                            <li className="list-disc">Applying color theory for visual harmony</li>
                            <li className="list-disc">Ensuring typography consistency with theme</li>
                            <li className="list-disc">Implementing visual style patterns across slides</li>
                          </ul>
                        </div>
                      </div>
                    </div>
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

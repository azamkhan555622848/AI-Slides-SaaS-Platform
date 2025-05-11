import React, { useRef, useImperativeHandle, useState, forwardRef, useTransition, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Code2, Wand, PlusCircle, Brain } from "lucide-react";
import AskAI from "@/components/AskAI";
import ASTEditor from "@/components/ASTEditor";
import CodeEditor from "@/components/CodeEditor";
import { useSlideContext } from "@/contexts/SlideContext";
import { useToast } from "@/components/ui/use-toast";
import ThinkingPanel from "@/components/ThinkingPanel";
import { ContentStream } from '@/utils/streamUtils';
import { htmlChunkToAst } from '@/utils/htmlChunkToAst';

// Define the ref type for StreamController
export interface StreamControllerRef {
  appendHtml: (html: string) => void;
  replaceHtml: (html: string) => void;
  clearContent: () => void;
  isStreaming: boolean;
  addChunk: (chunk: string) => void;
}

// StreamController component to handle AI-generated content streaming
interface StreamControllerProps {
  slideId: string;
}

export const StreamController = forwardRef<StreamControllerRef, StreamControllerProps>(
  ({ slideId }, ref) => {
    const { updateAST } = useSlideContext();
    const [isPending, startTransition] = useTransition();
    const streamRef = useRef<ContentStream | null>(null);
    const [error, setError] = useState<Error | null>(null);
    
    // Expose the addChunk method to parent components
    useImperativeHandle(ref, () => ({
      appendHtml: (html: string) => {
        // This will be implemented by the slide editor
        console.log("Append HTML called:", html);
      },
      replaceHtml: (html: string) => {
        // This will be implemented by the slide editor
        console.log("Replace HTML called:", html);
      },
      clearContent: () => {
        // This will be implemented by the slide editor
        console.log("Clear content called");
      },
      isStreaming: !!streamRef.current,
      addChunk: (chunk: string) => {
        if (streamRef.current) {
          streamRef.current.addChunk(chunk);
        } else {
          console.warn("[StreamController] addChunk called but streamRef is not initialized.");
        }
      }
    }));
    
    const setupStream = (stream: ContentStream) => {
      // Set up the chunk handler
      stream.onChunk((partialHtml) => {
        try {
          if (!partialHtml || partialHtml.trim() === '') {
            console.warn('[StreamController] Empty HTML chunk received, skipping');
            return;
          }
          
          const newNodes = htmlChunkToAst(partialHtml);
          
          if (newNodes.length === 0) {
            console.warn('[StreamController] No AST nodes generated from HTML chunk');
            return;
          }
          
          startTransition(() =>
            updateAST(slideId, draftAst => {
              // Safe concatenation ensuring draftAst is an array
              const currentAst = Array.isArray(draftAst) ? draftAst : [];
              return currentAst.concat(newNodes);
            })
          );
        } catch (error) {
          console.error('[StreamController] Error in chunk handler:', error);
          setError(error instanceof Error ? error : new Error(String(error)));
        }
      });
      
      // Set up error handler
      stream.onError((err) => {
        console.error('[StreamController] Stream error:', err);
        setError(err);
      });
    };
    
    useEffect(() => {
      // Reset error state on slideId change
      setError(null);
      
      // Clean up previous stream
      if (streamRef.current) {
        streamRef.current.end();
        streamRef.current = null;
      }
      
      try {
        // Create a new stream controller when slideId changes
        const newStream = new ContentStream({ flushInterval: 500 });
        setupStream(newStream);
        streamRef.current = newStream;
        
        return () => {
          // Clean up the stream when component unmounts or slideId changes
          if (streamRef.current) {
            streamRef.current.end();
            streamRef.current = null;
          }
        };
      } catch (err) {
        console.error('[StreamController] Error initializing stream:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
        return () => {}; // Empty cleanup
      }
    }, [slideId, updateAST]);
    
    // Render error if exists
    if (error) {
      return (
        <div className="hidden">
          {/* Hidden error message - useful for debugging */}
          Stream error: {error.message}
        </div>
      );
    }
    
    return null; // This is a logic-only component
  }
);

// Sample thinking log entries for the Thinking tab
const sampleThinkingLog = [
  "Analyzing slide content structure...",
  "Identifying key message points...",
  "Evaluating visual hierarchy...",
  "Determining optimal layout based on content density...",
  "Applying color theory principles for visual appeal...",
  "Adjusting typography for readability at presentation distance...",
  "Finalizing slide design with balanced visual weight..."
];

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

const EditorSidebar: React.FC = () => {
  const { 
    currentSlideId, 
    isProcessing, 
    addSlide,
    setProcessing,
    updateSlideCode,
    getSlideHTML,
  } = useSlideContext();
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const isCreatingSlideRef = useRef<boolean>(false);
  const { toast } = useToast();
  const streamControllerRef = useRef<StreamControllerRef>({
    appendHtml: (html: string) => {
      // This will be implemented by the slide editor
      console.log("Append HTML called:", html);
    },
    replaceHtml: (html: string) => {
      // This will be implemented by the slide editor
      console.log("Replace HTML called:", html);
    },
    clearContent: () => {
      // This will be implemented by the slide editor
      console.log("Clear content called");
    },
    isStreaming: false,
    addChunk: (chunk: string) => {
      // This will be implemented by the slide editor
      console.log("Add chunk called:", chunk);
    }
  });
  
  const handleManualAddSlide = () => {
    if (isProcessing) return;
    
    addSlide();
    toast({
      title: "Slide Created",
      description: "A new blank slide has been added.",
    });
  };
  
  const handleNewSlideFromAI = (html: string) => {
    try {
      if (isCreatingSlideRef.current) return;
      
      isCreatingSlideRef.current = true;
      console.log("[EditorSidebar] Creating new slide from AI with HTML:", html.substring(0, 100) + "...");
      
      // Create a new slide
      const slideId = addSlide();
      
      // Update its content
      updateSlideCode(slideId, html);
      
      toast({
        title: "Slide Generated",
        description: "AI has created a new slide for you.",
      });
      
      // Reset the flag after a delay to prevent multiple fast creations
      setTimeout(() => {
        isCreatingSlideRef.current = false;
      }, 500);
    } catch (error) {
      console.error("[EditorSidebar] Error creating slide from AI:", error);
      isCreatingSlideRef.current = false;
      
      toast({
        title: "Error",
        description: "Failed to create slide from AI response.",
        variant: "destructive",
      });
    }
  };
  
  console.log("[EditorSidebar] Rendering - isProcessing from context:", isProcessing);
  
  const [activeTab, setActiveTab] = useState<string>("chat");
  const [isAiWorking, setIsAiWorking] = useState<boolean>(false);
  const [expandedFunctions, setExpandedFunctions] = useState<Record<number, boolean>>({});
  
  // Toggle function call details
  const toggleFunctionExpand = (index: number) => {
    setExpandedFunctions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Handle when AI generates slide HTML
  const handleSlideHtmlGenerated = (html: string) => {
    if (html && html.trim().length > 0) {
      getSlideHTML(html);
    }
  };

  return (
    <div className="bg-white border-l border-gray-200 w-80 h-full flex flex-col">
      {/* Include the StreamController with ref but hidden from UI */}
      {currentSlideId && <StreamController ref={streamControllerRef} slideId={currentSlideId} />}
      
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Slide Editor</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleManualAddSlide}
            title="Add new slide manually"
            disabled={isProcessing}
          >
            <PlusCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <div className="flex-1 h-[calc(100vh-12rem)] mt-4 relative" ref={scrollRef}>
          {currentSlideId ? (
            <Tabs defaultValue="chat" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <TabsList className="grid grid-cols-4 w-full">
                <TabsTrigger value="chat">
                  <MessageSquare size={16} className="mr-1" /> AI Chat
                </TabsTrigger>
                <TabsTrigger value="code">
                  <Code2 size={16} className="mr-1" /> Code
                </TabsTrigger>
                <TabsTrigger value="visual">
                  <Wand size={16} className="mr-1" /> Visual
                </TabsTrigger>
                <TabsTrigger value="thinking">
                  <Brain size={16} className="mr-1" /> Thinking
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="chat" className="flex-1 flex flex-col">
                <AskAI 
                  isAiWorking={isAiWorking}
                  onAiWorkingChange={setIsAiWorking}
                  onSlideHtmlGenerated={handleSlideHtmlGenerated}
                  streamController={streamControllerRef.current}
                />
              </TabsContent>
              
              <TabsContent value="code" className="flex-1 overflow-auto p-4">
                <CodeEditor />
              </TabsContent>
              
              <TabsContent value="visual" className="flex-1 overflow-auto p-4">
                {currentSlideId && <ASTEditor slideId={currentSlideId} />}
              </TabsContent>
              
              <TabsContent value="thinking" className="flex-1 overflow-auto p-4">
                <div className="bg-white border rounded-md shadow-sm p-4">
                  <ThinkingPanel 
                    logEntries={sampleThinkingLog}
                    functionCalls={sampleFunctionCalls}
                    expandedFunctions={expandedFunctions}
                    onToggleFunction={toggleFunctionExpand}
                    designPrinciples={designPrinciples}
                  />
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <p>No slide selected. Create one or let AI make one!</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={handleManualAddSlide}
                disabled={isProcessing}
              >
                Create a New Slide
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditorSidebar;

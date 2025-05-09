import React, { useState, useEffect, useRef } from "react";
import { useSlideContext } from "@/contexts/SlideContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle } from "lucide-react";
import AskAI from "@/components/AskAI";
import ASTEditor from "@/components/ASTEditor";
import CodeEditor from "@/components/CodeEditor";
import { useToast } from "@/hooks/use-toast";

// Header component for the sidebar
const SidebarHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 border-b border-gray-200">
    {children}
  </div>
);

// Content component for the sidebar
const SidebarContent = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 flex-1 overflow-auto">
    {children}
  </div>
);

// Footer component for the sidebar
const SidebarFooter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="p-4 border-t border-gray-200">
    {children}
  </div>
);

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
  
  const handleNewSlideFromAI = (html: string) => {
    if (isCreatingSlideRef.current) {
      console.warn("[EditorSidebar] handleNewSlideFromAI: Already creating a slide, request ignored.");
      toast({
        title: "Processing...",
        description: "AI is already generating a slide.",
      });
      return;
    }
    
    try {
      isCreatingSlideRef.current = true;
      setProcessing(true);
      console.log("[EditorSidebar] handleNewSlideFromAI: Initiating new slide creation from AI content.");
      
      const newSlideId = addSlide();

      if (newSlideId) {
        console.log(`[EditorSidebar] handleNewSlideFromAI: New slide created with ID: ${newSlideId}. Updating its CODE field.`);
        updateSlideCode(newSlideId, html);
        
        const contentFromContext = getSlideHTML(newSlideId);
        console.log(`[EditorSidebar] handleNewSlideFromAI: Content for slide ${newSlideId} from context (first 100): ${contentFromContext.substring(0,100)}... Length: ${contentFromContext.length}`);
        
        toast({
          title: "AI Slide Created",
          description: "New slide content has been applied.",
        });
      } else {
        console.error("[EditorSidebar] handleNewSlideFromAI: addSlide() did not return a valid ID.");
        toast({
          variant: "destructive",
          title: "Error Creating Slide",
          description: "Failed to obtain ID for the new slide.",
        });
      }
    } catch (error) {
      console.error("[EditorSidebar] Error in handleNewSlideFromAI:", error);
      toast({
        variant: "destructive",
        title: "Slide Creation Error",
        description: "An unexpected error occurred.",
      });
    } finally {
      setProcessing(false);
      setTimeout(() => {
        isCreatingSlideRef.current = false;
      }, 300);
    }
  };
  
  useEffect(() => {
    return () => {
      isCreatingSlideRef.current = false;
    };
  }, []);
  
  const handleManualAddSlide = () => {
    if (isProcessing) return;
    addSlide();
  };

  console.log("[EditorSidebar] Rendering - isProcessing from context:", isProcessing);

  return (
    <div className="bg-white border-l border-gray-200 w-80 h-full flex flex-col">
      <SidebarHeader>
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
      </SidebarHeader>
      
      <SidebarContent>
        <div className="flex-1 h-[calc(100vh-12rem)] mt-4 relative" ref={scrollRef}>
          {currentSlideId ? (
            <Tabs defaultValue="chat" className="flex-1 flex flex-col">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="chat">AI Chat</TabsTrigger>
                <TabsTrigger value="code">Code</TabsTrigger>
                <TabsTrigger value="visual">Visual</TabsTrigger>
              </TabsList>
              
              <TabsContent value="chat" className="flex-1 flex flex-col">
                <AskAI 
                  isAiWorking={isProcessing}
                  onAiWorkingChange={setProcessing}
                  onSlideHtmlGenerated={handleNewSlideFromAI}
                />
              </TabsContent>
              
              <TabsContent value="code" className="flex-1 overflow-auto p-4">
                <CodeEditor />
              </TabsContent>
              
              <TabsContent value="visual" className="flex-1 overflow-auto p-4">
                {currentSlideId && <ASTEditor slideId={currentSlideId} />}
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
      </SidebarContent>
      
      <SidebarFooter>
        <div className="text-xs text-gray-500">
          <p>Use AI chat for content, or edit code/visuals directly.</p>
        </div>
      </SidebarFooter>
    </div>
  );
};

export default EditorSidebar;

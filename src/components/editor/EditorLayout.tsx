import { useSidebar } from "@/components/ui/sidebar";
import EditorSidebar from "@/components/editor/EditorSidebar";
import EditorCanvas from "@/components/editor/EditorCanvas";
import EditorHeader from "@/components/editor/EditorHeader";
import { useSlideContext } from "@/contexts/SlideContext";
import { usePresentations } from "@/hooks/usePresentations";
import { 
  ResizablePanelGroup, 
  ResizablePanel, 
  ResizableHandle 
} from "@/components/ui/resizable";
import { useState } from "react";

const EditorLayout = () => {
  const [title, setTitle] = useState<string>("Untitled Presentation");
  const { 
    addSlide,
    currentTheme,
    isProcessing,
  } = useSlideContext();
  
  const { 
    handleSavePresentation,
    isLoading: isSaving 
  } = usePresentations();
  
  const handleAddSlide = () => {
    addSlide();
  };

  const handleSave = async () => {
    await handleSavePresentation(title);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="w-full">
        {/* Left Sidebar - Chat Panel */}
        <ResizablePanel defaultSize={25} minSize={15} maxSize={40} id="sidebar-panel">
          <EditorSidebar />
        </ResizablePanel>
        
        <ResizableHandle withHandle />
        
        {/* Main Content Area */}
        <ResizablePanel defaultSize={75} id="content-panel">
          <div className="flex flex-col h-full overflow-hidden">
            <EditorHeader 
              title={title}
              setTitle={setTitle}
              onAddNewSlide={handleAddSlide}
              onSavePresentation={handleSave}
              currentTheme={currentTheme || { 
                id: "default", 
                name: "Default", 
                fontFamily: "Arial, sans-serif",
                colors: {
                  primary: "#764ba2",
                  secondary: "#667eea",
                  background: "#FFFFFF",
                  text: "#333333"
                }
              }}
              onThemeChange={() => {}} // We'll implement this later
              user={{ id: "1", name: "User", email: "user@example.com" }}
              onSignOut={() => {}} // We'll implement this later
              isProcessing={isProcessing || isSaving}
            />
            <EditorCanvas />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default EditorLayout;

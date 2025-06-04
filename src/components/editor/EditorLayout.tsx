import { useSidebar } from "@/components/ui/sidebar";
import EditorSidebar from "@/components/editor/EditorSidebar";
import EditorCanvas from "@/components/editor/EditorCanvas";
import EditorHeader from "@/components/editor/EditorHeader";
import { useSlideContext } from "@/contexts/SlideContext";
import { useAuth } from "@/contexts/AuthContext";
import { usePresentations } from "@/hooks/usePresentations";
import { 
  ResizablePanelGroup, 
  ResizablePanel, 
  ResizableHandle 
} from "@/components/ui/resizable";

const EditorLayout = () => {
  const {
    addSlide,
    currentTheme,
    isProcessing,
    setCurrentTheme,
    presentationTitle,
    setPresentationTitle,
  } = useSlideContext();
  const { signOut } = useAuth();
  
  const { 
    handleSavePresentation,
    isLoading: isSaving 
  } = usePresentations();
  
  const handleAddSlide = () => {
    addSlide();
  };

  const handleSave = async () => {
    await handleSavePresentation(presentationTitle);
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
              title={presentationTitle}
              setTitle={setPresentationTitle}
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
              onThemeChange={setCurrentTheme}
              user={{ id: "1", name: "User", email: "user@example.com" }}
              onSignOut={signOut}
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

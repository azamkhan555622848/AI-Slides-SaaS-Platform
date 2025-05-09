
import { useSidebar } from "@/components/ui/sidebar";
import EditorSidebar from "@/components/editor/EditorSidebar";
import EditorCanvas from "@/components/editor/EditorCanvas";
import EditorHeader from "@/components/editor/EditorHeader";
import { useSlideContext } from "@/contexts/SlideContext";
import { 
  ResizablePanelGroup, 
  ResizablePanel, 
  ResizableHandle 
} from "@/components/ui/resizable";

const EditorLayout = () => {
  const { 
    presentationTitle,
    setPresentationTitle,
    handleAddNewSlide,
    handleSavePresentation,
    handleExport,
    currentTheme,
    handleThemeChange,
    user,
    handleSignOut,
    isProcessing,
  } = useSlideContext();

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
              onAddNewSlide={handleAddNewSlide}
              onSavePresentation={handleSavePresentation}
              currentTheme={currentTheme}
              onThemeChange={handleThemeChange}
              user={user}
              onSignOut={handleSignOut}
              isProcessing={isProcessing}
            />
            <EditorCanvas />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default EditorLayout;

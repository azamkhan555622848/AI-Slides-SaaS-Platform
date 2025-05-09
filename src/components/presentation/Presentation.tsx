
import { useEffect } from "react";
import ChatPanel from "@/components/ChatPanel";
import SlideCanvas from "@/components/SlideCanvas";
import PresentationHeader from "@/components/presentation/PresentationHeader";
import { SlideProvider, useSlideContext } from "@/contexts/SlideContext";
import { loadPresentations } from "@/services/exportService";
import { useToast } from "@/hooks/use-toast";

const PresentationContent = () => {
  const { toast } = useToast();
  const {
    slides,
    currentSlideId,
    setCurrentSlideId,
    messages,
    currentTheme,
    isProcessing,
    presentationTitle,
    setPresentationTitle,
    user,
    handleSendMessage,
    handleAddNewSlide,
    handleSavePresentation,
    handleDuplicateSlide,
    handleDeleteSlide,
    handleMoveSlide,
    handleCodeChange,
    handleThemeChange,
    handleSignOut,
    setSavedPresentations
  } = useSlideContext();

  // Load presentations from localStorage
  useEffect(() => {
    const loadedPresentations = loadPresentations();
    setSavedPresentations(loadedPresentations);
  }, [setSavedPresentations]);

  const handleFileUpload = (file: File) => {
    toast({
      title: "File Uploaded",
      description: `${file.name} has been uploaded and is ready to use in your slides.`
    });
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Chat Panel - 1/3 of the screen */}
      <div className="w-1/3 h-full">
        <ChatPanel 
          messages={messages}
          onSendMessage={handleSendMessage}
          onFileUpload={handleFileUpload}
          isLoading={isProcessing}
        />
      </div>
      
      {/* Right Content Area - 2/3 of the screen */}
      <div className="w-2/3 h-full flex flex-col">
        {/* Header with User Profile */}
        <PresentationHeader 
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
        
        {/* Slide Canvas Area */}
        <div className="flex-grow overflow-hidden">
          <SlideCanvas 
            slides={slides}
            currentSlideId={currentSlideId}
            onSlideSelect={setCurrentSlideId}
            onCodeChange={handleCodeChange}
            onDuplicateSlide={handleDuplicateSlide}
            onDeleteSlide={handleDeleteSlide}
            onMoveSlide={handleMoveSlide}
            currentTheme={currentTheme}
          />
        </div>
      </div>
    </div>
  );
};

const Presentation = () => {
  // Initial demo user
  const initialData = {
    user: {
      id: "1",
      name: "Demo User",
      email: "demo@example.com",
      subscription: "free"
    },
    presentationTitle: "AI Slide Builder Demo",
    slides: [
      {
        id: "slide1",
        title: "Introduction",
        code: `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; border-radius: 8px;">
  <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">AI Slide Builder</h1>
  <p style="font-size: 1.2rem; text-align: center; max-width: 80%;">Create beautiful presentations with AI assistance. Just describe what you want, and we'll generate the slides for you.</p>
</div>
      `
      },
      {
        id: "slide2",
        title: "Features",
        code: `
<div style="display: flex; flex-direction: column; height: 100%; background: white; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem; color: #764ba2;">Key Features</h2>
  <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
    <li>AI-powered slide generation</li>
    <li>HTML and CSS editing capabilities</li>
    <li>Live preview as you type</li>
    <li>Save and share your presentations</li>
  </ul>
</div>
      `
      }
    ],
    messages: [
      {
        id: "msg1",
        content: "Welcome to AI Slide Builder! How can I help you create your presentation today?",
        role: "assistant",
        timestamp: new Date()
      }
    ],
    currentSlideId: "slide1",
    currentTheme: {
      id: "default",
      name: "Default",
      primaryColor: "#764ba2",
      secondaryColor: "#667eea",
      fontFamily: "system-ui, -apple-system, sans-serif"
    },
    savedPresentations: []
  };

  return (
    <SlideProvider initialData={initialData}>
      <PresentationContent />
    </SlideProvider>
  );
};

export default Presentation;

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Save, Presentation } from "lucide-react";
import ThemeSelector from "@/components/ThemeSelector";
import UserProfile from "@/components/UserProfile";
import ExportMenu from "@/components/presentation/ExportMenu";
import { Theme, User } from "@/types";
import RevisionHistory from "./RevisionHistory";
import { Link } from "react-router-dom";
import { useSlideContext } from "@/contexts/SlideContext";
import { useToast } from "@/hooks/use-toast";

interface EditorHeaderProps {
  title: string;
  setTitle: (title: string) => void;
  onAddNewSlide: () => void;
  onSavePresentation: () => void;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  user: User;
  onSignOut: () => void;
  isProcessing: boolean;
}

const EditorHeader = ({
  title,
  setTitle,
  onAddNewSlide,
  onSavePresentation,
  currentTheme,
  onThemeChange,
  user,
  onSignOut,
  isProcessing
}: EditorHeaderProps) => {
  const { presentationId } = useSlideContext();
  const { toast } = useToast();
  
  const handlePresentClick = (e: React.MouseEvent) => {
    if (!presentationId) {
      e.preventDefault();
      toast({
        title: "Save Required",
        description: "Please save your presentation before presenting it.",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="h-16 border-b flex items-center justify-between px-6 bg-background">
      <div className="flex items-center gap-4">
        <Input 
          value={title} 
          onChange={(e) => setTitle(e.target.value)}
          className="max-w-[200px] h-9 text-lg font-semibold"
        />
        <Button 
          variant="outline" 
          size="sm"
          onClick={onAddNewSlide}
          className="flex items-center gap-2"
          disabled={isProcessing}
        >
          <Plus className="h-4 w-4" />
          Add Slide
        </Button>
        <ThemeSelector 
          currentTheme={currentTheme}
          onThemeChange={onThemeChange}
        />
      </div>
      
      <div className="flex items-center gap-4">
        <RevisionHistory />
        
        <Link to={`/presentation/${presentationId}`} target="_blank" onClick={handlePresentClick}>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex items-center gap-2"
          >
            <Presentation className="h-4 w-4" />
            Present
          </Button>
        </Link>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onSavePresentation}
          className="flex items-center gap-2"
          disabled={isProcessing}
        >
          <Save className="h-4 w-4" />
          Save
        </Button>
        
        <ExportMenu isProcessing={isProcessing} />
        
        <UserProfile user={user} onSignOut={onSignOut} />
      </div>
    </div>
  );
};

export default EditorHeader;

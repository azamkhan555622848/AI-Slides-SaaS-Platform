
import { useState } from "react";
import { Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Theme } from "@/types";
import ThemeSelector from "@/components/ThemeSelector";
import UserProfile from "@/components/UserProfile";
import ExportMenu from "@/components/presentation/ExportMenu";
import { useToast } from "@/hooks/use-toast";

interface PresentationHeaderProps {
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

const PresentationHeader = ({
  title,
  setTitle,
  onAddNewSlide,
  onSavePresentation,
  currentTheme,
  onThemeChange,
  user,
  onSignOut,
  isProcessing
}: PresentationHeaderProps) => {
  const { toast } = useToast();

  return (
    <div className="h-16 border-b flex items-center justify-between px-6">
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

export default PresentationHeader;

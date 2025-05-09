
import React, { useState, useEffect } from "react";
import { Keyboard } from "lucide-react";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface KeyboardShortcut {
  key: string;
  description: string;
  icon?: React.ReactNode;
}

interface KeyboardShortcutsProps {
  showAll?: boolean;
}

const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ showAll = false }) => {
  const [isVisible, setIsVisible] = useState(false);

  // Define all keyboard shortcuts
  const shortcuts: KeyboardShortcut[] = [
    { key: "→", description: "Next slide" },
    { key: "←", description: "Previous slide" },
    { key: "Space", description: "Next slide" },
    { key: "F", description: "Toggle fullscreen" },
    { key: "G", description: "Show grid view" },
    { key: "Esc", description: "Show controls / Exit mode" }
  ];

  // Show keyboard shortcuts tooltip after a short delay on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 1500);

    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Toggle visibility of keyboard shortcuts
  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  return (
    <TooltipProvider>
      <div className="fixed bottom-4 right-4 z-50">
        <Tooltip open={isVisible} onOpenChange={setIsVisible}>
          <TooltipTrigger asChild>
            <button 
              onClick={toggleVisibility}
              className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-full transition-all"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard size={18} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left" className="w-64 p-0">
            <div className="p-3">
              <h4 className="text-sm font-medium mb-2 flex items-center">
                <Keyboard size={14} className="mr-1.5" /> Keyboard Shortcuts
              </h4>
              <ul className="space-y-1.5">
                {shortcuts.map((shortcut) => (
                  <li key={shortcut.key} className="flex items-center justify-between text-xs">
                    <span>{shortcut.description}</span>
                    <kbd className="px-2 py-1 bg-muted text-muted-foreground rounded text-[10px] font-mono">
                      {shortcut.key}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

export default KeyboardShortcuts;

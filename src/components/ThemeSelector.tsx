import React from "react";
import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Theme } from "@/types";
import { cn } from "@/lib/utils";
import { defaultThemes } from "@/services/themeService";

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const ThemeSelector = ({ currentTheme, onThemeChange }: ThemeSelectorProps) => {
  // Ensure defaultThemes is defined and not empty
  const themes = Array.isArray(defaultThemes) && defaultThemes.length > 0 
    ? defaultThemes 
    : [];
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Theme
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuLabel>Select Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themes.map((theme) => {
          // Skip rendering if theme is undefined
          if (!theme) return null;
          
          // Get accent and secondary colors from the theme
          const accentColor = theme.colors?.accent || '#8B5CF6';
          const secondaryColor = theme.colors?.secondary || '#A78BFA';
          
          return (
            <DropdownMenuItem 
              key={theme.id}
              onClick={() => onThemeChange(theme)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <div 
                  className="h-4 w-4 rounded-full" 
                  style={{ 
                    background: `linear-gradient(135deg, ${accentColor} 0%, ${secondaryColor} 100%)`
                  }}
                />
                <span>{theme.name}</span>
              </div>
              {currentTheme?.id === theme.id && (
                <Check className="h-4 w-4" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ThemeSelector;

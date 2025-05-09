import { Theme } from "@/types";

export const defaultThemes: Theme[] = [
  {
    id: "default",
    name: "Default",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#8B5CF6",
      secondary: "#A78BFA"
    },
    fonts: {
      heading: "system-ui, -apple-system, sans-serif",
      body: "system-ui, -apple-system, sans-serif"
    }
  },
  {
    id: "dark",
    name: "Dark Mode",
    colors: {
      background: "#1E1E1E",
      text: "#F9F9F9",
      accent: "#1E293B",
      secondary: "#334155"
    },
    fonts: {
      heading: "system-ui, -apple-system, sans-serif",
      body: "system-ui, -apple-system, sans-serif"
    }
  },
  {
    id: "light",
    name: "Light Mode",
    colors: {
      background: "#FFFFFF",
      text: "#1E1E1E",
      accent: "#F1F5F9",
      secondary: "#E2E8F0"
    },
    fonts: {
      heading: "system-ui, -apple-system, sans-serif",
      body: "system-ui, -apple-system, sans-serif"
    }
  },
  {
    id: "colorful",
    name: "Colorful",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#F59E0B",
      secondary: "#EC4899"
    },
    fonts: {
      heading: "Georgia, serif",
      body: "Georgia, serif"
    }
  },
  {
    id: "minimal",
    name: "Minimal",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#94A3B8",
      secondary: "#CBD5E1"
    },
    fonts: {
      heading: "'Segoe UI', Tahoma, Geneva, sans-serif",
      body: "'Segoe UI', Tahoma, Geneva, sans-serif"
    }
  },
  {
    id: "elegant",
    name: "Elegant",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#1E40AF",
      secondary: "#3B82F6"
    },
    fonts: {
      heading: "Garamond, serif",
      body: "Garamond, serif"
    }
  },
  {
    id: "vibrant",
    name: "Vibrant",
    colors: {
      background: "#FFFFFF",
      text: "#333333",
      accent: "#7C3AED",
      secondary: "#F472B6"
    },
    fonts: {
      heading: "Avenir, 'Segoe UI', sans-serif",
      body: "Avenir, 'Segoe UI', sans-serif"
    }
  },
];

export function applyThemeToSlideCode(slideCode: string, theme: Theme): string {
  // This is a basic implementation - in a real app, you might want to use a proper HTML parser
  let modifiedCode = slideCode;
  
  // Extract colors from the theme
  const primaryColor = theme.colors?.accent || '#8B5CF6';
  const secondaryColor = theme.colors?.secondary || '#A78BFA';
  const fontFamily = theme.fonts?.body || "system-ui, -apple-system, sans-serif";
  
  // Add base styles to improve slide appearance
  if (!modifiedCode.includes('slide-presentation-container')) {
    modifiedCode = `<style>
  .slide-presentation-container {
    width: 100%;
    height: 100%;
    font-family: ${fontFamily};
    color: #333;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-radius: 8px;
    overflow: hidden;
    background-image: linear-gradient(0deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.95) 100%), 
                      url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='${encodeURIComponent(primaryColor)}' fill-opacity='0.05' fill-rule='evenodd'/%3E%3C/svg%3E");
  }
</style>
<div class="slide-presentation-container">${modifiedCode}</div>`;
  }
  
  // Replace gradient or solid color backgrounds with theme colors
  modifiedCode = modifiedCode.replace(
    /background: linear-gradient\([^)]+\)/g, 
    `background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
  );
  
  modifiedCode = modifiedCode.replace(
    /background: (#[a-fA-F0-9]{3,6}|rgba?\([^)]+\)|[a-zA-Z]+)/g,
    `background: ${primaryColor}`
  );
  
  // Add font-family to the main container
  modifiedCode = modifiedCode.replace(
    /<div style="/g,
    `<div style="font-family: ${fontFamily}; `
  );
  
  // Add a touch of depth with box-shadow for elements that don't have it
  modifiedCode = modifiedCode.replace(
    /<h1 style="/g,
    `<h1 style="text-shadow: 0 1px 2px rgba(0,0,0,0.1); `
  );
  
  modifiedCode = modifiedCode.replace(
    /<h2 style="/g,
    `<h2 style="text-shadow: 0 1px 1px rgba(0,0,0,0.05); `
  );
  
  // Add subtle button styling
  modifiedCode = modifiedCode.replace(
    /<button style="/g,
    `<button style="transition: all 0.2s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.1); `
  );
  
  // Add subtle transition effects for images
  modifiedCode = modifiedCode.replace(
    /<img style="/g,
    `<img style="transition: all 0.3s ease; `
  );
  
  return modifiedCode;
}

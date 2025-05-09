import { Slide } from "@/types";
import { toast } from "@/hooks/use-toast";
import { defaultThemes } from "@/services/themeService";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import pptxgen from "pptxgenjs";

export async function exportToPDF(slides: Slide[], title: string = "Presentation") {
  try {
    toast({
      title: "Preparing PDF Export",
      description: "Your presentation is being converted to PDF...",
    });
    
    // Create a new PDF document
    const pdf = new jsPDF("landscape", "pt", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    
    // Process each slide
    for (let i = 0; i < slides.length; i++) {
      // Create a temporary container for the slide
      const container = document.createElement("div");
      container.innerHTML = slides[i].code;
      container.style.width = "1024px";
      container.style.height = "768px";
      container.style.position = "absolute";
      container.style.left = "-9999px";
      document.body.appendChild(container);
      
      // Render the slide to canvas
      const canvas = await html2canvas(container, {
        scale: 1,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff"
      });
      
      // Add the slide to the PDF
      const imgData = canvas.toDataURL("image/jpeg", 0.9);
      pdf.addImage(imgData, "JPEG", 0, 0, width, height, undefined, "FAST");
      
      // Clean up
      document.body.removeChild(container);
      
      // Add a new page if this is not the last slide
      if (i < slides.length - 1) {
        pdf.addPage();
      }
    }
    
    // Save the PDF
    pdf.save(`${title.replace(/\s+/g, "_")}.pdf`);
    
    toast({
      title: "PDF Export Complete",
      description: `${title}.pdf has been downloaded.`,
    });
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    toast({
      title: "Export Failed",
      description: "There was an error exporting your presentation to PDF.",
      variant: "destructive",
    });
  }
}

export async function exportToPPTX(slides: Slide[], title: string = "Presentation") {
  try {
    toast({
      title: "Preparing PowerPoint Export",
      description: "Your presentation is being converted to PowerPoint...",
    });
    
    // Create a new PowerPoint presentation
    const pptx = new pptxgen();
    
    // Set presentation properties
    pptx.title = title;
    
    // Process each slide
    for (let i = 0; i < slides.length; i++) {
      // Create a temporary container for the slide
      const container = document.createElement("div");
      container.innerHTML = slides[i].code;
      container.style.width = "1024px";
      container.style.height = "768px";
      container.style.position = "absolute";
      container.style.left = "-9999px";
      document.body.appendChild(container);
      
      // Extract slide title from content or use default
      const slideTitle = slides[i].title || `Slide ${i + 1}`;
      
      // Create a new slide in the presentation
      const slide = pptx.addSlide();
      
      // Render the slide to canvas
      const canvas = await html2canvas(container, {
        scale: 1,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff"
      });
      
      // Convert canvas to base64 image
      const imgData = canvas.toDataURL("image/png");
      
      // Add the slide image to the PowerPoint slide
      slide.addImage({ data: imgData, x: 0, y: 0, w: "100%", h: "100%" });
      
      // Add title as a text box if available
      if (slideTitle && slideTitle !== `Slide ${i + 1}`) {
        slide.addText(slideTitle, { 
          x: 0.5, 
          y: 0.1, 
          w: "95%", 
          fontSize: 24, 
          bold: true,
          align: "center",
          color: "363636"
        });
      }
      
      // Clean up
      document.body.removeChild(container);
    }
    
    // Save the PowerPoint file - FIX: Use object format for writeFile
    pptx.writeFile({ fileName: `${title.replace(/\s+/g, "_")}.pptx` });
    
    toast({
      title: "PowerPoint Export Complete",
      description: `${title}.pptx has been downloaded.`,
    });
  } catch (error) {
    console.error("Error exporting to PPTX:", error);
    toast({
      title: "Export Failed",
      description: "There was an error exporting your presentation to PowerPoint.",
      variant: "destructive",
    });
  }
}

// Basic storage service for saving presentations
export function savePresentation(title: string, slides: Slide[]) {
  try {
    const presentationData = {
      id: Date.now().toString(),
      title,
      slides,
      theme: defaultThemes[0],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // In a real app, this would save to a database
    // For now, we'll use localStorage
    const savedPresentations = JSON.parse(localStorage.getItem("presentations") || "[]");
    savedPresentations.push(presentationData);
    localStorage.setItem("presentations", JSON.stringify(savedPresentations));
    
    toast({
      title: "Presentation Saved",
      description: `${title} has been saved successfully.`,
    });
    
    return presentationData;
  } catch (error) {
    console.error("Error saving presentation:", error);
    toast({
      title: "Save Failed",
      description: "There was an error saving your presentation.",
      variant: "destructive",
    });
    return null;
  }
}

export function loadPresentations() {
  try {
    const savedPresentations = JSON.parse(localStorage.getItem("presentations") || "[]");
    return savedPresentations;
  } catch (error) {
    console.error("Error loading presentations:", error);
    toast({
      title: "Load Failed",
      description: "There was an error loading your presentations.",
      variant: "destructive",
    });
    return [];
  }
}

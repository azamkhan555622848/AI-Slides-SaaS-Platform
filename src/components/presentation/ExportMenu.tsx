
import { FileText, FileType, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useSlideContext } from "@/contexts/SlideContext";
import { useState } from "react";

interface ExportMenuProps {
  isProcessing: boolean;
}

const ExportMenu = ({ isProcessing }: ExportMenuProps) => {
  const { handleExport } = useSlideContext();
  const [currentExport, setCurrentExport] = useState<string | null>(null);
  
  const handleExportFormat = async (format: "pdf" | "pptx") => {
    setCurrentExport(format);
    await handleExport(format);
    setCurrentExport(null);
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2" disabled={isProcessing || !!currentExport}>
          <Download className="h-4 w-4" />
          {currentExport ? `Exporting ${currentExport.toUpperCase()}...` : "Export"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => handleExportFormat("pdf")} 
          className="flex items-center gap-2"
          disabled={isProcessing || !!currentExport}
        >
          <FileText className="h-4 w-4" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleExportFormat("pptx")} 
          className="flex items-center gap-2"
          disabled={isProcessing || !!currentExport}
        >
          <FileType className="h-4 w-4" />
          Export as PowerPoint
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ExportMenu;

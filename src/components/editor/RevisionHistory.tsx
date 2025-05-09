
import { useState } from "react";
import { 
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History } from "lucide-react";
import { getRevisions, restoreRevision, Revision } from "@/services/revisionService";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useSlideContext } from "@/contexts/SlideContext";

const RevisionHistory = () => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const { 
    presentationId, 
    setSlides, 
    setCurrentTheme, 
    setPresentationTitle 
  } = useSlideContext();
  
  const loadRevisions = () => {
    if (presentationId) {
      const loadedRevisions = getRevisions(presentationId);
      setRevisions(loadedRevisions);
    }
  };
  
  const handleRestore = (revision: Revision) => {
    const { slides, theme, title } = restoreRevision(revision);
    
    setSlides(slides);
    setCurrentTheme(theme);
    setPresentationTitle(title);
    
    toast({
      title: "Revision Restored",
      description: `Restored presentation from ${format(new Date(revision.timestamp), "MMM d, yyyy h:mm a")}`,
    });
    
    setOpen(false);
  };
  
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-2"
          onClick={loadRevisions}
        >
          <History className="h-4 w-4" />
          History
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[350px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>Revision History</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-6rem)] mt-6">
          {revisions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No revision history found for this presentation.
            </div>
          ) : (
            <div className="space-y-3">
              {revisions.map((revision) => (
                <div key={revision.id} className="border rounded-md p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">{revision.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(revision.timestamp), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleRestore(revision)}
                    >
                      Restore
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {revision.slides.length} slides
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default RevisionHistory;

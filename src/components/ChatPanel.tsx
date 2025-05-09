
import { useState, useEffect } from "react";
import { Message } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronDown, Upload, Send, PlusCircle, Loader2, AlertCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { checkMessageLimit } from "@/services/messageService";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onFileUpload: (file: File) => void;
  isLoading?: boolean;
}

const ChatPanel = ({ messages, onSendMessage, onFileUpload, isLoading = false }: ChatPanelProps) => {
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [canSendMessage, setCanSendMessage] = useState(true);
  const { profile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Check if user can send messages when component mounts
    const verifyMessageLimit = async () => {
      const hasAvailableMessages = await checkMessageLimit();
      setCanSendMessage(hasAvailableMessages);
      
      if (!hasAvailableMessages && profile) {
        toast({
          title: "Message Limit Reached",
          description: `You've reached your ${profile.subscription} plan limit of ${profile.message_limit} messages.`,
          variant: "destructive"
        });
      }
    };
    
    verifyMessageLimit();
  }, [profile, toast]);

  const handleSendMessage = async () => {
    if (input.trim() && !isLoading && canSendMessage) {
      // Check message limit again right before sending
      const canSend = await checkMessageLimit();
      if (!canSend) {
        setCanSendMessage(false);
        toast({
          title: "Message Limit Reached",
          description: "You've reached your message limit. Please upgrade your plan to continue.",
          variant: "destructive"
        });
        return;
      }
      
      onSendMessage(input);
      setInput("");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileUpload(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full border-r">
      <div className="p-4 border-b bg-background">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Presentations</h2>
          <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0">
            <PlusCircle className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-col gap-1">
          <Button variant="ghost" className="justify-start rounded-md h-auto py-2">
            <span className="flex-1 text-left">Slide Builder Demo</span>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
          <Button variant="ghost" className="justify-start rounded-md text-muted-foreground h-auto py-2">
            <span className="flex-1 text-left">Technical Documentation</span>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </div>
      </div>
      
      <Separator />
      
      <ScrollArea className="flex-grow p-4">
        <div className="flex flex-col gap-4">
          {messages.map((message) => (
            <div 
              key={message.id}
              className={cn(
                "p-3 rounded-lg max-w-[85%]",
                message.role === "user" 
                  ? "bg-primary text-primary-foreground self-end"
                  : "bg-muted self-start"
              )}
            >
              <p>{message.content}</p>
              <span className="text-xs opacity-70 block mt-1">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
      
      {!canSendMessage && profile && (
        <Alert variant="destructive" className="mx-4 mt-2">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Message Limit Reached</AlertTitle>
          <AlertDescription>
            You've reached your {profile.subscription} plan limit of {profile.message_limit} messages.
            Please upgrade your plan to continue.
          </AlertDescription>
        </Alert>
      )}
      
      <div className="p-4 border-t bg-background">
        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={canSendMessage 
              ? "Ask AI to create or modify slides..." 
              : "Message limit reached. Please upgrade your plan."}
            className="resize-none min-h-[80px] pr-8"
            disabled={isLoading || !canSendMessage}
          />
          <div className="absolute bottom-2 right-2 flex gap-2">
            <label htmlFor="file-upload" className={cn(
              "cursor-pointer",
              (isLoading || !canSendMessage) && "opacity-50 cursor-not-allowed"
            )}>
              <Upload className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
            </label>
            <input
              id="file-upload"
              type="file"
              className="hidden"
              onChange={handleFileChange}
              disabled={isLoading || !canSendMessage}
            />
          </div>
        </div>
        <div className="flex justify-between mt-2">
          {selectedFile && (
            <span className="text-sm text-muted-foreground">{selectedFile.name}</span>
          )}
          <Button 
            onClick={handleSendMessage} 
            className="ml-auto flex items-center gap-2"
            disabled={!input.trim() || isLoading || !canSendMessage}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isLoading ? "Processing..." : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;

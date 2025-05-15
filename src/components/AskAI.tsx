/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-ignore
import React, { useState, useEffect, useRef } from "react";
// @ts-ignore
import { Sparkles, Send, Code, X, Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
// Use cn from utils instead of classnames
import { cn } from "@/lib/utils";
// Use toast from ui/toast instead of react-toastify
import { useToast } from "@/hooks/use-toast";

// Fix the import paths
import { defaultHTML } from "@/utils/consts";
// We'll create a simplified version of these
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { StreamControllerRef } from "@/components/editor/EditorSidebar";

// DeepSeek API details
// API key is now read from environment variables (Vite)
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// Logging for debugging
console.log("AskAI Component: Attempting to load DEEPSEEK_API_KEY from .env via import.meta.env.VITE_DEEPSEEK_API_KEY");
console.log("AskAI Component: Loaded DEEPSEEK_API_KEY:", DEEPSEEK_API_KEY ? "Key Loaded (First 5 chars: " + DEEPSEEK_API_KEY.substring(0,5) + "...)" : "Key NOT Loaded or Empty");

// Helper function to unescape HTML entities
const unescapeHtml = (html: string): string => {
  if (!html || typeof html !== 'string') return "";
  let unescapedHtml = html;
  // Iteratively unescape &amp; first to handle multiple levels of escaping for ampersands
  while (unescapedHtml.includes("&amp;")) {
    unescapedHtml = unescapedHtml.replace(/&amp;/g, '&');
  }
  // Then unescape other common entities
  unescapedHtml = unescapedHtml
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#039;/g, "'"); // Also handle numeric entity for apostrophe
  return unescapedHtml;
};

// Simple success audio implementation
const playSuccessSound = () => {
  const audio = new Audio();
  audio.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==";
  audio.volume = 0.5;
  audio.play().catch(err => console.error("Failed to play success sound", err));
};

// Simple modal component for pro users
const ProModal = ({ open, onClose }: { open: boolean, onClose: (val: boolean) => void, html?: string }) => {
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full">
        <h2 className="text-xl font-semibold mb-4">Upgrade to Pro</h2>
        <p className="mb-4">You've reached the limit of your current plan. Upgrade to Pro for unlimited access.</p>
        <div className="flex justify-end gap-2">
          <Button 
            variant="outline" 
            onClick={() => onClose(false)}
            className="bg-gray-200 text-gray-800 hover:bg-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={() => onClose(false)}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            Upgrade
          </Button>
        </div>
      </div>
    </div>
  );
};

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isThinking?: boolean;
  isError?: boolean;
}

// At the top of the file, define the props interface
export interface AskAIProps {
  isAiWorking: boolean;
  onAiWorkingChange: (isProcessing: boolean) => void;
  onSlideHtmlGenerated: (html: string) => void;
  streamController?: StreamControllerRef | null;
}

/**
 * AskAI component for interacting with AI to generate slide content
 */
const AskAI: React.FC<AskAIProps> = ({
  isAiWorking,
  onAiWorkingChange,
  onSlideHtmlGenerated,
  streamController
}) => {
  const [prompt, setPrompt] = useState<string>("");
  const [conversation, setConversation] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [openProModal, setOpenProModal] = useState(false);
  const { toast } = useToast();

  // Scroll to bottom of messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation]);

  // Focus the input field when the component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!prompt.trim() || isAiWorking) return;
    
    const userMessage = prompt.trim();
    setConversation(prev => [...prev, { role: 'user', content: userMessage }]);
    setPrompt("");
    setIsThinking(true);
    onAiWorkingChange(true);
    
    try {
      console.log("[AskAI] handleSubmit: Calling DeepSeek API with message:", userMessage);
      
      // Use mock implementation if API key is not available from .env
      if (!DEEPSEEK_API_KEY) {
        console.log("[AskAI] handleSubmit: Using MOCK implementation because DEEPSEEK_API_KEY is missing from .env or is empty.");
        await mockGenerateSlide(userMessage);
      } else {
        console.log("[AskAI] handleSubmit: Attempting to use REAL DeepSeek API with key from .env.");
        await callDeepSeekAPI(userMessage);
      }
    } catch (error) {
      console.error('Error calling DeepSeek API:', error);
      setConversation(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: 'Sorry, I encountered an error while processing your request. Please try again.' 
        }
      ]);
    } finally {
      setIsThinking(false);
      onAiWorkingChange(false);
    }
  };

  // Mock implementation that doesn't require an API key
  const mockGenerateSlide = async (userMessage: string) => {
    console.log("Using mock implementation to generate slide");
    
    // Generate HTML chunks to simulate streaming
    const mockHtmlChunks = [
      `<html>\n<body>\n<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;background:linear-gradient(135deg,#f5f7fa,#c3cfe2);padding:2rem;">`,
      `\n\n<h1 style="font-size:2.5rem;color:#333;margin-bottom:1rem;">${userMessage}</h1>`,
      `\n\n<div style="display:flex;gap:2rem;flex-wrap:wrap;justify-content:center;">`,
      `\n\n<div style="background:white;padding:1.5rem;border-radius:8px;box-shadow:0 4px 6px rgba(0,0,0,0.1);width:280px;">`,
      `\n<h3 style="color:#4a6fa5;margin-bottom:0.8rem;">Key Point 1</h3>`,
      `\n<p>Information about ${userMessage} point 1.</p>`,
      `\n</div>`,
      `\n\n<div style="background:white;padding:1.5rem;border-radius:8px;box-shadow:0 4px 6px rgba(0,0,0,0.1);width:280px;">`,
      `\n<h3 style="color:#4a6fa5;margin-bottom:0.8rem;">Key Point 2</h3>`,
      `\n<p>Information about ${userMessage} point 2.</p>`,
      `\n</div>`,
      `\n</div>\n</div>\n</body>\n</html>`
    ];
    
    let completeHtml = '';
    
    // Simulate incremental updates
    for (const chunk of mockHtmlChunks) {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      completeHtml += chunk;
      
      // If stream controller is available, send chunk through it
      if (streamController) {
        streamController.addChunk(chunk);
      }
    }
    
    // Add AI response to conversation
    setConversation(prev => [
      ...prev, 
      { 
        role: 'assistant', 
        content: `I've created a slide based on your request: "${userMessage}"` 
      }
    ]);
    
    // Generate the slide with the complete HTML
    onSlideHtmlGenerated(completeHtml);
    
    // Play success sound
    playSuccessSound();
    
    // Show toast notification
    toast({
      title: "Slide Created",
      description: "Your new slide has been created successfully!",
    });
  };

  // Function to call the DeepSeek API
  const callDeepSeekAPI = async (userMessage: string) => {
    console.log("[AskAI] callDeepSeekAPI: Entered function.");
    if (!DEEPSEEK_API_KEY) { // Check if key is falsy (not loaded from .env)
      console.error("[AskAI] callDeepSeekAPI: DeepSeek API key is NOT LOADED from .env or is empty. Cannot make a real API call.");
      setConversation(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: 'API key is missing. Please configure the DeepSeek API key.' 
        }
      ]);
      return;
    }

    // At this point, DEEPSEEK_API_KEY is guaranteed to be a non-empty string 
    // and not the placeholder, so we can safely use it.

    try {
      // Define the system message that gives instructions to the AI
      const systemMessage = {
        role: "system", 
        content: `You are an expert AI slide designer specializing in creating SINGLE, visually stunning, and highly engaging HTML slides. Your output must be a complete HTML document (<html>...</html>).

        Core Directives:
        1.  **Single Slide Output**: ALWAYS generate ONE complete HTML slide per request. Do not create multiple slides or a presentation structure.
        2.  **HTML Only**: Your entire response MUST be the HTML code for the slide. NO explanations, apologies, or any other text outside the <html> tags.
        3.  **Inline CSS is Mandatory**: ALL styling MUST be inline CSS. Do not use <style> blocks or external stylesheets.
        4.  **Content Relevance**: The slide content must directly and comprehensively address the user's specific request.
        5.  **Specificity Over Generic**: Avoid generic templates. Tailor every design to the unique topic provided.
        6.  **Rich Visuals & Layouts**: This is crucial. Do not just create text on a colored background. Employ creative and modern design principles:
            *   **Layout**: Use flexbox or grid for sophisticated layouts (e.g., multi-column, sidebars, hero sections with text overlays).
            *   **Visual Elements**: Incorporate illustrative visuals. This can be achieved through:
                *   **Styled Divs**: Use divs with creative inline CSS (gradients, borders, shadows, border-radius, transforms) to represent shapes, containers, or abstract visuals that enhance the topic.
                *   **SVG Icons/Graphics**: If possible and simple enough to be inline, embed SVG for icons or small graphics relevant to the content. (e.g. <svg>...</svg>).
                *   **Image Placeholders (Sparingly)**: If an actual image is essential and you cannot generate SVG, use a descriptive placeholder image URL from a service like unsplash.it or placehold.co, ensuring it fits the context (e.g., https://placehold.co/600x400/EFEFEF/AAAAAA&text=Relevant+Diagram).
            *   **Typography**: Use varied font sizes, weights, and contrasting colors for clear hierarchy and visual appeal. Ensure text is legible.
            *   **Color Palettes**: Choose harmonious and modern color palettes that fit the slide's topic and tone. Use gradients where appropriate.
            *   **Spacing & Alignment**: Utilize padding, margins, and alignment effectively for a clean, professional look.
        7.  **No JavaScript**: Do not include any <script> tags or JavaScript code.
        8.  **Accessibility (Basic)**: Use semantic HTML where appropriate (h1-h6 for titles, p for text, ul/ol for lists). For images, include meaningful alt text.

        Slide Structure Expectation (Conceptual Example - adapt creatively):
        <html>
        <body style="margin:0; font-family: Arial, sans-serif;">
        <div style="width:100%; height:100vh; display:flex; flex-direction:column; justify-content:center; align-items:center; background:linear-gradient(135deg, #6B73FF 0%, #000DFF 100%); color:white; padding:40px; box-sizing:border-box;">
          <h1 style="font-size:3.5em; margin-bottom:20px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">Topic: User's Request Here</h1>
          <div style="display:flex; width:100%; max-width:1000px; gap:30px;">
            <div style="flex:1; background:rgba(255,255,255,0.1); padding:20px; border-radius:10px; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
              <h2 style="font-size:1.8em; margin-bottom:15px; border-bottom: 2px solid rgba(255,255,255,0.5); padding-bottom:10px;">Key Point 1</h2>
              <p style="font-size:1.1em; line-height:1.6;">Detailed explanation for point 1, possibly with a relevant styled div or SVG icon for visual emphasis.</p>
            </div>
            <div style="flex:1; background:rgba(255,255,255,0.1); padding:20px; border-radius:10px; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
              <h2 style="font-size:1.8em; margin-bottom:15px; border-bottom: 2px solid rgba(255,255,255,0.5); padding-bottom:10px;">Visual Representation</h2>
              <div style="width:100%; height:200px; background:#fff; border-radius:8px; display:flex; justify-content:center; align-items:center; color:#333;">
                (Placeholder for an SVG, a complex styled div representing a chart/diagram, or an image placeholder)
              </div>
            </div>
          </div>
          <p style="margin-top:30px; font-size:0.9em; opacity:0.8;">Footer text or a concluding remark.</p>
        </div>
        </body>
        </html>
        Remember: The user wants a visually impressive and informative single slide. Focus on quality design and direct relevance.`
      };

      // Format user message to specifically ask for slide creation
      const formattedUserMessage = {
        role: "user",
        content: `Create a visually appealing slide about: ${userMessage}`
      };
      
      // Since we've passed the checks, DEEPSEEK_API_KEY is a string here.
      const apiKeyPreview = (typeof DEEPSEEK_API_KEY === 'string' && DEEPSEEK_API_KEY.length > 5) 
                            ? `${DEEPSEEK_API_KEY.substring(0, 5)}...` 
                            : "(Key too short, not a string, or not loaded)";
      console.log(`[AskAI] callDeepSeekAPI: Making ACTUAL API request to DeepSeek with key: ${apiKeyPreview}`);
      
      // Configure the API request
      const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [systemMessage, formattedUserMessage],
          temperature: 0.7,
          max_tokens: 2000
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`DeepSeek API error: ${errorData.error?.message || response.statusText}`);
      }
      
      const data = await response.json();
      console.log("DeepSeek API response:", data);
      
      const aiResponse = data.choices[0]?.message?.content || "I couldn't generate a slide at this time.";
      
      // Extract HTML from the response
      const htmlMatchRegex = /<html>[\s\S]*?<\/html>/i;
      const htmlMatch = aiResponse.match(htmlMatchRegex);
      
      let slideHtml = '';
      if (htmlMatch) {
        slideHtml = unescapeHtml(htmlMatch[0]);
        console.log("[AskAI] Extracted HTML from response (first 300 chars):", slideHtml.substring(0, 300) + (slideHtml.length > 300 ? "..." : ""));
        // Add a more specific log for style attributes
        const styleAttrMatch = slideHtml.match(/style=("[^"]*"|'[^']*')/i);
        if (styleAttrMatch && styleAttrMatch[0]) {
          console.log("[AskAI] First detected style attribute in extracted HTML:", styleAttrMatch[0].substring(0,100) + "...");
        }
        
        // Add the AI response to the conversation
        setConversation(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: `I've created a slide based on your request: "${userMessage}"` 
          }
        ]);
        
        // If we have a stream controller, break the HTML into chunks
        if (streamController) {
          // Split HTML in logical chunks for streaming
          const chunks = splitHtmlIntoChunks(slideHtml);
          
          for (const chunk of chunks) {
            // Process each chunk with a small delay to simulate streaming
            await new Promise(resolve => setTimeout(resolve, 100));
            streamController.addChunk(chunk);
          }
        }
        
        // Send the complete HTML to the parent component to create a new slide
        onSlideHtmlGenerated(slideHtml);
        
        // Play a success sound
        playSuccessSound();
        
        toast({
          title: "Slide Created",
          description: "Your new slide has been created successfully!",
        });
      } else {
        console.error("No HTML found in AI response");
        // If no HTML was found, use the entire AI response
        setConversation(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: aiResponse 
          }
        ]);
        
        toast({
          variant: "destructive",
          title: "No slide HTML found",
          description: "The AI didn't generate valid HTML. Please try a different prompt.",
        });
      }
    } catch (error) {
      console.error("Error calling DeepSeek API:", error);
      setConversation(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}` 
        }
      ]);
      
      toast({
        variant: "destructive",
        title: "API Error",
        description: error instanceof Error ? error.message : 'Failed to call the DeepSeek API',
      });
    }
  };

  // Function to split HTML into logical chunks for streaming
  const splitHtmlIntoChunks = (html: string): string[] => {
    // Attempt to split into more meaningful segments. This is still heuristic.
    // Regex to find tags and the content that follows them, or just tags.
    const segmentRegex = /(<\/?(?:html|body|div|h[1-6]|p|ul|ol|li|table|tr|td|img)[^>]*>|[^<]+)/gi;
    const parts = html.match(segmentRegex) || [];

    const chunks: string[] = [];
    let currentChunk = '';
    const MIN_CHUNK_SIZE = 50; // Minimum characters to try and accumulate
    const MAX_CHUNK_SIZE = 200; // Maximum size before forcing a chunk

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentChunk += part;

      // Determine if it's a good time to make a chunk
      // 1. If the current chunk is reasonably large
      // 2. Or if we are at the end of the HTML
      // 3. Or if the part is a significant closing tag (heuristic)
      if (currentChunk.length >= MIN_CHUNK_SIZE && 
          (currentChunk.length >= MAX_CHUNK_SIZE || 
           part.match(/<\/(html|body|div|h[1-6]|p|ul|ol)>/i) || 
           i === parts.length - 1)) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
          currentChunk = '';
        }
      }
    }

    // Add any remaining content from currentChunk
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    // If no chunks were made (e.g., very short HTML), push the whole thing
    if (chunks.length === 0 && html.trim()) {
      chunks.push(html.trim());
    }

    return chunks;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Conversation area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversation.length === 0 ? (
          <div className="text-center text-gray-500 my-8">
            <p>Ask the AI to create a slide for you.</p>
            <p className="text-sm mt-2">Try: "Create a slide about climate change" or "Make a comparison slide for different programming languages"</p>
          </div>
        ) : (
          conversation.map((message, index) => (
            <div 
              key={index} 
              className={`p-3 rounded-lg ${
                message.role === 'user' 
                  ? 'bg-blue-100 ml-8' 
                  : 'bg-gray-100 mr-8'
              }`}
            >
              <p className="text-sm font-semibold mb-1">
                {message.role === 'user' ? 'You' : 'AI'}
              </p>
              <p>{message.content}</p>
            </div>
          ))
        )}
        
        {isThinking && (
          <div className="p-3 rounded-lg bg-gray-100 mr-8 flex items-center">
            <p className="text-sm font-semibold mr-2">AI</p>
            <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
            <p className="ml-2">Thinking...</p>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input area */}
      <form 
        onSubmit={handleSubmit} 
        className={`p-4 border-t border-gray-200 flex items-center gap-2 ${isAiWorking ? 'opacity-70' : ''}`}
      >
        <Input
          ref={inputRef}
          type="text"
          placeholder={isAiWorking ? "AI is working..." : "Ask DeepSeek AI to create a slide..."}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isAiWorking}
          className="flex-1"
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={isAiWorking || !prompt.trim()}
        >
          {isAiWorking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
      
      {/* Pro modal */}
      <ProModal 
        open={openProModal} 
        onClose={() => setOpenProModal(false)} 
      />
    </div>
  );
};

export default AskAI; 
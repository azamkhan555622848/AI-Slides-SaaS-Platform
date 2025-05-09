import React, { useState, useEffect } from 'react';
import { useSlideContext } from '@/contexts/SlideContext';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';

const CodeEditor: React.FC = () => {
  const { currentSlideId, getSlideHTML, updateSlideHTML } = useSlideContext();
  const [code, setCode] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (currentSlideId) {
      // Load the HTML for the current slide
      const html = getSlideHTML(currentSlideId);
      setCode(html);
    }
  }, [currentSlideId, getSlideHTML]);

  const handleSave = () => {
    if (!currentSlideId) return;
    
    setIsSaving(true);
    
    try {
      updateSlideHTML(currentSlideId, code);
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    } catch (error) {
      console.error('Error saving HTML:', error);
      setIsSaving(false);
    }
  };

  if (!currentSlideId) {
    return <div className="p-4 text-gray-500">No slide selected</div>;
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium">HTML Editor</h3>
        <Button 
          size="sm" 
          onClick={handleSave}
          disabled={isSaving}
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
      
      <Textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="flex-1 font-mono text-sm min-h-[300px] resize-none"
        placeholder="Edit your slide HTML here..."
      />
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Edit the HTML directly to modify your slide content.</p>
      </div>
    </div>
  );
};

export default CodeEditor; 
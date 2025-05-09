import React, { useState, useEffect, useRef } from 'react';
import { SlideAST } from '@/types/ast';
import { useSlideContext } from '@/contexts/SlideContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  Pencil, 
  Image, 
  List, 
  ListOrdered, 
  Type, 
  BarChart, 
  Plus, 
  Save,
  X
} from 'lucide-react';

interface ASTEditorProps {
  slideId: string;
}

const ASTEditor: React.FC<ASTEditorProps> = ({ slideId }) => {
  const { getSlideAST, updateAST } = useSlideContext();
  const [ast, setAst] = useState<SlideAST[]>([]);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number | null>(null);
  const [editingNode, setEditingNode] = useState<SlideAST | null>(null);
  const [newNodeType, setNewNodeType] = useState<string>('title');
  const [showAddNode, setShowAddNode] = useState(false);

  // Load AST when slideId changes
  useEffect(() => {
    if (slideId) {
      const slideAst = getSlideAST(slideId);
      setAst(slideAst);
    }
  }, [slideId, getSlideAST]);

  // Setup communication with the iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Make sure the message is from our iframe
      if (event.data && event.data.type === 'selectNode') {
        // The iframe has sent us a node selection event
        const { index } = event.data;
        setSelectedNodeIndex(index);
        if (index !== null && index >= 0 && index < ast.length) {
          setEditingNode({ ...ast[index] });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [ast]);

  // Save AST changes back to the slide
  const saveChanges = () => {
    updateAST(slideId, (currentAst) => {
      // Create a new array to avoid mutating the original
      const newAst = [...currentAst];
      
      // If we're editing an existing node
      if (selectedNodeIndex !== null && editingNode) {
        newAst[selectedNodeIndex] = editingNode;
      }
      
      return newAst;
    });
    
    // Reset state
    setSelectedNodeIndex(null);
    setEditingNode(null);
  };

  // Add a new node to the AST
  const addNewNode = () => {
    let newNode: SlideAST;
    
    switch (newNodeType) {
      case 'title':
        newNode = { type: 'title', text: 'New Title' };
        break;
      case 'text':
        newNode = { type: 'text', text: 'New paragraph text' };
        break;
      case 'image':
        newNode = { type: 'image', src: 'https://via.placeholder.com/300', alt: 'Placeholder image' };
        break;
      case 'list':
        newNode = { type: 'list', ordered: false, items: ['Item 1', 'Item 2', 'Item 3'] };
        break;
      case 'chart':
        newNode = { 
          type: 'chart', 
          kind: 'bar',
          data: {
            labels: ['Category 1', 'Category 2', 'Category 3'],
            values: [10, 20, 15]
          }
        };
        break;
      default:
        newNode = { type: 'text', text: 'New text' };
    }
    
    updateAST(slideId, (currentAst) => {
      return [...currentAst, newNode];
    });
    
    // Refresh the AST
    setAst(getSlideAST(slideId));
    setShowAddNode(false);
  };

  // Delete the selected node
  const deleteNode = () => {
    if (selectedNodeIndex === null) return;
    
    updateAST(slideId, (currentAst) => {
      const newAst = [...currentAst];
      newAst.splice(selectedNodeIndex, 1);
      return newAst;
    });
    
    // Refresh and reset
    setAst(getSlideAST(slideId));
    setSelectedNodeIndex(null);
    setEditingNode(null);
  };

  // Handle field changes when editing a node
  const handleFieldChange = (field: string, value: any) => {
    if (!editingNode) return;
    
    setEditingNode(prev => {
      if (!prev) return null;
      
      // Create a copy of the editing node with the updated field
      const updated = { ...prev } as any;
      
      // Handle nested properties
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        updated[parent] = { ...updated[parent], [child]: value };
      } else {
        updated[field] = value;
      }
      
      return updated as SlideAST;
    });
  };

  // Handle list item changes
  const handleListItemChange = (index: number, value: string) => {
    if (!editingNode || editingNode.type !== 'list') return;
    
    setEditingNode(prev => {
      if (!prev || prev.type !== 'list') return prev;
      
      const newItems = [...prev.items];
      newItems[index] = value;
      
      return { ...prev, items: newItems };
    });
  };

  // Add a new list item
  const addListItem = () => {
    if (!editingNode || editingNode.type !== 'list') return;
    
    setEditingNode(prev => {
      if (!prev || prev.type !== 'list') return prev;
      
      return { ...prev, items: [...prev.items, 'New item'] };
    });
  };

  // Remove a list item
  const removeListItem = (index: number) => {
    if (!editingNode || editingNode.type !== 'list') return;
    
    setEditingNode(prev => {
      if (!prev || prev.type !== 'list') return prev;
      
      const newItems = [...prev.items];
      newItems.splice(index, 1);
      
      return { ...prev, items: newItems };
    });
  };

  // Render editor UI for the selected node type
  const renderNodeEditor = () => {
    if (!editingNode) return null;
    
    switch (editingNode.type) {
      case 'title':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title-text">Title Text</Label>
              <Textarea
                id="title-text"
                value={editingNode.text}
                onChange={(e) => handleFieldChange('text', e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
        );
        
      case 'text':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="paragraph-text">Paragraph Text</Label>
              <Textarea
                id="paragraph-text"
                value={editingNode.text}
                onChange={(e) => handleFieldChange('text', e.target.value)}
                className="min-h-[150px]"
              />
            </div>
          </div>
        );
        
      case 'image':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="image-src">Image URL</Label>
              <Input
                id="image-src"
                value={editingNode.src}
                onChange={(e) => handleFieldChange('src', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image-alt">Alt Text</Label>
              <Input
                id="image-alt"
                value={editingNode.alt || ''}
                onChange={(e) => handleFieldChange('alt', e.target.value)}
              />
            </div>
            <div className="mt-4">
              <img 
                src={editingNode.src} 
                alt={editingNode.alt || 'Preview'} 
                className="max-w-full h-auto max-h-[200px] object-contain"
              />
            </div>
          </div>
        );
        
      case 'list':
        return (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="list-type">List Type</Label>
              <Select
                value={editingNode.ordered ? 'ordered' : 'unordered'}
                onValueChange={(value) => handleFieldChange('ordered', value === 'ordered')}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="List Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unordered">Bullet List</SelectItem>
                  <SelectItem value="ordered">Numbered List</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>List Items</Label>
              {editingNode.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    value={item}
                    onChange={(e) => handleListItemChange(index, e.target.value)}
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => removeListItem(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              
              <Button
                variant="outline"
                size="sm"
                onClick={addListItem}
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Item
              </Button>
            </div>
          </div>
        );
        
      case 'chart':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chart-type">Chart Type</Label>
              <Select
                value={editingNode.kind}
                onValueChange={(value) => handleFieldChange('kind', value as 'bar' | 'line' | 'pie')}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Chart Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Chart Data</Label>
              <Textarea
                value={JSON.stringify(editingNode.data, null, 2)}
                onChange={(e) => {
                  try {
                    const newData = JSON.parse(e.target.value);
                    handleFieldChange('data', newData);
                  } catch (error) {
                    // Don't update if the JSON is invalid
                    console.error('Invalid JSON:', error);
                  }
                }}
                className="min-h-[200px] font-mono text-sm"
              />
            </div>
          </div>
        );
        
      default:
        return (
          <div className="text-gray-500">
            Unknown node type: {(editingNode as any).type}
          </div>
        );
    }
  };

  // Inject the structure selection script into the iframe
  const injectSelectionScript = (iframe: HTMLIFrameElement) => {
    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) return;
      
      // Create a script element to inject
      const script = iframeDoc.createElement('script');
      script.type = 'text/javascript';
      script.innerHTML = `
        (function() {
          // Add click handlers to all elements
          const addClickHandlers = () => {
            const elements = document.querySelectorAll('h1, h2, p, img, ul, ol, .chart');
            elements.forEach((el, index) => {
              el.style.cursor = 'pointer';
              el.addEventListener('click', (e) => {
                e.stopPropagation();
                el.style.boxShadow = '0 0 0 2px #ff6b6b';
                
                // Send message to parent window
                window.parent.postMessage({
                  type: 'selectNode',
                  index: index
                }, '*');
              });
              
              // Highlight on hover
              el.addEventListener('mouseover', () => {
                if (!el.classList.contains('selected')) {
                  el.style.outline = '2px dashed #aaa';
                }
              });
              
              el.addEventListener('mouseout', () => {
                if (!el.classList.contains('selected')) {
                  el.style.outline = 'none';
                }
              });
            });
          };
          
          // Wait for DOM to be ready
          if (document.readyState === 'complete') {
            addClickHandlers();
          } else {
            window.addEventListener('load', addClickHandlers);
          }
        })();
      `;
      
      // Append the script to the iframe document body
      iframeDoc.body.appendChild(script);
    } catch (error) {
      console.error('Error injecting selection script:', error);
    }
  };

  // Add onLoad handler to the iframe to inject the selection script
  useEffect(() => {
    const iframe = document.querySelector('iframe');
    if (iframe) {
      iframe.onload = () => {
        injectSelectionScript(iframe);
      };
    }
  }, [ast]);

  return (
    <div className="ast-editor p-4 border rounded-md bg-white shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Visual Slide Editor</h3>
        
        <div className="flex space-x-2">
          <Popover open={showAddNode} onOpenChange={setShowAddNode}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" /> Add Element
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-node-type">Element Type</Label>
                  <Select
                    value={newNodeType}
                    onValueChange={setNewNodeType}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Element Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="title">
                        <div className="flex items-center">
                          <Type className="h-4 w-4 mr-2" /> Title
                        </div>
                      </SelectItem>
                      <SelectItem value="text">
                        <div className="flex items-center">
                          <Pencil className="h-4 w-4 mr-2" /> Paragraph
                        </div>
                      </SelectItem>
                      <SelectItem value="image">
                        <div className="flex items-center">
                          <Image className="h-4 w-4 mr-2" /> Image
                        </div>
                      </SelectItem>
                      <SelectItem value="list">
                        <div className="flex items-center">
                          <List className="h-4 w-4 mr-2" /> List
                        </div>
                      </SelectItem>
                      <SelectItem value="chart">
                        <div className="flex items-center">
                          <BarChart className="h-4 w-4 mr-2" /> Chart
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={addNewNode} 
                  className="w-full"
                >
                  Add Element
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      
      {/* Element selection info */}
      {selectedNodeIndex !== null && (
        <div className="bg-gray-50 p-3 rounded-md mb-4">
          <p className="text-sm text-gray-500">
            Editing element {selectedNodeIndex + 1} of {ast.length}
          </p>
        </div>
      )}
      
      {/* Editor for selected node */}
      {editingNode && (
        <div className="border rounded-md p-4 mb-4">
          <h4 className="text-md font-medium mb-3 flex items-center">
            {editingNode.type === 'title' && <Type className="h-4 w-4 mr-2" />}
            {editingNode.type === 'text' && <Pencil className="h-4 w-4 mr-2" />}
            {editingNode.type === 'image' && <Image className="h-4 w-4 mr-2" />}
            {editingNode.type === 'list' && (
              editingNode.ordered 
                ? <ListOrdered className="h-4 w-4 mr-2" />
                : <List className="h-4 w-4 mr-2" />
            )}
            {editingNode.type === 'chart' && <BarChart className="h-4 w-4 mr-2" />}
            Editing {editingNode.type.charAt(0).toUpperCase() + editingNode.type.slice(1)}
          </h4>
          
          {renderNodeEditor()}
          
          <div className="mt-4 flex justify-between">
            <Button
              variant="destructive"
              size="sm"
              onClick={deleteNode}
            >
              Delete Element
            </Button>
            
            <Button
              variant="default"
              size="sm"
              onClick={saveChanges}
            >
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </Button>
          </div>
        </div>
      )}
      
      {/* Element list */}
      <div className="mt-4">
        <h4 className="text-sm font-medium mb-2">Slide Elements</h4>
        <div className="space-y-2">
          {ast.length === 0 ? (
            <p className="text-sm text-gray-500">No elements in this slide.</p>
          ) : (
            ast.map((node, index) => (
              <div 
                key={index} 
                className={`p-2 border rounded-md flex items-center justify-between cursor-pointer ${
                  selectedNodeIndex === index ? 'bg-blue-50 border-blue-200' : ''
                }`}
                onClick={() => {
                  setSelectedNodeIndex(index);
                  setEditingNode({ ...node });
                }}
              >
                <div className="flex items-center">
                  {node.type === 'title' && <Type className="h-4 w-4 mr-2" />}
                  {node.type === 'text' && <Pencil className="h-4 w-4 mr-2" />}
                  {node.type === 'image' && <Image className="h-4 w-4 mr-2" />}
                  {node.type === 'list' && (
                    node.ordered 
                      ? <ListOrdered className="h-4 w-4 mr-2" />
                      : <List className="h-4 w-4 mr-2" />
                  )}
                  {node.type === 'chart' && <BarChart className="h-4 w-4 mr-2" />}
                  
                  <span className="text-sm">
                    {node.type.charAt(0).toUpperCase() + node.type.slice(1)} {index + 1}
                  </span>
                </div>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNodeIndex(index);
                    setEditingNode({ ...node });
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ASTEditor; 
import React, { useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FunctionCall {
  name: string;
  params: Record<string, any>;
  reasoning: string;
}

interface ThinkingPanelProps {
  logEntries: string[];
  functionCalls: FunctionCall[];
  expandedFunctions: Record<number, boolean>;
  onToggleFunction: (index: number) => void;
  designPrinciples: string[];
}

const ThinkingPanel: React.FC<ThinkingPanelProps> = ({
  logEntries,
  functionCalls,
  expandedFunctions,
  onToggleFunction,
  designPrinciples
}) => {
  const logBottomRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when log entries change
  useEffect(() => {
    if (logBottomRef.current) {
      logBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logEntries]);
  
  return (
    <div className="border rounded-md h-[500px] p-6 bg-white shadow-sm overflow-hidden flex flex-col">
      <h4 className="text-lg mb-3 font-medium text-primary">AI Design Analysis</h4>
      
      {/* Streaming log section */}
      <div className="mb-4">
        <h5 className="text-sm font-semibold mb-2 text-gray-700">Process Log</h5>
        <div className="bg-gray-50 p-3 rounded border border-gray-200 h-[150px] overflow-y-auto font-mono text-xs text-gray-700">
          {logEntries.map((log, i) => (
            <div key={i} className="mb-1">
              <span className="text-primary-500">{">"}</span> {log}
            </div>
          ))}
          <div ref={logBottomRef} />
        </div>
      </div>
      
      {/* Function calls section */}
      <div>
        <h5 className="text-sm font-semibold mb-2 text-gray-700">Layout Decisions</h5>
        <div className="space-y-2 overflow-y-auto max-h-[220px]">
          {functionCalls.map((func, index) => (
            <div key={index} className="border border-gray-200 rounded-md overflow-hidden">
              <div 
                className="bg-gray-100 p-2 flex justify-between items-center cursor-pointer hover:bg-gray-200"
                onClick={() => onToggleFunction(index)}
              >
                <div className="font-medium text-sm text-gray-800">{func.name}()</div>
                <div>
                  {expandedFunctions[index] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>
              {expandedFunctions[index] && (
                <div className="p-3 bg-white">
                  <div className="mb-2">
                    <div className="text-xs font-medium text-gray-500 mb-1">Parameters:</div>
                    <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto">
                      {JSON.stringify(func.params, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Reasoning:</div>
                    <div className="text-xs text-gray-700">{func.reasoning}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Design analysis summary section */}
      <div className="mt-4 space-y-2">
        <h5 className="text-sm font-semibold mb-2 text-gray-700">Design Principles Applied</h5>
        <div className="flex flex-wrap gap-2">
          {designPrinciples.map(principle => (
            <span key={principle} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
              {principle}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThinkingPanel; 
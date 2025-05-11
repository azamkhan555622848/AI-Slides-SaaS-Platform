import React from 'react';

// Header component for the sidebar
export const SidebarHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 border-b border-gray-200">
    {children}
  </div>
);

// Content component for the sidebar
export const SidebarContent = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 flex-1 overflow-auto">
    {children}
  </div>
);

// Footer component for the sidebar
export const SidebarFooter = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 border-t border-gray-200">
    {children}
  </div>
); 
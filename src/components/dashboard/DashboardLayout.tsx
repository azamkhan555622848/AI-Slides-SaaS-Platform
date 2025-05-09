
import React from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, PresentationIcon, Settings, User, FileText, Plus } from "lucide-react";
import { Sidebar, SidebarProvider, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import UserProfile from "@/components/UserProfile";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const menuItems = [
    { title: "Dashboard", icon: LineChart, path: "/dashboard" },
    { title: "Presentations", icon: PresentationIcon, path: "/dashboard/presentations" },
    { title: "Templates", icon: FileText, path: "/dashboard/templates" },
    { title: "Profile", icon: User, path: "/dashboard/profile" },
    { title: "Settings", icon: Settings, path: "/dashboard/settings" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar>
          <div className="h-16 border-b flex items-center px-6 justify-between">
            <h1 className="text-xl font-bold">SlideMaker</h1>
          </div>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <a 
                          href={item.path} 
                          className="flex items-center gap-3"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(item.path);
                          }}
                        >
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Actions</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a 
                        href="/editor" 
                        className="flex items-center gap-3"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate("/editor");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        <span>New Presentation</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <div className="mt-auto border-t p-4">
            <UserProfile />
          </div>
        </Sidebar>

        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <div className="h-16 border-b flex items-center justify-end px-6">
            <SidebarTrigger />
            <div className="flex-1" />
            <UserProfile />
          </div>
          <ScrollArea className="flex-1">
            {children}
          </ScrollArea>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;


import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, FileEdit, Trash2, Plus, LineChart, User, PresentationIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { getUserPresentations, deletePresentation } from "@/services/presentationService";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import PresentationTemplates from "@/components/dashboard/PresentationTemplates";
import UserProfileSettings from "@/components/dashboard/UserProfileSettings";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile, isLoading: authLoading } = useAuth();
  
  // Handle authentication checks in useEffect to avoid React warnings
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);
  
  const { data: presentations, isLoading, error, refetch } = useQuery({
    queryKey: ["presentations"],
    queryFn: getUserPresentations,
    enabled: !!user, // Only run query if user is authenticated
  });

  const handleCreateNew = () => {
    navigate("/editor");
  };

  const handleEdit = (id: string) => {
    navigate(`/editor/${id}`);
  };

  const handleView = (id: string) => {
    navigate(`/presentation/${id}`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePresentation(id);
      toast({
        title: "Success",
        description: "Presentation deleted successfully",
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete presentation",
        variant: "destructive",
      });
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // If no user and still on this page, show login prompt
  if (!user) {
    return null; // useEffect will redirect
  }

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button onClick={handleCreateNew} className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Presentation
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Presentations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{presentations?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Limit: {profile?.presentations_limit || 10}
              </p>
              <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${Math.min(100, ((presentations?.length || 0) / (profile?.presentations_limit || 10)) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Subscription Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{profile?.subscription || "Free"}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {profile?.subscription === "premium" ? "Premium features unlocked" : 
                 profile?.subscription === "enterprise" ? "All features unlocked" :
                 "Upgrade for more features"}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {presentations && presentations.length > 0 ? 
                  new Date(presentations[0].updatedAt).toLocaleDateString() : 
                  "No activity"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Last presentation update
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>My Presentations</CardTitle>
            <CardDescription>Manage all your created presentations</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-6 text-center">Loading presentations...</div>
            ) : error ? (
              <div className="py-6 text-center text-red-500">Error loading presentations</div>
            ) : presentations && presentations.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead>Slides</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {presentations.map((presentation) => (
                    <TableRow key={presentation.id}>
                      <TableCell className="font-medium">{presentation.title}</TableCell>
                      <TableCell>{new Date(presentation.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(presentation.updatedAt).toLocaleDateString()}</TableCell>
                      <TableCell>{presentation.slides.length}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="icon" variant="outline" onClick={() => handleView(presentation.id)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="outline" onClick={() => handleEdit(presentation.id)}>
                            <FileEdit className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="outline" onClick={() => handleDelete(presentation.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-6 text-center">
                <p className="text-muted-foreground mb-4">No presentations found</p>
                <Button onClick={handleCreateNew}>Create your first presentation</Button>
              </div>
            )}
          </CardContent>
        </Card>

        <PresentationTemplates />

        <UserProfileSettings />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

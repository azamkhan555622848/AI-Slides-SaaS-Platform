import { supabase } from "@/integrations/supabase/client";
import { Slide, Theme, Presentation } from "@/types";
import { Json } from "@/integrations/supabase/types";

// Check if we're in development mode
const isDev = import.meta.env.MODE === 'development';

// Add mock data store for development
let mockPresentations: Record<string, Presentation> = {};

export async function savePresentation(title: string, slides: Slide[], theme: Theme) {
  try {
    // Use mock implementation in development mode
    if (isDev) {
      console.log("[DEV MODE] Using mock presentation save");
      const mockId = `mock-${Date.now()}`;
      const mockPresentation: Presentation = {
        id: mockId,
        title,
        slides,
        theme,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Store the mock presentation for future retrieval
      mockPresentations[mockId] = mockPresentation;
      
      return {
        id: mockId,
        title,
        slides: slides,
        theme: theme,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    // Format slides and theme data for storage
    const presentationData = {
      title,
      slides: JSON.stringify(slides),
      theme: JSON.stringify(theme),
      user_id: user.user.id
    };

    const { data, error } = await supabase
      .from('presentations')
      .insert(presentationData)
      .select('id')
      .single();

    if (error) throw error;

    // Update the user's presentations_created count
    // Use a separate call to get the current count and then update
    const { count, error: countError } = await supabase
      .from('presentations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.user.id);
      
    if (countError) throw countError;
    
    // Now update the profile with the count
    if (count !== null) {
      await supabase
        .from('profiles')
        .update({ presentations_created: count })
        .eq('id', user.user.id);
    }

    return {
      ...presentationData,
      id: data.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    console.error("Error saving presentation:", error);
    throw error;
  }
}

export async function updatePresentation(id: string, title: string, slides: Slide[], theme: Theme) {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    const { error } = await supabase
      .from('presentations')
      .update({
        title,
        slides: JSON.stringify(slides),
        theme: JSON.stringify(theme),
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', user.user.id);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error("Error updating presentation:", error);
    throw error;
  }
}

export async function getUserPresentations(): Promise<Presentation[]> {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return [];
    }

    const { data, error } = await supabase
      .from('presentations')
      .select('*')
      .eq('user_id', user.user.id)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    // Transform database records into Presentation objects
    return data.map((item: any) => ({
      id: item.id,
      title: item.title,
      slides: JSON.parse(item.slides as string),
      theme: JSON.parse(item.theme as string),
      createdAt: new Date(item.created_at),
      updatedAt: new Date(item.updated_at)
    }));
  } catch (error) {
    console.error("Error loading presentations:", error);
    return [];
  }
}

export async function getPresentation(id: string): Promise<Presentation | null> {
  try {
    // Use mock implementation in development mode or if the mock store has this presentation
    if (isDev && mockPresentations[id]) {
      console.log("[DEV MODE] Returning mock presentation from store:", id);
      return mockPresentations[id];
    } else if (isDev) {
      console.log("[DEV MODE] Creating mock presentation for viewing:", id);
      // Create a mock presentation if we don't have it in the store
      const mockPresentation: Presentation = {
        id,
        title: "Mock Presentation",
        slides: [
          {
            id: "mock-slide-1",
            title: "Introduction",
            code: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h1 style="font-size: 2.5rem; margin-bottom: 1.5rem; color: #764ba2;">Welcome to Mock Presentation</h1>
              <p style="font-size: 1.2rem; line-height: 1.6;">This is a mock presentation created for development purposes without authentication.</p>
            </div>`,
            html: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h1 style="font-size: 2.5rem; margin-bottom: 1.5rem; color: #764ba2;">Welcome to Mock Presentation</h1>
              <p style="font-size: 1.2rem; line-height: 1.6;">This is a mock presentation created for development purposes without authentication.</p>
            </div>`,
            order: 0
          },
          {
            id: "mock-slide-2",
            title: "Features",
            code: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h2 style="font-size: 2rem; margin-bottom: 1.5rem; color: #764ba2;">Key Features</h2>
              <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
                <li>AI-powered slide generation</li>
                <li>HTML and CSS editing capabilities</li>
                <li>Live preview as you type</li>
                <li>Save and share your presentations</li>
              </ul>
            </div>`,
            html: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h2 style="font-size: 2rem; margin-bottom: 1.5rem; color: #764ba2;">Key Features</h2>
              <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
                <li>AI-powered slide generation</li>
                <li>HTML and CSS editing capabilities</li>
                <li>Live preview as you type</li>
                <li>Save and share your presentations</li>
              </ul>
            </div>`,
            order: 1
          }
        ],
        theme: {
          id: "default",
          name: "Default",
          fontFamily: "Arial, sans-serif",
          colors: {
            primary: "#764ba2",
            secondary: "#667eea",
            background: "#FFFFFF",
            text: "#333333"
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Store this mock presentation for future use
      mockPresentations[id] = mockPresentation;
      
      return mockPresentation;
    }

    // Real implementation for production
    const { data, error } = await supabase
      .from('presentations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      title: data.title,
      slides: JSON.parse(data.slides as string),
      theme: JSON.parse(data.theme as string),
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    };
  } catch (error) {
    console.error("Error loading presentation:", error);
    
    // In development, fall back to mock implementation if auth error
    if (isDev) {
      console.log("[DEV MODE] Falling back to mock presentation due to error");
      // Create a mock presentation
      const mockPresentation: Presentation = {
        id,
        title: "Mock Presentation (Error Fallback)",
        slides: [
          {
            id: "mock-slide-1",
            title: "Error Recovery",
            code: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h1 style="font-size: 2.5rem; margin-bottom: 1.5rem; color: #764ba2;">Error Recovery</h1>
              <p style="font-size: 1.2rem; line-height: 1.6;">This is a mock presentation created for development purposes when an error occurred.</p>
            </div>`,
            html: `<div style="display: flex; flex-direction: column; width: 100%; height: 100%; background: white; color: #333; padding: 2rem; box-sizing: border-box;">
              <h1 style="font-size: 2.5rem; margin-bottom: 1.5rem; color: #764ba2;">Error Recovery</h1>
              <p style="font-size: 1.2rem; line-height: 1.6;">This is a mock presentation created for development purposes when an error occurred.</p>
            </div>`,
            order: 0
          }
        ],
        theme: {
          id: "default",
          name: "Default",
          fontFamily: "Arial, sans-serif",
          colors: {
            primary: "#764ba2",
            secondary: "#667eea",
            background: "#FFFFFF",
            text: "#333333"
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Store this mock presentation for future use
      mockPresentations[id] = mockPresentation;
      
      return mockPresentation;
    }
    
    return null;
  }
}

export async function deletePresentation(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('presentations')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error("Error deleting presentation:", error);
    return false;
  }
}

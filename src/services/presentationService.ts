
import { supabase } from "@/integrations/supabase/client";
import { Slide, Theme, Presentation } from "@/types";
import { Json } from "@/integrations/supabase/types";

export async function savePresentation(title: string, slides: Slide[], theme: Theme) {
  try {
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


import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export async function checkMessageLimit(): Promise<boolean> {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    // Call the Postgres function to check if the user has reached their limit
    const { data, error } = await supabase.rpc('check_message_limit', {
      user_id: user.user.id
    });

    if (error) throw error;
    
    return !!data; // Convert to boolean
  } catch (error) {
    console.error("Error checking message limit:", error);
    return false;
  }
}

export async function incrementMessageCount(): Promise<void> {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    // Call the Postgres function to increment the message count
    const { error } = await supabase.rpc('increment_message_count', {
      user_id: user.user.id
    });

    if (error) throw error;
  } catch (error) {
    console.error("Error incrementing message count:", error);
  }
}

import { supabase } from "@/integrations/supabase/client";

// Check if we're in development mode
const isDev = import.meta.env.MODE === 'development';

interface ProfileUpdateData {
  name?: string;
  avatar_url?: string;
}

export async function updateProfile(profileData: ProfileUpdateData) {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    const { error } = await supabase
      .from('profiles')
      .update(profileData)
      .eq('id', user.user.id);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
}

export async function getProfileAnalytics() {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    // This function would be expanded in a real app to get analytics data
    // For now it just returns the profile data
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.user.id)
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error("Error getting profile analytics:", error);
    throw error;
  }
}

export async function getUserDetails() {
  try {
    // Use mock implementation in development mode to avoid auth errors
    if (isDev) {
      console.log("[DEV MODE] Using mock user details");
      return {
        id: "mock-user-id",
        email: "mock-user@example.com",
        name: "Mock User",
        avatar_url: null,
        lastSignInAt: new Date().toISOString(),
        subscription: "free",
        presentations_limit: 10,
        presentations_created: 0,
        message_count: 0,
        message_limit: 10
      };
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    // Get the complete user profile with all details
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.user.id)
      .maybeSingle(); // Use maybeSingle instead of single to avoid errors if no profile exists

    if (error) throw error;
    
    if (!data) {
      return {
        id: user.user.id,
        email: user.user.email,
        lastSignInAt: user.user.last_sign_in_at,
        subscription: "free",
        presentations_limit: 10,
        presentations_created: 0,
        message_count: 0,
        message_limit: 10
      };
    }

    return {
      ...data,
      id: user.user.id,
      email: user.user.email,
      lastSignInAt: user.user.last_sign_in_at
    };
  } catch (error) {
    console.error("Error getting user details:", error);
    throw error;
  }
}

export async function upgradeSubscription(plan: "premium" | "enterprise") {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error("User not authenticated");
    }

    // Determine the message limit based on the subscription plan
    const messageLimit = plan === "premium" ? 100 : null; // null means unlimited

    // Update the profile with the new subscription plan and limits
    const { error } = await supabase
      .from('profiles')
      .update({ 
        subscription: plan,
        presentations_limit: plan === "premium" ? 30 : 999,
        message_limit: messageLimit
      })
      .eq('id', user.user.id);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error("Error upgrading subscription:", error);
    throw error;
  }
}

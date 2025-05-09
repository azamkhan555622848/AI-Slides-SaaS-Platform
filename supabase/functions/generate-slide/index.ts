
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt } = await req.json();
    
    // Validate request
    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "Missing 'prompt' in request body" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Get authorization header from the request
    const authorization = req.headers.get('Authorization');
    if (!authorization) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    // Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authorization } } }
    );

    // Get the user from the authorization header
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid user" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    // For demo purposes, just generate a simple slide based on the prompt
    // In a real application, you might call an AI service here
    const slideTitle = prompt.length > 30 ? prompt.substring(0, 30) + "..." : prompt;
    const slideCode = generateSlideHTML(prompt);

    // Return the generated slide data
    return new Response(
      JSON.stringify({ 
        id: crypto.randomUUID(),
        title: slideTitle,
        code: slideCode
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error generating slide:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});

// Helper function to generate slide HTML based on prompt
function generateSlideHTML(prompt: string): string {
  const backgroundColor = getRandomColor();
  const textColor = getContrastColor(backgroundColor);
  
  return `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: ${backgroundColor}; color: ${textColor}; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem;">${prompt}</h2>
  <p style="font-size: 1.2rem; line-height: 1.6; text-align: center;">
    This slide was generated based on your request. You can edit this text to add more content or customize it further.
  </p>
</div>
`;
}

// Helper function to generate random colors
function getRandomColor(): string {
  const colors = [
    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "linear-gradient(135deg, #6B73FF 0%, #000DFF 100%)",
    "linear-gradient(135deg, #CE9FFC 0%, #7367F0 100%)",
    "linear-gradient(135deg, #F97794 0%, #623AA2 100%)",
    "linear-gradient(135deg, #43CBFF 0%, #9708CC 100%)",
    "linear-gradient(135deg, #5EE7DF 0%, #B490CA 100%)",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Helper function to determine contrast color
function getContrastColor(backgroundColor: string): string {
  // For gradient backgrounds, default to white which usually works well
  return "white";
}

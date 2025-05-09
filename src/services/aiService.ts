import { toast } from "@/hooks/use-toast";
import { Slide } from "@/types";
import { incrementMessageCount } from "./messageService";

/**
 * Generates a slide with AI based on the provided prompt.
 * The AI follows a step-by-step process:
 * 1. Analyzes the prompt to understand the content requirements
 * 2. Determines the appropriate slide structure (title, list, chart, etc.)
 * 3. Generates the HTML content with appropriate styling
 * 4. Returns a complete, rendered slide
 */
export async function generateSlideWithAI(prompt: string): Promise<Slide | null> {
  try {
    // Log the process beginning
    console.log("AI generating slide for prompt:", prompt);
    toast({
      title: "Generating Slide",
      description: "Analyzing your prompt and creating slide content...",
    });
    
    // STEP 1: Analyze prompt (simulated)
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log("Step 1: Analyzing prompt content and intent...");
    
    // STEP 2: Determine slide type and structure (simulated)
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log("Step 2: Determining optimal slide structure...");
    
    // Generate a unique ID for the slide
    const id = `slide-${Date.now()}`;
    
    // STEP 3: Content and style generation
    console.log("Step 3: Generating slide content and styling...");
    
    // Determine slide parameters based on prompt analysis
    let title = "Generated Slide";
    let backgroundColor = "#ffffff";
    let contentType = "text";
    
    // Content type detection logic
    if (prompt.toLowerCase().includes("introduction") || prompt.toLowerCase().includes("intro")) {
      title = "Introduction";
      backgroundColor = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
      contentType = "title";
    } else if (prompt.toLowerCase().includes("feature") || prompt.toLowerCase().includes("benefits")) {
      title = "Key Features";
      backgroundColor = "linear-gradient(135deg, #5efce8 0%, #736efe 100%)";
      contentType = "list";
    } else if (prompt.toLowerCase().includes("conclusion") || prompt.toLowerCase().includes("summary")) {
      title = "Conclusion";
      backgroundColor = "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)";
      contentType = "summary";
    } else if (prompt.toLowerCase().includes("data") || prompt.toLowerCase().includes("chart") || 
              prompt.toLowerCase().includes("graph") || prompt.toLowerCase().includes("statistics")) {
      title = "Data Analysis";
      backgroundColor = "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)";
      contentType = "chart";
    } else if (prompt.toLowerCase().includes("compare") || prompt.toLowerCase().includes("versus") || 
              prompt.toLowerCase().includes("vs")) {
      title = "Comparison";
      backgroundColor = "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)";
      contentType = "comparison";
    } else if (prompt.toLowerCase().includes("timeline") || prompt.toLowerCase().includes("history") || 
              prompt.toLowerCase().includes("progress")) {
      title = "Timeline";
      backgroundColor = "linear-gradient(135deg, #f6d365 0%, #fda085 100%)";
      contentType = "timeline";
    }
    
    // Customize title if explicitly mentioned in prompt
    if (prompt.toLowerCase().includes("title:")) {
      const titleMatch = prompt.match(/title:\s*["']?(.*?)["']?(\s|$)/i);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1];
      }
    }
    
    console.log(`Step 4: Creating ${contentType} slide with title "${title}"...`);
    
    // STEP 4: Generate HTML based on content type
    let slideHtml = '';
    
    switch (contentType) {
      case "title":
        slideHtml = `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: ${backgroundColor}; color: white; padding: 2rem; border-radius: 8px;">
  <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">${title}</h1>
  <p style="font-size: 1.2rem; text-align: center; max-width: 80%;">${extractMainPoint(prompt)}</p>
</div>`;
        break;
      case "list":
        const listItems = extractListItems(prompt);
        slideHtml = `
<div style="display: flex; flex-direction: column; height: 100%; background: ${backgroundColor}; color: white; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem;">${title}</h2>
  <ul style="font-size: 1.2rem; line-height: 1.6; margin-left: 1rem;">
    ${listItems.map(item => `<li>${item}</li>`).join('\n    ')}
  </ul>
</div>`;
        break;
      case "summary":
        slideHtml = `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: ${backgroundColor}; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem;">${title}</h2>
  <p style="font-size: 1.2rem; text-align: center; max-width: 80%;">
    ${extractMainPoint(prompt)}
  </p>
  <div style="margin-top: 2rem; display: flex; gap: 1rem;">
    <span style="padding: 0.5rem 1rem; background: rgba(255,255,255,0.3); border-radius: 4px;">Key Takeaway</span>
    <span style="padding: 0.5rem 1rem; background: rgba(255,255,255,0.3); border-radius: 4px;">Next Steps</span>
  </div>
</div>`;
        break;
      case "chart":
        slideHtml = `
<div style="display: flex; flex-direction: column; height: 100%; background: ${backgroundColor}; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1rem;">${title}</h2>
  <div style="flex-grow: 1; display: flex; align-items: center; justify-content: center;">
    <div style="width: 80%; height: 60%; display: flex;">
      <div style="flex-grow: 1; background: rgba(255,255,255,0.5); margin: 0 4px; position: relative;">
        <div style="position: absolute; bottom: 0; width: 100%; height: 65%; background: rgba(105,92,254,0.7);"></div>
        <div style="position: absolute; bottom: -25px; width: 100%; text-align: center; font-size: 12px;">Q1</div>
      </div>
      <div style="flex-grow: 1; background: rgba(255,255,255,0.5); margin: 0 4px; position: relative;">
        <div style="position: absolute; bottom: 0; width: 100%; height: 40%; background: rgba(105,92,254,0.7);"></div>
        <div style="position: absolute; bottom: -25px; width: 100%; text-align: center; font-size: 12px;">Q2</div>
      </div>
      <div style="flex-grow: 1; background: rgba(255,255,255,0.5); margin: 0 4px; position: relative;">
        <div style="position: absolute; bottom: 0; width: 100%; height: 85%; background: rgba(105,92,254,0.7);"></div>
        <div style="position: absolute; bottom: -25px; width: 100%; text-align: center; font-size: 12px;">Q3</div>
      </div>
      <div style="flex-grow: 1; background: rgba(255,255,255,0.5); margin: 0 4px; position: relative;">
        <div style="position: absolute; bottom: 0; width: 100%; height: 55%; background: rgba(105,92,254,0.7);"></div>
        <div style="position: absolute; bottom: -25px; width: 100%; text-align: center; font-size: 12px;">Q4</div>
      </div>
    </div>
  </div>
  <p style="text-align: center; font-size: 1rem; margin-top: 2rem;">${extractDataInsight(prompt)}</p>
</div>`;
        break;
      case "comparison":
        const [leftItem, rightItem] = extractComparisonItems(prompt);
        slideHtml = `
<div style="display: flex; flex-direction: column; height: 100%; background: ${backgroundColor}; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem; text-align: center;">${title}</h2>
  <div style="display: flex; flex-grow: 1;">
    <div style="flex: 1; padding: 1rem; background: rgba(255,255,255,0.2); margin-right: 0.5rem; border-radius: 8px;">
      <h3 style="font-size: 1.5rem; margin-bottom: 1rem; text-align: center;">${leftItem.title}</h3>
      <ul style="font-size: 1.1rem; line-height: 1.5;">
        ${leftItem.points.map(point => `<li>${point}</li>`).join('\n        ')}
      </ul>
    </div>
    <div style="flex: 1; padding: 1rem; background: rgba(255,255,255,0.2); margin-left: 0.5rem; border-radius: 8px;">
      <h3 style="font-size: 1.5rem; margin-bottom: 1rem; text-align: center;">${rightItem.title}</h3>
      <ul style="font-size: 1.1rem; line-height: 1.5;">
        ${rightItem.points.map(point => `<li>${point}</li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</div>`;
        break;
      case "timeline":
        const timelineEvents = extractTimelineEvents(prompt);
        slideHtml = `
<div style="display: flex; flex-direction: column; height: 100%; background: ${backgroundColor}; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem; text-align: center;">${title}</h2>
  <div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: space-around;">
    ${timelineEvents.map((event, index) => `
    <div style="display: flex; align-items: center; margin: 0.5rem 0;">
      <div style="width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.5); display: flex; align-items: center; justify-content: center; font-weight: bold;">
        ${index + 1}
      </div>
      <div style="height: 2px; width: 30px; background: rgba(255,255,255,0.5);"></div>
      <div style="flex-grow: 1; background: rgba(255,255,255,0.3); padding: 0.8rem; border-radius: 8px;">
        <h4 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">${event.date}</h4>
        <p style="margin: 0; font-size: 1rem;">${event.description}</p>
      </div>
    </div>`).join('')}
  </div>
</div>`;
        break;
      default:
        slideHtml = `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: ${backgroundColor}; color: #333; padding: 2rem; border-radius: 8px;">
  <h2 style="font-size: 2rem; margin-bottom: 1.5rem;">${title}</h2>
  <p style="font-size: 1.2rem; line-height: 1.6; text-align: center; max-width: 80%;">
    ${extractMainPoint(prompt)}
  </p>
</div>`;
    }
    
    console.log("Step 5: Slide generation complete. Previewing...");
    
    // Increment the user's message count in the database
    await incrementMessageCount();
    
    // STEP 5: Return the completed slide
    return {
      id,
      title,
      code: slideHtml,
    };
  } catch (error) {
    console.error("Error generating slide with AI:", error);
    toast({
      title: "AI Generation Failed",
      description: "There was an error generating your slide. Please try again.",
      variant: "destructive",
    });
    return null;
  }
}

// Helper functions to extract content from prompts
function extractMainPoint(prompt: string): string {
  // Simple extraction of the main content point from the prompt
  // In a real implementation, this would use NLP techniques
  return prompt.length > 100 
    ? prompt.substring(0, 100) + "..."
    : prompt;
}

function extractListItems(prompt: string): string[] {
  // Simple list item extraction - in a real implementation, NLP would be used
  // For now, we'll simulate by looking for keywords or creating generic items
  const listKeywords = ["feature", "benefit", "point", "advantage", "item"];
  
  // Check if the prompt has numbers or bullet points
  const bulletMatches = prompt.match(/[•\-\*]\s*(.*?)(?=\s*[•\-\*]|$)/g);
  if (bulletMatches && bulletMatches.length >= 3) {
    return bulletMatches
      .map(item => item.replace(/^[•\-\*]\s*/, '').trim())
      .filter(item => item.length > 0)
      .slice(0, 5);
  }
  
  const numberMatches = prompt.match(/\d+\.\s*(.*?)(?=\s*\d+\.|$)/g);
  if (numberMatches && numberMatches.length >= 3) {
    return numberMatches
      .map(item => item.replace(/^\d+\.\s*/, '').trim())
      .filter(item => item.length > 0)
      .slice(0, 5);
  }
  
  // Generate generic list items based on keywords found in prompt
  const items = [];
  for (const keyword of listKeywords) {
    if (prompt.toLowerCase().includes(keyword) && items.length < 5) {
      items.push(`${capitalizeFirstLetter(keyword)}: ${generateGenericPoint(keyword)}`);
    }
  }
  
  // If we still don't have enough items, add generic ones
  while (items.length < 4) {
    items.push(`Key point ${items.length + 1}: ${generateGenericPoint()}`);
  }
  
  return items;
}

function extractDataInsight(prompt: string): string {
  // In a real implementation, this would analyze the prompt for data insights
  return `Data visualization based on "${prompt}"`;
}

function extractComparisonItems(prompt: string): [{title: string, points: string[]}, {title: string, points: string[]}] {
  // Look for comparison keywords
  const comparisonKeywords = ["vs", "versus", "compared to", "against"];
  
  let leftTitle = "Option A";
  let rightTitle = "Option B";
  
  // Try to find comparison subjects
  for (const keyword of comparisonKeywords) {
    if (prompt.toLowerCase().includes(keyword)) {
      const parts = prompt.split(new RegExp(`\\b${keyword}\\b`, 'i'));
      if (parts.length >= 2) {
        // Extract potential titles from each side of the comparison keyword
        const leftMatch = parts[0].match(/\b([A-Za-z0-9 ]+)$/);
        const rightMatch = parts[1].match(/^([A-Za-z0-9 ]+)\b/);
        
        if (leftMatch) leftTitle = leftMatch[0].trim();
        if (rightMatch) rightTitle = rightMatch[0].trim();
        break;
      }
    }
  }
  
  // Generate comparison points
  const leftPoints = [
    "Advantage 1: Key benefit",
    "Advantage 2: Notable feature",
    "Consideration: Something to keep in mind"
  ];
  
  const rightPoints = [
    "Advantage 1: Primary strength",
    "Advantage 2: Unique capability",
    "Consideration: Important factor"
  ];
  
  return [
    {title: leftTitle, points: leftPoints},
    {title: rightTitle, points: rightPoints}
  ];
}

function extractTimelineEvents(prompt: string): Array<{date: string, description: string}> {
  // In a real implementation, this would parse dates and events from the prompt
  // For now, return generic timeline events
  return [
    {date: "Phase 1", description: "Initial development and planning stage"},
    {date: "Phase 2", description: "Implementation and testing of core features"},
    {date: "Phase 3", description: "Deployment and user feedback collection"},
    {date: "Phase 4", description: "Optimization based on metrics and expansion"}
  ];
}

function capitalizeFirstLetter(string: string): string {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

function generateGenericPoint(keyword: string = ""): string {
  const points = [
    "Improves overall performance",
    "Enhances user experience",
    "Reduces operational costs",
    "Increases productivity",
    "Simplifies complex workflows",
    "Provides valuable insights"
  ];
  
  return points[Math.floor(Math.random() * points.length)];
}

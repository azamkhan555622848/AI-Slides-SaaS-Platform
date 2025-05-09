import { Slide, Theme } from "@/types";

export interface Revision {
  id: string;
  timestamp: Date;
  slides: Slide[];
  theme: Theme;
  title: string;
}

// Store revisions in local storage
export const saveRevision = (
  id: string,
  title: string,
  slides: Slide[],
  theme: Theme
): void => {
  try {
    // Get existing revisions
    const revisionsJson = localStorage.getItem(`presentation_revisions_${id}`);
    const revisions: Revision[] = revisionsJson ? JSON.parse(revisionsJson) : [];
    
    // Add new revision
    const newRevision: Revision = {
      id: new Date().toISOString(),
      timestamp: new Date(),
      slides: JSON.parse(JSON.stringify(slides)), // Deep clone slides
      theme: { ...theme },
      title,
    };
    
    // Keep last 20 revisions
    const updatedRevisions = [newRevision, ...revisions].slice(0, 20);
    
    // Save to local storage
    localStorage.setItem(
      `presentation_revisions_${id}`, 
      JSON.stringify(updatedRevisions)
    );
    
    return;
  } catch (error) {
    console.error("Error saving revision:", error);
  }
};

export const getRevisions = (presentationId: string): Revision[] => {
  try {
    const revisionsJson = localStorage.getItem(`presentation_revisions_${presentationId}`);
    return revisionsJson ? JSON.parse(revisionsJson) : [];
  } catch (error) {
    console.error("Error loading revisions:", error);
    return [];
  }
};

export const restoreRevision = (revision: Revision) => {
  return {
    slides: JSON.parse(JSON.stringify(revision.slides)),
    theme: { ...revision.theme },
    title: revision.title,
  };
};

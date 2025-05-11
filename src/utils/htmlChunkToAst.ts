import { SlideAST, TitleNode, TextNode, ListNode, ImageNode } from '@/types/ast';

/**
 * Converts an HTML chunk to AST nodes
 * This is a simplified version that extracts basic elements from HTML
 */
export function htmlChunkToAst(htmlChunk: string): SlideAST[] {
  try {
    if (!htmlChunk || typeof htmlChunk !== 'string') {
      console.warn('[htmlChunkToAst] Invalid input:', htmlChunk);
      return [];
    }
    
    const ast: SlideAST[] = [];
    
    // Basic parsing of HTML elements to AST nodes
    // In a real implementation, you'd use a proper HTML parser
    
    // Extract headings (h1, h2, h3)
    const headingMatches = htmlChunk.match(/<h([1-3])>(.*?)<\/h[1-3]>/gi);
    if (headingMatches) {
      headingMatches.forEach(match => {
        try {
          const levelMatch = match.match(/<h([1-3])>/i);
          const textMatch = match.match(/<h[1-3]>(.*?)<\/h[1-3]>/i);
          
          if (levelMatch && textMatch) {
            const level = parseInt(levelMatch[1]) as 1 | 2 | 3;
            const text = textMatch[1].replace(/<[^>]*>/g, ''); // Remove any nested HTML
            
            const titleNode: TitleNode = {
              type: 'title',
              text,
              level
            };
            
            ast.push(titleNode);
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing heading:', err);
        }
      });
    }
    
    // Extract paragraphs
    const paragraphMatches = htmlChunk.match(/<p>(.*?)<\/p>/gi);
    if (paragraphMatches) {
      paragraphMatches.forEach(match => {
        try {
          const textMatch = match.match(/<p>(.*?)<\/p>/i);
          
          if (textMatch) {
            const text = textMatch[1].replace(/<[^>]*>/g, ''); // Remove any nested HTML
            
            const textNode: TextNode = {
              type: 'text',
              text
            };
            
            ast.push(textNode);
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing paragraph:', err);
        }
      });
    }
    
    // Extract lists
    const ulMatches = htmlChunk.match(/<ul>(.*?)<\/ul>/gs);
    if (ulMatches) {
      ulMatches.forEach(match => {
        try {
          const itemMatches = match.match(/<li>(.*?)<\/li>/gi);
          
          if (itemMatches && itemMatches.length > 0) {
            const items = itemMatches.map(item => {
              const content = item.match(/<li>(.*?)<\/li>/i);
              return content ? content[1].replace(/<[^>]*>/g, '') : '';
            }).filter(Boolean); // Remove empty items
            
            if (items.length > 0) {
              const listNode: ListNode = {
                type: 'list',
                ordered: false,
                items
              };
              
              ast.push(listNode);
            }
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing unordered list:', err);
        }
      });
    }
    
    // Extract ordered lists
    const olMatches = htmlChunk.match(/<ol>(.*?)<\/ol>/gs);
    if (olMatches) {
      olMatches.forEach(match => {
        try {
          const itemMatches = match.match(/<li>(.*?)<\/li>/gi);
          
          if (itemMatches && itemMatches.length > 0) {
            const items = itemMatches.map(item => {
              const content = item.match(/<li>(.*?)<\/li>/i);
              return content ? content[1].replace(/<[^>]*>/g, '') : '';
            }).filter(Boolean); // Remove empty items
            
            if (items.length > 0) {
              const listNode: ListNode = {
                type: 'list',
                ordered: true,
                items
              };
              
              ast.push(listNode);
            }
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing ordered list:', err);
        }
      });
    }
    
    // Extract images
    const imgMatches = htmlChunk.match(/<img.*?>/gi);
    if (imgMatches) {
      imgMatches.forEach(match => {
        try {
          const srcMatch = match.match(/src=["'](.*?)["']/i);
          const altMatch = match.match(/alt=["'](.*?)["']/i);
          
          if (srcMatch) {
            const src = srcMatch[1];
            const alt = altMatch ? altMatch[1] : '';
            
            const imageNode: ImageNode = {
              type: 'image',
              src,
              alt
            };
            
            ast.push(imageNode);
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing image:', err);
        }
      });
    }
    
    return ast;
  } catch (error) {
    console.error('[htmlChunkToAst] Fatal error during HTML parsing:', error);
    return [];
  }
} 
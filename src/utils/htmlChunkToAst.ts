import { SlideAST, TitleNode, TextNode, ListNode, ImageNode } from '@/types/ast';

/**
 * Converts an HTML chunk to AST nodes
 * This is a simplified version that extracts basic elements from HTML
 * Enhanced to better handle partial chunks of HTML
 */
export function htmlChunkToAst(htmlChunk: string): SlideAST[] {
  try {
    if (!htmlChunk || typeof htmlChunk !== 'string') {
      console.warn('[htmlChunkToAst] Invalid input:', htmlChunk);
      return [];
    }
    
    // Debug the incoming chunk
    console.debug('[htmlChunkToAst] Processing chunk:', htmlChunk.substring(0, 150) + (htmlChunk.length > 150 ? '...' : ''));
    
    const ast: SlideAST[] = [];
    
    // Handle structural elements first - if this is just container HTML with no extractable content
    // we'll create a placeholder text node rather than returning nothing
    if (htmlChunk.match(/<html[^>]*>|<body[^>]*>|<div[^>]*>/i) && 
        !htmlChunk.match(/<h[1-6]|<p|<img|<li|<ul|<ol/i)) {
      
      // Extract any style information from div tags as a text node
      const styleMatches = htmlChunk.match(/style="([^"]*)"/gi);
      if (styleMatches && styleMatches.length > 0) {
        const styleInfo = styleMatches.join(' ');
        const containerNode: TextNode = {
          type: 'text',
          text: `Container with styling: ${styleInfo.substring(0, 100)}`
        };
        ast.push(containerNode);
        console.debug('[htmlChunkToAst] Created container node for HTML structure');
      } else {
        // If no style found, create minimal structural node
        const structureNode: TextNode = {
          type: 'text',
          text: 'HTML Structure'
        };
        ast.push(structureNode);
        console.debug('[htmlChunkToAst] Created basic structure node');
      }
    }
    
    // Basic parsing of HTML elements to AST nodes
    // In a real implementation, you'd use a proper HTML parser
    
    // Extract headings (h1, h2, h3)
    const headingMatches = htmlChunk.match(/<h([1-3])[^>]*>(.*?)<\/h[1-3]>/gi);
    if (headingMatches) {
      headingMatches.forEach(match => {
        try {
          const levelMatch = match.match(/<h([1-3])[^>]*>/i);
          const textMatch = match.match(/<h[1-3][^>]*>(.*?)<\/h[1-3]>/i);
          
          if (levelMatch && textMatch) {
            const level = parseInt(levelMatch[1]) as 1 | 2 | 3;
            const text = textMatch[1].replace(/<[^>]*>/g, ''); // Remove any nested HTML
            
            const titleNode: TitleNode = {
              type: 'title',
              text,
              level
            };
            
            ast.push(titleNode);
            console.debug('[htmlChunkToAst] Created title node:', text.substring(0, 30));
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing heading:', err);
        }
      });
    }
    
    // Extract paragraphs
    const paragraphMatches = htmlChunk.match(/<p[^>]*>(.*?)<\/p>/gi);
    if (paragraphMatches) {
      paragraphMatches.forEach(match => {
        try {
          const textMatch = match.match(/<p[^>]*>(.*?)<\/p>/i);
          
          if (textMatch) {
            const text = textMatch[1].replace(/<[^>]*>/g, ''); // Remove any nested HTML
            
            const textNode: TextNode = {
              type: 'text',
              text
            };
            
            ast.push(textNode);
            console.debug('[htmlChunkToAst] Created paragraph node:', text.substring(0, 30));
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing paragraph:', err);
        }
      });
    }
    
    // Extract lists
    const ulMatches = htmlChunk.match(/<ul[^>]*>(.*?)<\/ul>/gs);
    if (ulMatches) {
      ulMatches.forEach(match => {
        try {
          const itemMatches = match.match(/<li[^>]*>(.*?)<\/li>/gi);
          
          if (itemMatches && itemMatches.length > 0) {
            const items = itemMatches.map(item => {
              const content = item.match(/<li[^>]*>(.*?)<\/li>/i);
              return content ? content[1].replace(/<[^>]*>/g, '') : '';
            }).filter(Boolean); // Remove empty items
            
            if (items.length > 0) {
              const listNode: ListNode = {
                type: 'list',
                ordered: false,
                items
              };
              
              ast.push(listNode);
              console.debug('[htmlChunkToAst] Created unordered list node with', items.length, 'items');
            }
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing unordered list:', err);
        }
      });
    }
    
    // Extract ordered lists
    const olMatches = htmlChunk.match(/<ol[^>]*>(.*?)<\/ol>/gs);
    if (olMatches) {
      olMatches.forEach(match => {
        try {
          const itemMatches = match.match(/<li[^>]*>(.*?)<\/li>/gi);
          
          if (itemMatches && itemMatches.length > 0) {
            const items = itemMatches.map(item => {
              const content = item.match(/<li[^>]*>(.*?)<\/li>/i);
              return content ? content[1].replace(/<[^>]*>/g, '') : '';
            }).filter(Boolean); // Remove empty items
            
            if (items.length > 0) {
              const listNode: ListNode = {
                type: 'list',
                ordered: true,
                items
              };
              
              ast.push(listNode);
              console.debug('[htmlChunkToAst] Created ordered list node with', items.length, 'items');
            }
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing ordered list:', err);
        }
      });
    }
    
    // Extract images
    const imgMatches = htmlChunk.match(/<img[^>]*>/gi);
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
            console.debug('[htmlChunkToAst] Created image node with src:', src.substring(0, 30));
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing image:', err);
        }
      });
    }
    
    // Extract divs with text content - many slides use divs for content
    const divMatches = htmlChunk.match(/<div[^>]*>(.*?)<\/div>/gs);
    if (divMatches) {
      divMatches.forEach(match => {
        try {
          // Extract the inner text, removing any HTML tags
          const textContent = match.replace(/<div[^>]*>/i, '')
                               .replace(/<\/div>/i, '')
                               .replace(/<[^>]*>/g, '')
                               .trim();
          
          if (textContent.length > 0) {
            const textNode: TextNode = {
              type: 'text',
              text: textContent
            };
            
            ast.push(textNode);
            console.debug('[htmlChunkToAst] Created text node from div:', textContent.substring(0, 30));
          } 
          // If the div has no text content but has style attributes, create a style node
          else if (match.match(/style=["'][^"']*["']/i)) {
            const styleMatch = match.match(/style=["']([^"']*)["']/i);
            if (styleMatch && styleMatch[1]) {
              // Only create style nodes for divs with visual properties
              const styleText = styleMatch[1];
              if (styleText.match(/color|background|border|shadow|gradient|position|width|height/i)) {
                const textNode: TextNode = {
                  type: 'text',
                  text: `Visual element with style: ${styleText.substring(0, 50)}`
                };
                ast.push(textNode);
                console.debug('[htmlChunkToAst] Created visual element node from styled div');
              }
            }
          }
        } catch (err) {
          console.error('[htmlChunkToAst] Error processing div:', err);
        }
      });
    }
    
    // Last resort: If we couldn't extract anything but the chunk has text content,
    // create a text node with any plaintext found in the chunk
    if (ast.length === 0) {
      const plainText = htmlChunk
        .replace(/<[^>]*>/g, ' ') // Replace all HTML tags with a space
        .replace(/\s+/g, ' ')    // Normalize whitespace
        .trim();
      
      if (plainText.length > 0) {
        console.debug('[htmlChunkToAst] Creating text node from plain text:', plainText.substring(0, 30));
        ast.push({
          type: 'text',
          text: plainText
        });
      }
    }
    
    if (ast.length === 0) {
      if (htmlChunk.includes('</div>') || htmlChunk.includes('</body>') || htmlChunk.includes('</html>')) {
        // This is likely just closing tags
        console.debug('[htmlChunkToAst] Chunk contains only closing tags, creating minimal node');
        ast.push({
          type: 'text',
          text: 'End of content'
        });
      } else {
        console.warn('[htmlChunkToAst] No AST nodes generated from HTML chunk:', htmlChunk);
      }
    } else {
      console.debug('[htmlChunkToAst] Generated', ast.length, 'AST nodes');
    }
    
    return ast;
  } catch (error) {
    console.error('[htmlChunkToAst] Fatal error during HTML parsing:', error);
    return [{
      type: 'text',
      text: 'Error parsing HTML: ' + (error instanceof Error ? error.message : String(error))
    }];
  }
} 
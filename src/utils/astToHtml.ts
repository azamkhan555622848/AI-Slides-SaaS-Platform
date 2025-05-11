import { SlideAST } from '@/types/ast';

/**
 * Converts a SlideAST array to HTML
 */
export function astToHtml(ast: SlideAST[]): string {
  try {
    if (!ast || !Array.isArray(ast) || ast.length === 0) {
      console.warn('[astToHtml] Invalid or empty AST input');
      return getDefaultHtml('Empty Slide', 'Click to edit this slide.');
    }
    
    let html = '<!DOCTYPE html>\n<html>\n<head>\n';
    html += '  <meta charset="UTF-8">\n';
    html += '  <title>Slide</title>\n';
    html += '  <style>\n';
    html += '    body {\n';
    html += '      font-family: system-ui, -apple-system, sans-serif;\n';
    html += '      padding: 2rem;\n';
    html += '      margin: 0;\n';
    html += '      color: #333;\n';
    html += '    }\n';
    html += '  </style>\n';
    html += '</head>\n<body>\n';
    
    // Track if we've added any content
    let hasContent = false;
    
    // Process each AST node
    ast.forEach(node => {
      try {
        if (!node || typeof node !== 'object' || !node.type) {
          console.warn('[astToHtml] Invalid node:', node);
          return; // Skip this node
        }
        
        switch (node.type) {
          case 'title':
            if (!node.text) return; // Skip empty titles
            const level = node.level || 1;
            html += `  <h${level}>${escapeHtml(node.text)}</h${level}>\n`;
            hasContent = true;
            break;
            
          case 'text':
            if (!node.text) return; // Skip empty text nodes
            html += `  <p>${escapeHtml(node.text)}</p>\n`;
            hasContent = true;
            break;
            
          case 'list':
            if (!node.items || !Array.isArray(node.items) || node.items.length === 0) {
              return; // Skip empty lists
            }
            
            if (node.ordered) {
              html += '  <ol>\n';
              node.items.forEach(item => {
                if (item && item.trim()) {
                  html += `    <li>${escapeHtml(item)}</li>\n`;
                  hasContent = true;
                }
              });
              html += '  </ol>\n';
            } else {
              html += '  <ul>\n';
              node.items.forEach(item => {
                if (item && item.trim()) {
                  html += `    <li>${escapeHtml(item)}</li>\n`;
                  hasContent = true;
                }
              });
              html += '  </ul>\n';
            }
            break;
            
          case 'image':
            if (!node.src) return; // Skip images without src
            const alt = node.alt || '';
            html += `  <img src="${escapeHtml(node.src)}" alt="${escapeHtml(alt)}"`;
            if (node.width) html += ` width="${node.width}"`;
            if (node.height) html += ` height="${node.height}"`;
            html += '>\n';
            hasContent = true;
            break;
            
          case 'code':
            if (!node.code) return; // Skip empty code blocks
            html += '  <pre><code>';
            html += escapeHtml(node.code);
            html += '</code></pre>\n';
            hasContent = true;
            break;
            
          case 'chart':
            html += '  <div class="chart">\n';
            html += `    <h4>${escapeHtml(node.title || 'Chart')}</h4>\n`;
            html += '    <p>Chart placeholder - would render actual chart in production.</p>\n';
            html += '  </div>\n';
            hasContent = true;
            break;
            
          default:
            console.warn(`[astToHtml] Unknown node type: ${(node as any).type}`);
        }
      } catch (nodeError) {
        console.error('[astToHtml] Error processing node:', nodeError, node);
      }
    });
    
    // Add default content if no content was added
    if (!hasContent) {
      html += '  <div>Click to edit this slide.</div>\n';
    }
    
    html += '</body>\n</html>';
    return html;
  } catch (error) {
    console.error('[astToHtml] Fatal error during AST conversion:', error);
    return getDefaultHtml('Error', 'An error occurred while generating the slide.');
  }
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Get a default HTML template
 */
function getDefaultHtml(title: string, message: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background: #f5f5f5;
      color: #333;
    }
  </style>
</head>
<body>
  <div>${message}</div>
</body>
</html>`;
} 
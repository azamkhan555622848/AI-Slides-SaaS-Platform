import { SlideAST, isTitle, isText, isImage, isList, isChart, isCode } from "@/types/ast";
import { parse as parseHTML, stringify as stringifyHTML } from 'himalaya';

/**
 * Converts HTML to a SlideAST array
 * @param html HTML string to convert
 * @returns Array of SlideAST nodes
 */
export function htmlToAST(html: string): SlideAST[] {
  try {
    // Parse HTML to JSON structure
    const parsedHtml = parseHTML(html);
    
    // Find the content container (typically a div with class="slide-content")
    const contentContainer = findContentContainer(parsedHtml);
    
    if (!contentContainer) {
      console.error('Could not find slide content container in HTML');
      return [];
    }
    
    // Extract children of the content container and convert to AST nodes
    const astNodes: SlideAST[] = [];
    
    if (contentContainer.children && Array.isArray(contentContainer.children)) {
      contentContainer.children.forEach(child => {
        const node = elementToASTNode(child);
        if (node) {
          astNodes.push(node);
        }
      });
    }
    
    return astNodes;
  } catch (error) {
    console.error('Error parsing HTML to AST:', error);
    return [];
  }
}

/**
 * Converts a SlideAST array to HTML
 * @param ast Array of SlideAST nodes
 * @returns HTML string
 */
export function astToHTML(ast: SlideAST[]): string {
  try {
    // Create container element
    const containerElement = {
      type: 'element',
      tagName: 'div',
      attributes: [{ key: 'class', value: 'slide-content' }],
      children: ast.map(astNodeToElement)
    };
    
    // Convert to HTML string
    const htmlString = stringifyHTML([containerElement]);
    return htmlString;
  } catch (error) {
    console.error('Error converting AST to HTML:', error);
    return '<div class="slide-content"></div>';
  }
}

// Helper function to find the content container in the parsed HTML
function findContentContainer(elements: any[]): any {
  if (!elements || !Array.isArray(elements)) {
    return null;
  }
  
  // Try to find a div with class "slide-content"
  for (const element of elements) {
    if (element.type === 'element' && element.tagName === 'div') {
      const classAttr = element.attributes.find((attr: any) => 
        attr.key === 'class' && attr.value.includes('slide-content')
      );
      
      if (classAttr) {
        return element;
      }
    }
    
    // Recursively search children
    if (element.children && Array.isArray(element.children)) {
      const found = findContentContainer(element.children);
      if (found) {
        return found;
      }
    }
  }
  
  // If not found, return the first div if available
  for (const element of elements) {
    if (element.type === 'element' && element.tagName === 'div') {
      return element;
    }
  }
  
  // If no div is found, return the first element
  return elements[0];
}

// Converts an HTML element to an AST node
function elementToASTNode(element: any): SlideAST | null {
  if (!element || element.type !== 'element') {
    return null;
  }
  
  switch (element.tagName) {
    case 'h1':
    case 'h2': 
    case 'h3':
      return {
        type: 'title',
        text: getElementText(element),
        level: parseInt(element.tagName.charAt(1)) as 1 | 2 | 3
      };
    
    case 'p':
      return {
        type: 'text',
        text: getElementText(element)
      };
    
    case 'img':
      const src = getAttributeValue(element, 'src') || '';
      const alt = getAttributeValue(element, 'alt') || '';
      const widthStr = getAttributeValue(element, 'width');
      const heightStr = getAttributeValue(element, 'height');
      
      return {
        type: 'image',
        src,
        alt,
        ...(widthStr && { width: parseInt(widthStr) }),
        ...(heightStr && { height: parseInt(heightStr) })
      };
    
    case 'ul':
    case 'ol':
      const items = getListItems(element);
      return {
        type: 'list',
        ordered: element.tagName === 'ol',
        items
      };
    
    case 'pre':
      // Look for code elements within pre
      const codeElement = element.children?.find((child: any) => 
        child.type === 'element' && child.tagName === 'code'
      );
      
      if (codeElement) {
        const languageClass = getAttributeValue(codeElement, 'class') || '';
        const language = languageClass.replace('language-', '');
        
        return {
          type: 'code',
          code: getElementText(codeElement),
          language: language || undefined
        };
      }
      return null;
    
    case 'div':
      // Check if this is a chart container
      const isChartContainer = element.attributes.some((attr: any) => 
        attr.key === 'class' && attr.value.includes('chart')
      );
      
      if (isChartContainer) {
        // Try to extract chart data from data attributes or child elements
        const chartType = getAttributeValue(element, 'data-chart-type') || 'bar';
        const dataElement = element.children?.find((child: any) => 
          child.type === 'element' && 
          child.attributes.some((attr: any) => attr.key === 'class' && attr.value.includes('chart-data'))
        );
        
        let chartData = {
          labels: [],
          values: []
        };
        
        // Try to parse data from attribute or child element
        const dataAttr = getAttributeValue(element, 'data-chart');
        if (dataAttr) {
          try {
            chartData = JSON.parse(dataAttr);
          } catch (e) {
            console.error('Failed to parse chart data attribute:', e);
          }
        } else if (dataElement) {
          const dataText = getElementText(dataElement);
          try {
            chartData = JSON.parse(dataText);
          } catch (e) {
            console.error('Failed to parse chart data element:', e);
          }
        }
        
        return {
          type: 'chart',
          kind: chartType as 'bar' | 'line' | 'pie',
          data: chartData,
          title: getAttributeValue(element, 'data-title')
        };
      }
      return null;
    
    default:
      return null;
  }
}

// Converts an AST node to an HTML element
function astNodeToElement(node: SlideAST): any {
  if (isTitle(node)) {
    const level = node.level || 1;
    const tagName = `h${level}`;
    
    return {
      type: 'element',
      tagName,
      attributes: [],
      children: [{ type: 'text', content: node.text }]
    };
  }
  
  if (isText(node)) {
    return {
      type: 'element',
      tagName: 'p',
      attributes: [],
      children: [{ type: 'text', content: node.text }]
    };
  }
  
  if (isImage(node)) {
    const attributes = [
      { key: 'src', value: node.src },
      { key: 'alt', value: node.alt || '' }
    ];
    
    if (node.width) {
      attributes.push({ key: 'width', value: String(node.width) });
    }
    
    if (node.height) {
      attributes.push({ key: 'height', value: String(node.height) });
    }
    
    return {
      type: 'element',
      tagName: 'img',
      attributes,
      children: []
    };
  }
  
  if (isList(node)) {
    const tagName = node.ordered ? 'ol' : 'ul';
    const listItems = node.items.map(item => ({
      type: 'element',
      tagName: 'li',
      attributes: [],
      children: [{ type: 'text', content: item }]
    }));
    
    return {
      type: 'element',
      tagName,
      attributes: [],
      children: listItems
    };
  }
  
  if (isChart(node)) {
    // Create data attributes for the chart
    const attributes = [
      { key: 'class', value: 'chart' },
      { key: 'data-chart-type', value: node.kind },
      { key: 'data-chart', value: JSON.stringify(node.data) }
    ];
    
    if (node.title) {
      attributes.push({ key: 'data-title', value: node.title });
    }
    
    return {
      type: 'element',
      tagName: 'div',
      attributes,
      children: [
        {
          type: 'element',
          tagName: 'div',
          attributes: [{ key: 'class', value: 'chart-container' }],
          children: []
        }
      ]
    };
  }
  
  if (isCode(node)) {
    const preAttributes = [];
    const codeAttributes = []; 
    
    if (node.language) {
      codeAttributes.push({ key: 'class', value: `language-${node.language}` });
    }
    
    return {
      type: 'element',
      tagName: 'pre',
      attributes: preAttributes,
      children: [
        {
          type: 'element',
          tagName: 'code',
          attributes: codeAttributes,
          children: [{ type: 'text', content: node.code }]
        }
      ]
    };
  }
  
  // Fallback for unknown node types
  return {
    type: 'element',
    tagName: 'div',
    attributes: [{ key: 'class', value: 'unknown-element' }],
    children: [{ type: 'text', content: JSON.stringify(node) }]
  };
}

// Helper function to get text content from an element
function getElementText(element: any): string {
  if (!element || !element.children) {
    return '';
  }
  
  return element.children.map((child: any) => {
    if (child.type === 'text') {
      return child.content;
    } else if (child.type === 'element') {
      return getElementText(child);
    }
    return '';
  }).join('');
}

// Helper function to get list items from a list element
function getListItems(listElement: any): string[] {
  if (!listElement || !listElement.children) {
    return [];
  }
  
  return listElement.children
    .filter((child: any) => child.type === 'element' && child.tagName === 'li')
    .map((li: any) => getElementText(li));
}

// Helper function to get attribute value from an element
function getAttributeValue(element: any, attributeName: string): string | undefined {
  if (!element || !element.attributes) {
    return undefined;
  }
  
  const attribute = element.attributes.find((attr: any) => attr.key === attributeName);
  return attribute ? attribute.value : undefined;
} 
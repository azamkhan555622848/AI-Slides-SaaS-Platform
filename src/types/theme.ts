/**
 * Theme type definition for slide styling
 */
export interface Theme {
  id: string;
  name: string;
  fontFamily: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent?: string;
  };
  fontSize?: {
    base: string;
    heading: string;
    subheading: string;
  };
} 
export * from './slide';
export * from './ast';
export * from './theme';

export type Message = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
};

export type Slide = {
  id: string;
  code: string;
  html?: string;
  title?: string;
  order?: number;
};

export type Chat = {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  subscription?: 'free' | 'premium' | 'enterprise';
};

export type Theme = {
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
};

export type Presentation = {
  id: string;
  title: string;
  slides: Slide[];
  theme: Theme;
  createdAt: Date;
  updatedAt: Date;
};

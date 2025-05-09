export type Message = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
};

export type Slide = {
  id: string;
  code: string;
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

export interface Theme {
  id: string;
  name: string;
  colors: {
    background: string;
    text: string;
    accent: string;
    secondary: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
}

export type Presentation = {
  id: string;
  title: string;
  slides: Slide[];
  theme: Theme;
  createdAt: Date;
  updatedAt: Date;
};

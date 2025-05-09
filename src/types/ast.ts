// AST type definitions for structured slide editing
export type SlideASTType = 'title' | 'text' | 'image' | 'list' | 'chart' | 'code';

export interface BaseSlidePart {
  type: SlideASTType;
}

export interface TitleNode extends BaseSlidePart {
  type: 'title';
  text: string;
  level?: 1 | 2 | 3;
}

export interface TextNode extends BaseSlidePart {
  type: 'text';
  text: string;
}

export interface ImageNode extends BaseSlidePart {
  type: 'image';
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface ListNode extends BaseSlidePart {
  type: 'list';
  ordered: boolean;
  items: string[];
}

export interface ChartData {
  labels: string[];
  values: number[];
  colors?: string[];
}

export interface ChartNode extends BaseSlidePart {
  type: 'chart';
  kind: 'bar' | 'line' | 'pie';
  data: ChartData;
  title?: string;
}

export interface CodeNode extends BaseSlidePart {
  type: 'code';
  code: string;
  language?: string;
}

export type SlideAST = TitleNode | TextNode | ImageNode | ListNode | ChartNode | CodeNode;

// Helper functions for type checking
export const isTitle = (node: SlideAST): node is TitleNode => node.type === 'title';
export const isText = (node: SlideAST): node is TextNode => node.type === 'text';
export const isImage = (node: SlideAST): node is ImageNode => node.type === 'image';
export const isList = (node: SlideAST): node is ListNode => node.type === 'list';
export const isChart = (node: SlideAST): node is ChartNode => node.type === 'chart';
export const isCode = (node: SlideAST): node is CodeNode => node.type === 'code';

// Extend the existing Slide type with AST support
import { Slide as BaseSlide } from "@/types";

export interface SlideWithAST extends BaseSlide {
  ast: SlideAST[];
} 
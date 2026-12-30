export type Lang = 'ar' | 'en';

export type Level = 'مبتدئ' | 'متوسط' | 'متقدم';

export interface Prompt {
  id: string;
  title: string;
  description: string;
  specialty: string;
  tags: string[];
  level: Level;
  lang: Lang;
  body: string;
  /** نسخة جاهزة للاستخدام من غير أي متغيرات — نطاق عام */
  general?: string;
  source: 'builtin' | 'imported';
}

export interface PlaybookStep {
  prompt: string;
  title?: string;
  note?: string;
}

export interface Playbook {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
  duration?: string;
  steps: PlaybookStep[];
  body: string;
}

export type Theme = 'dark' | 'light';

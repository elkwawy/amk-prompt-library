import type { Lang, Level, Playbook, PlaybookStep, Prompt } from '../types';
import { parseFrontmatter } from '../lib/markdown';
import { SPECIALTIES } from './specialties';

const LEVELS: Level[] = ['مبتدئ', 'متوسط', 'متقدم'];

// نحمّل كل ملفات الماركداون من مجلد data وقت الـ build
const promptModules = import.meta.glob('/data/prompts/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const playbookModules = import.meta.glob('/data/playbooks/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const SPECIALTY_ORDER = new Map<string, number>(SPECIALTIES.map((s, index) => [s.id, index]));

function asString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function toTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(/[,\u060C]/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

function toLevel(value: unknown): Level {
  return LEVELS.includes(value as Level) ? (value as Level) : 'متوسط';
}

function toLang(value: unknown): Lang {
  return asString(value).toLowerCase().startsWith('en') ? 'en' : 'ar';
}

function parsePrompt(path: string, raw: string): Prompt | null {
  const { data, body } = parseFrontmatter(raw);
  const title = asString(data.title);
  const fileId = (path.split('/').pop() ?? '').replace(/\.md$/i, '');
  const id = asString(data.id) || fileId;
  if (!title || !id || !body) {
    console.warn(`[AMK] تم تخطي ملف برومبت غير مكتمل: ${path}`);
    return null;
  }

  return {
    id,
    title,
    description: asString(data.description),
    specialty: asString(data.specialty) || 'general',
    tags: toTags(data.tags),
    level: toLevel(data.level),
    lang: toLang(data.lang),
    body,
    general: asString(data.general) || undefined,
    source: 'builtin',
  };
}

function parsePlaybook(path: string, raw: string, promptIds: Set<string>): Playbook | null {
  const { data, body } = parseFrontmatter(raw);
  const title = asString(data.title);
  const fileId = (path.split('/').pop() ?? '').replace(/\.md$/i, '');
  const id = asString(data.id) || fileId;
  if (!title || !id) {
    console.warn(`[AMK] تم تخطي ملف مسار غير مكتمل: ${path}`);
    return null;
  }

  const rawSteps: unknown[] = Array.isArray(data.steps) ? data.steps : [];
  const steps: PlaybookStep[] = [];
  for (const item of rawSteps) {
    let promptId = '';
    let stepTitle: string | undefined;
    let note: string | undefined;
    if (typeof item === 'string') {
      promptId = item.trim();
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      promptId = asString(obj.prompt);
      stepTitle = asString(obj.title) || undefined;
      note = asString(obj.note) || undefined;
    }
    if (!promptId) continue;
    if (!promptIds.has(promptId)) {
      console.warn(`[AMK] المسار "${id}" بيشاور على برومبت غير موجود: ${promptId}`);
      continue;
    }
    steps.push({ prompt: promptId, title: stepTitle, note });
  }

  if (steps.length === 0) {
    console.warn(`[AMK] المسار "${id}" من غير خطوات صالحة — تم تخطيه.`);
    return null;
  }

  const duration = asString(data.duration) || undefined;

  return {
    id,
    title,
    tagline: asString(data.tagline),
    description: asString(data.description),
    icon: asString(data.icon) || 'Layers',
    color: asString(data.color) || '#6366f1',
    duration,
    steps,
    body,
  };
}

const parsedPrompts = Object.entries(promptModules)
  .map(([path, raw]) => parsePrompt(path, raw))
  .filter((p): p is Prompt => p !== null);

// نرتب: حسب ترتيب التخصصات ثم العنوان
parsedPrompts.sort((a, b) => {
  const orderA = SPECIALTY_ORDER.get(a.specialty) ?? 999;
  const orderB = SPECIALTY_ORDER.get(b.specialty) ?? 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.title.localeCompare(b.title, 'ar');
});

export const BASE_PROMPTS: Prompt[] = parsedPrompts;

const promptIds = new Set(BASE_PROMPTS.map((p) => p.id));

export const PLAYBOOKS: Playbook[] = Object.entries(playbookModules)
  .map(([path, raw]) => parsePlaybook(path, raw, promptIds))
  .filter((p): p is Playbook => p !== null)
  .sort((a, b) => a.title.localeCompare(b.title, 'ar'));

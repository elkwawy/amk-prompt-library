import type { Lang, Level, Prompt } from '../types';
import { parseFrontmatter, stringifyFrontmatter } from './markdown';
import { downloadFile, slugify, uidSuffix } from './utils';

const LEVELS: Level[] = ['مبتدئ', 'متوسط', 'متقدم'];

function asString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(/[,\u060C]/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeLevel(value: unknown): Level {
  return LEVELS.includes(value as Level) ? (value as Level) : 'متوسط';
}

function normalizeLang(value: unknown): Lang {
  return asString(value).toLowerCase().startsWith('en') ? 'en' : 'ar';
}

/** يحوّل أي كائن (من JSON أو Frontmatter) لبرومبت صالح للاستخدام المحلي */
export function normalizePrompt(raw: Record<string, unknown>, fallbackId = ''): Prompt | null {
  const body = asString(raw.body);
  const title = asString(raw.title) || asString(raw.name);
  if (!body && !title) return null;

  const baseId = asString(raw.id) || fallbackId || slugify(title) || `prompt-${uidSuffix()}`;
  const tags = normalizeTags(raw.tags ?? raw.keywords);

  return {
    id: baseId,
    title: title || baseId,
    description: asString(raw.description),
    specialty: asString(raw.specialty) || 'general',
    tags,
    level: normalizeLevel(raw.level),
    lang: normalizeLang(raw.lang ?? raw.language),
    body: body || title,
    general: asString(raw.general) || undefined,
    source: 'imported',
  };
}

/** يحوّل برومبت لملف Markdown كامل قابل للنسخ أو الحفظ */
export function promptToMarkdown(prompt: Prompt, bodyOverride?: string): string {
  return stringifyFrontmatter(
    {
      id: prompt.id,
      title: prompt.title,
      description: prompt.description || undefined,
      specialty: prompt.specialty,
      tags: prompt.tags.length ? prompt.tags : undefined,
      level: prompt.level,
      lang: prompt.lang,
      general: prompt.general || undefined,
    },
    bodyOverride ?? prompt.body,
  );
}

export function exportPromptMarkdown(prompt: Prompt, bodyOverride?: string): void {
  downloadFile(
    `${prompt.id}.md`,
    promptToMarkdown(prompt, bodyOverride),
    'text/markdown;charset=utf-8',
  );
}

export function exportLibraryJson(prompts: Prompt[]): void {
  const payload = {
    app: 'AMK Prompt Library',
    version: 1,
    exportedAt: new Date().toISOString(),
    count: prompts.length,
    prompts: prompts.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      specialty: p.specialty,
      tags: p.tags,
      level: p.level,
      lang: p.lang,
      body: p.body,
      general: p.general || undefined,
    })),
  };
  downloadFile(
    `amk-prompt-library-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  );
}

export interface ImportResult {
  prompts: Prompt[];
  errors: string[];
}

/** يقرأ ملفات JSON أو Markdown ويرجّع برومبتات جاهزة للدمج في الطبقة المحلية */
export async function parseImportFiles(files: File[]): Promise<ImportResult> {
  const prompts: Prompt[] = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      const text = await file.text();
      const name = file.name.replace(/\.[^.]+$/, '');

      if (/\.json$/i.test(file.name)) {
        const json = JSON.parse(text);
        const list: unknown[] = Array.isArray(json) ? json : Array.isArray(json?.prompts) ? json.prompts : [json];
        let count = 0;
        for (const item of list) {
          if (item && typeof item === 'object') {
            const normalized = normalizePrompt(item as Record<string, unknown>);
            if (normalized) {
              prompts.push(normalized);
              count += 1;
            }
          }
        }
        if (count === 0) errors.push(`${file.name}: مفيش برومبتات صالحة جوه الملف.`);
      } else {
        const { data, body } = parseFrontmatter(text);
        const normalized = normalizePrompt({ ...data, body }, slugify(name) || name);
        if (normalized) {
          prompts.push(normalized);
        } else {
          errors.push(`${file.name}: الملف فاضي أو غير صالح.`);
        }
      }
    } catch (error) {
      errors.push(`${file.name}: ${(error as Error).message || 'تعذّر قراءة الملف'}`);
    }
  }

  return { prompts, errors };
}

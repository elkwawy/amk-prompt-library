import { parse, stringify } from 'yaml';

export interface ParsedMarkdown {
  data: Record<string, unknown>;
  body: string;
}

/** يفصل الـ Frontmatter (YAML بين ---) عن نص الماركداون */
export function parseFrontmatter(raw: string): ParsedMarkdown {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) {
    return { data: {}, body: normalized.trim() };
  }
  let data: Record<string, unknown> = {};
  try {
    const parsed = parse(match[1]);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>;
    }
  } catch (error) {
    console.warn('تعذّر قراءة الـ Frontmatter:', error);
  }
  return { data, body: match[2].trim() };
}

/** يبني ملف ماركداون كامل من Frontmatter + النص */
export function stringifyFrontmatter(data: Record<string, unknown>, body: string): string {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== '') clean[key] = value;
  }
  const yaml = stringify(clean, { lineWidth: 0 }).trimEnd();
  return `---\n${yaml}\n---\n\n${body.trim()}\n`;
}

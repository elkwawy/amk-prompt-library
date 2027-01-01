export interface TemplatePart {
  type: 'text' | 'var';
  text: string;
  name?: string;
  value?: string;
  filled?: boolean;
}

const VAR_PATTERN = /\{\{\s*([^{}]+?)\s*\}\}/g;

/** يستخرج أسماء المتغيرات الفريدة بترتيب ظهورها */
export function extractVariables(body: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const match of body.matchAll(VAR_PATTERN)) {
    const name = match[1].trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

/** يقسّم النص لأجزاء: نص ثابت + متغيرات (مع القيم المعبأة) للعرض الملوّن */
export function splitTemplate(body: string, values: Record<string, string>): TemplatePart[] {
  const parts: TemplatePart[] = [];
  let lastIndex = 0;
  for (const match of body.matchAll(VAR_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ type: 'text', text: body.slice(lastIndex, index) });
    }
    const name = match[1].trim();
    const value = (values[name] ?? '').trim();
    parts.push({
      type: 'var',
      text: match[0],
      name,
      value,
      filled: value.length > 0,
    });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < body.length) {
    parts.push({ type: 'text', text: body.slice(lastIndex) });
  }
  return parts;
}

/** يحوّل القالب لنص نهائي جاهز للنسخ أو الإرسال للموديل */
export function renderTemplate(body: string, values: Record<string, string>): string {
  return body.replace(VAR_PATTERN, (full, rawName: string) => {
    const value = (values[rawName.trim()] ?? '').trim();
    return value.length > 0 ? value : full;
  });
}

const LONG_HINTS = [
  'فكرة',
  'وصف',
  'نص',
  'محتوى',
  'تفاصيل',
  'متطلبات',
  'رسالة',
  'سياق',
  'المنتج',
  'المشكلة',
  'الجمهور',
  'الهدف',
  'تعليمات',
  'مواصفات',
  'كود',
  'سكريبت',
  'سكربت',
  'features',
  'description',
  'content',
  'idea',
  'context',
  'requirements',
  'details',
  'message',
];

/** يخمّن إن كان المتغير محتاج textarea بدل input عادي */
export function isLongVariable(name: string): boolean {
  const lower = name.toLowerCase();
  return LONG_HINTS.some((hint) => lower.includes(hint.toLowerCase()));
}

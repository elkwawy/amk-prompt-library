import { useEffect } from 'react';

export const BRAND = 'AMK Prompt Library';

const DEFAULT_TITLE = `${BRAND} — مكتبة البرومبتات`;

const DEFAULT_DESCRIPTION =
  'AMK Prompt Library — مكتبة برومبتات عربية جاهزة وعملية للمطورين والمسوّقين: من أول فكرة المشروع لحد إطلاق كامبين تسويقي كامل.';

/**
 * يحدّث عنوان الصفحة ووصفها حسب الصفحة الحالية.
 * مرّر title بدون اسم البراند — الهوك بيضيفه تلقائياً.
 */
export function usePageMeta(title?: string, description?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND}` : DEFAULT_TITLE;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', description?.trim() ? description.trim() : DEFAULT_DESCRIPTION);
    }
  }, [title, description]);
}

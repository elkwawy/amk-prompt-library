import { Braces, Download, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportPromptMarkdown } from '../lib/transfer';
import { cn } from '../lib/utils';
import { extractVariables, isLongVariable, renderTemplate, splitTemplate } from '../lib/variables';
import type { Prompt } from '../types';
import { CopyButton } from './CopyButton';

interface PromptRunnerProps {
  prompt: Prompt;
  /** نسخة مضغوطة تُستخدم جوه خطوات المسارات */
  compact?: boolean;
}

type Scope = 'general' | 'custom';

export function PromptRunner({ prompt, compact = false }: PromptRunnerProps) {
  const { addRecent } = useApp();
  const [values, setValues] = useState<Record<string, string>>({});
  const variables = useMemo(() => extractVariables(prompt.body), [prompt.body]);

  const explicitGeneral = prompt.general?.trim() ?? '';
  const hasExplicitGeneral = explicitGeneral.length > 0;
  const generalText = explicitGeneral || (variables.length === 0 ? prompt.body.trim() : '');
  const hasGeneral = generalText.length > 0;
  const showToggle = hasGeneral && (hasExplicitGeneral || variables.length > 0);
  const [scope, setScope] = useState<Scope>(hasGeneral ? 'general' : 'custom');

  useEffect(() => {
    setValues({});
    setScope(hasGeneral ? 'general' : 'custom');
  }, [prompt.id, hasGeneral]);

  const mode: Scope = hasGeneral ? scope : 'custom';
  const isGeneral = mode === 'general';

  const parts = useMemo(() => splitTemplate(prompt.body, values), [prompt.body, values]);
  const rendered = useMemo(() => renderTemplate(prompt.body, values), [prompt.body, values]);
  const outputText = isGeneral ? generalText : rendered;

  const filled = variables.filter((name) => (values[name] ?? '').trim().length > 0).length;
  const remaining = variables.length - filled;
  const allFilled = remaining === 0;
  const hasValues = filled > 0;
  const isEnglish = prompt.lang === 'en';

  const subtitle = isGeneral
    ? 'جاهز للنسخ زي ما هو — من غير ما تدخل أي بيانات.'
    : variables.length === 0
      ? 'البرومبت جاهز للاستخدام مباشرة — مفيش متغيرات مطلوبة.'
      : allFilled
        ? 'كل المتغيرات اتملت ✓ جاهز للنسخ.'
        : `فاضل ${remaining} من ${variables.length}.`;

  const setValue = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="card overflow-hidden">
      {/* رأس البطاقة + اختيار النطاق */}
      <div
        className={cn(
          'flex flex-wrap items-start gap-3 border-b border-border/60',
          compact ? 'p-4' : 'p-4 sm:p-5',
        )}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
          {isGeneral ? <Sparkles size={17} /> : <Braces size={17} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold">{isGeneral ? 'نطاق عام' : 'نطاق خاص'}</h2>
          <p className="mt-0.5 text-[11px] leading-5 text-muted">{subtitle}</p>
          {!isGeneral && variables.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-card2 sm:w-36">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-all duration-500"
                  style={{ width: `${(filled / variables.length) * 100}%` }}
                />
              </div>
              <span className="text-[11px] tabular-nums text-muted">
                {filled}/{variables.length}
              </span>
            </div>
          )}
        </div>

        {showToggle && (
          <div
            role="group"
            aria-label="نطاق استخدام البرومبت"
            className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-border/70 bg-card2/70 p-0.5"
          >
            <button
              type="button"
              onClick={() => setScope('general')}
              aria-pressed={isGeneral}
              title="نطاق عام: البرومبت جاهز للنسخ من غير أي بيانات"
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[0.6rem] px-2.5 py-1.5 text-[11px] font-bold transition-colors',
                isGeneral
                  ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                  : 'text-muted hover:text-foreground',
              )}
            >
              <Sparkles size={12} />
              نطاق عام
            </button>
            <button
              type="button"
              onClick={() => setScope('custom')}
              aria-pressed={!isGeneral}
              title="نطاق خاص: عبّي المتغيرات عشان البرومبت يبقى مخصص لمشروعك"
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[0.6rem] px-2.5 py-1.5 text-[11px] font-bold transition-colors',
                !isGeneral
                  ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                  : 'text-muted hover:text-foreground',
              )}
            >
              <SlidersHorizontal size={12} />
              نطاق خاص
            </button>
          </div>
        )}
      </div>

      {/* فورم المتغيرات — للنطاق الخاص بس */}
      {!isGeneral && variables.length > 0 && (
        <div className={cn('grid gap-3 sm:grid-cols-2', compact ? 'p-4' : 'gap-4 p-4 sm:p-5')}>
          {variables.map((name, index) => {
            const id = `var-${prompt.id}-${index}`;
            const long = isLongVariable(name);
            const value = values[name] ?? '';
            return (
              <div key={name} className={long ? 'sm:col-span-2' : undefined}>
                <label
                  htmlFor={id}
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/90"
                >
                  <span className="font-mono text-[11px] text-primary" dir="ltr">
                    {name}
                  </span>
                  {value.trim().length > 0 && (
                    <span className="text-[10px] font-normal text-emerald-500 dark:text-emerald-400">
                      ✓
                    </span>
                  )}
                </label>
                {long ? (
                  <textarea
                    id={id}
                    rows={2}
                    dir="auto"
                    className="input min-h-[4.25rem] resize-y leading-6"
                    placeholder={`اكتب ${name}...`}
                    value={value}
                    onChange={(event) => setValue(name, event.target.value)}
                  />
                ) : (
                  <input
                    id={id}
                    type="text"
                    dir="auto"
                    className="input"
                    placeholder={`اكتب ${name}...`}
                    value={value}
                    onChange={(event) => setValue(name, event.target.value)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* أزرار + معاينة */}
      <div className={cn('border-t border-border/60 bg-card2/30', compact ? 'p-4' : 'p-4 sm:p-5')}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <CopyButton
            text={() => outputText}
            label="نسخ البرومبت"
            copiedLabel="اتنسخ ✓"
            className="btn-primary"
            onCopied={() => addRecent(prompt.id)}
          />
          <button
            type="button"
            onClick={() => exportPromptMarkdown(prompt, outputText)}
            className="btn btn-ghost btn-sm"
            title="تحميل البرومبت كملف Markdown"
          >
            <Download size={14} />
            تحميل .md
          </button>
          {!isGeneral && hasValues && (
            <button
              type="button"
              onClick={() => setValues({})}
              className="btn btn-ghost btn-sm"
            >
              <RotateCcw size={14} />
              مسح القيم
            </button>
          )}
          <span className="ms-auto hidden items-center gap-1.5 text-[11px] text-muted sm:inline-flex">
            <Sparkles size={12} className="text-primary" />
            {isGeneral ? 'جاهز للنسخ فوراً' : 'المعاينة بتتحدث لحظياً'}
          </span>
        </div>

        <div
          dir={isEnglish ? 'ltr' : 'auto'}
          className={cn(
            'overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-border/70 bg-background/50 p-4 text-[13.5px] leading-7',
            isEnglish && 'text-left',
            compact ? 'max-h-72' : 'max-h-[26rem]',
          )}
        >
          {isGeneral
            ? generalText
            : parts.map((part, index) =>
                part.type === 'text' ? (
                  <span key={index}>{part.text}</span>
                ) : part.filled ? (
                  <span
                    key={index}
                    className="mx-0.5 rounded-md bg-primary/20 px-1.5 py-0.5 font-semibold text-primary [box-decoration-break:clone]"
                  >
                    {part.value}
                  </span>
                ) : (
                  <span
                    key={index}
                    dir="ltr"
                    className="mx-0.5 inline-block rounded-md border border-dashed border-amber-400/60 bg-amber-400/10 px-1.5 py-0.5 font-mono text-xs text-amber-600 dark:text-amber-300"
                  >
                    {`{{${part.name}}}`}
                  </span>
                ),
              )}
        </div>
      </div>
    </section>
  );
}

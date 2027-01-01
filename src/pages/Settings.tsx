import {
  Check,
  Download,
  FileJson,
  Trash2,
  TriangleAlert,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { SpecialtyBadge } from '../components/SpecialtyIcon';
import { useApp } from '../context/AppContext';
import { usePageMeta } from '../lib/meta';
import { exportLibraryJson, parseImportFiles } from '../lib/transfer';
import { cn } from '../lib/utils';

function SectionTitle({
  icon: Icon,
  title,
  desc,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
        <Icon size={19} />
      </span>
      <div>
        <h2 className="text-base font-extrabold">{title}</h2>
        <p className="mt-0.5 text-xs leading-6 text-muted">{desc}</p>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/70 bg-card2/40 px-3 py-2.5">
      <div className="text-lg font-extrabold tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] text-muted">{label}</div>
    </div>
  );
}

export function Settings() {
  usePageMeta('الإعدادات', 'تصدير واستيراد المكتبة والتحكم في البيانات المحلية المحفوظة في المتصفح.');
  const {
    prompts,
    imported,
    addImported,
    removeImported,
    clearImported,
    favorites,
    recent,
    progress,
    clearLocalData,
  } = useApp();

  const [importBusy, setImportBusy] = useState(false);
  const [importResult, setImportResult] = useState<{ added: number; errors: string[] } | null>(
    null,
  );
  const [confirmClear, setConfirmClear] = useState(false);

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    setImportBusy(true);
    setImportResult(null);
    try {
      const result = await parseImportFiles(files);
      if (result.prompts.length > 0) addImported(result.prompts);
      setImportResult({ added: result.prompts.length, errors: result.errors });
    } catch (error) {
      setImportResult({ added: 0, errors: [(error as Error).message || 'فشل الاستيراد'] });
    } finally {
      setImportBusy(false);
    }
  };

  const startedPlaybooks = Object.values(progress).filter((list) => list.length > 0).length;

  return (
    <div>
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold text-primary">الإعدادات</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">إعدادات المكتبة</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          صدّر مكتبتك، استورد برومبتات إضافية، وتحكم في البيانات المحلية المحفوظة في المتصفح ده.
          كل حاجة محلية — مفيش أي بيانات بتتبعت لأي سيرفر.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* تصدير واستيراد */}
        <section className="card p-5 sm:p-6">
          <SectionTitle
            icon={FileJson}
            title="تصدير واستيراد"
            desc="صدّر المكتبة كملف JSON، أو استورد برومبتات جاهزة (JSON أو Markdown) كطبقة محلية في المتصفح ده."
          />

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => exportLibraryJson(prompts)}
            >
              <Download size={15} />
              تصدير المكتبة JSON
            </button>
            <label className={cn('btn btn-ghost cursor-pointer', importBusy && 'opacity-60')}>
              <Upload size={15} />
              {importBusy ? 'جاري القراءة...' : 'استيراد ملفات'}
              <input
                type="file"
                accept=".json,.md,.markdown,application/json,text/markdown"
                multiple
                className="sr-only"
                onChange={handleImport}
                disabled={importBusy}
              />
            </label>
          </div>

          <p className="mt-3 text-[11px] leading-6 text-muted">
            الاستيراد بيقبل JSON (تصدير المكتبة أو مصفوفة برومبتات) أو ملفات{' '}
            <code dir="ltr" className="font-mono">
              .md
            </code>{' '}
            بنفس شكل ملفات المكتبة. لو فيه برومبت بنفس الـ ID، المستورد بيحل محل الأصلي في المكتبة
            (ولو مسحته، الأصلي بيرجع تاني).
          </p>

          {importResult && (
            <div className="mt-3 rounded-xl border border-border/70 bg-card2/40 p-3 text-xs leading-6">
              {importResult.added > 0 && (
                <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <Check size={14} />
                  اتضاف {importResult.added} برومبت للطبقة المحلية.
                </p>
              )}
              {importResult.errors.map((error, index) => (
                <p
                  key={index}
                  className="mt-1 flex items-start gap-1.5 text-rose-600 dark:text-rose-400"
                >
                  <TriangleAlert size={13} className="mt-1 shrink-0" />
                  <span dir="auto">{error}</span>
                </p>
              ))}
            </div>
          )}

          <div className="mt-5 border-t border-border/60 pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold">
                البرومبتات المستوردة <span className="text-muted">({imported.length})</span>
              </h3>
              {imported.length > 0 && (
                <button
                  type="button"
                  onClick={clearImported}
                  className="cursor-pointer text-[11px] font-semibold text-rose-500 hover:underline"
                >
                  مسح الكل
                </button>
              )}
            </div>

            {imported.length === 0 ? (
              <p className="text-[11.5px] leading-6 text-muted">
                مفيش برومبتات مستوردة حالياً. البرومبتات المستوردة بتظهر في المكتبة بعلامة
                «مستورد» وبتتخزن في المتصفح ده بس — عشان تضاف للكل، حطها كملف في{' '}
                <code dir="ltr" className="font-mono">
                  data/prompts
                </code>
                .
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {imported.map((prompt) => (
                  <li
                    key={prompt.id}
                    className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-card2/30 p-2.5"
                  >
                    <SpecialtyBadge id={prompt.specialty} link={false} />
                    <Link
                      to={`/prompt/${prompt.id}`}
                      className="min-w-0 flex-1 truncate text-xs font-semibold hover:text-primary"
                    >
                      {prompt.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeImported(prompt.id)}
                      className="icon-btn h-8 w-8 rounded-lg hover:border-rose-400/50 hover:text-rose-500"
                      aria-label={`حذف ${prompt.title}`}
                      title="حذف المستورد"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* البيانات المحلية */}
        <section className="card p-5 sm:p-6">
          <SectionTitle
            icon={Trash2}
            title="البيانات المحلية"
            desc="كل حاجة محفوظة في المتصفح ده: المفضلة، آخر استخدام، البرومبتات المستوردة، وتقدم المسارات."
          />

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <MiniStat label="المفضلة" value={favorites.length} />
            <MiniStat label="آخر استخدام" value={recent.length} />
            <MiniStat label="مستوردة" value={imported.length} />
            <MiniStat label="مسارات بدأتها" value={startedPlaybooks} />
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="btn btn-ghost btn-sm mt-5 border-rose-400/40 text-rose-600 hover:border-rose-400/60 hover:bg-rose-500/10 dark:text-rose-400"
            >
              <Trash2 size={13} />
              مسح كل البيانات المحلية
            </button>
          ) : (
            <div className="mt-5 rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4">
              <p className="text-xs leading-6 text-rose-600 dark:text-rose-300">
                متأكد؟ ده هيمسح المفضلة، آخر استخدام، البرومبتات المستوردة، وتقدم المسارات
                (الثيم هيفضل زي ما هو). الخطوة دي مش بترجع.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearLocalData();
                    setConfirmClear(false);
                    setImportResult(null);
                  }}
                  className="btn btn-sm bg-rose-500 text-white hover:bg-rose-600"
                >
                  <Trash2 size={13} />
                  أيوه، امسح الكل
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn btn-ghost btn-sm"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          <p className="mt-4 text-[11px] leading-6 text-muted">
            ملحوظة: البرومبتات الأساسية جاية من ملفات{' '}
            <code dir="ltr" className="font-mono">
              data/prompts
            </code>{' '}
            في الريبو، فمسح البيانات المحلية مش بيأثر عليها.
          </p>
        </section>
      </div>
    </div>
  );
}

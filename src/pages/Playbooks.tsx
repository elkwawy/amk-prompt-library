import { Route as RouteIcon } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PlaybookCard } from '../components/PlaybookCard';
import { useApp } from '../context/AppContext';
import { usePageMeta } from '../lib/meta';

const HOW = [
  { n: '1', title: 'اختار المسار', text: 'مسار جاهز لهدف كامل زي كامبين تسويقي أو مشروع ويب من الصفر.' },
  {
    n: '2',
    title: 'امشي على الخطوات',
    text: 'كل خطوة برومبت جاهز — انسخه على طول في النطاق العام، أو عبّي متغيراته في النطاق الخاص، واستخدمه مع الموديل اللي بتستخدمه.',
  },
  { n: '3', title: 'علّم وكمّل', text: 'علّم على الخطوة لما تخلص، وتقدمك بيفضل محفوظ في المتصفح.' },
];

export function Playbooks() {
  usePageMeta('المسارات العملية', 'مسارات برومبتات متسلسلة لهدف كامل: مشروع ويب، كامبين تسويقي، نمو عضوي، إطلاق منتج، ومراجعة مشروع.');
  const { playbooks } = useApp();

  return (
    <div>
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold text-primary">المسارات العملية</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">برومبتات متسلسلة لهدف كامل</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">
          مش لازم تفكر في كل خطوة لوحدها. اختار المسار اللي يشبه شغلك وامشي خطوة بخطوة: انسخ
          البرومبت على طول في النطاق العام، أو عبّي متغيراته في النطاق الخاص، واستخدمه مع الموديل
          اللي بتستخدمه، وعلّم عليه لما تخلص — وتقدمك بيتحفظ تلقائياً في المتصفح.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {HOW.map((step) => (
          <div key={step.n} className="card flex items-start gap-3 p-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary/15 font-mono text-xs font-bold text-primary">
              {step.n}
            </span>
            <div>
              <h3 className="text-[13px] font-bold">{step.title}</h3>
              <p className="mt-1 text-[11.5px] leading-6 text-muted">{step.text}</p>
            </div>
          </div>
        ))}
      </div>

      {playbooks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {playbooks.map((playbook, index) => (
            <PlaybookCard key={playbook.id} playbook={playbook} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={RouteIcon}
          title="مفيش مسارات لسه"
          description="ضيف ملفات مسار في data/playbooks وهتظهر هنا تلقائياً."
        />
      )}
    </div>
  );
}

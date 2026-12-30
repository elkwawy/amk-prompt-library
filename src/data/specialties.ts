import {
  Blocks,
  BrainCircuit,
  Briefcase,
  ChartColumn,
  Compass,
  Container,
  Database,
  FileText,
  FlaskConical,
  Gem,
  Lightbulb,
  Mail,
  Megaphone,
  MonitorSmartphone,
  PenLine,
  Server,
  Share2,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

export type GroupId = 'dev' | 'marketing' | 'product';

export interface Specialty {
  id: string;
  label: string;
  en: string;
  group: GroupId;
  icon: LucideIcon;
  color: string;
  desc: string;
}

export const GROUPS: { id: GroupId; label: string; desc: string }[] = [
  { id: 'dev', label: 'تطوير وبرمجة', desc: 'من الفكرة للنشر' },
  { id: 'marketing', label: 'تسويق ونمو', desc: 'كامبينات ومحتوى ونتائج' },
  { id: 'product', label: 'منتج ومسار', desc: 'تخطيط ومهنة' },
];

export const SPECIALTIES: Specialty[] = [
  // ── تطوير ──────────────────────────────────────────────
  {
    id: 'frontend',
    label: 'فرونت إند',
    en: 'Frontend',
    group: 'dev',
    icon: MonitorSmartphone,
    color: '#38bdf8',
    desc: 'مكونات، أداء، تصميم متجاوب، Design Systems',
  },
  {
    id: 'backend',
    label: 'باك إند',
    en: 'Backend',
    group: 'dev',
    icon: Server,
    color: '#34d399',
    desc: 'APIs، مصادقة، طوابير مهام، معالجة أخطاء',
  },
  {
    id: 'database',
    label: 'قواعد البيانات',
    en: 'Database',
    group: 'dev',
    icon: Database,
    color: '#a78bfa',
    desc: 'تصميم Schema، تحسين استعلامات، ترحيل بيانات',
  },
  {
    id: 'architecture',
    label: 'المعمارية',
    en: 'Architecture',
    group: 'dev',
    icon: Blocks,
    color: '#818cf8',
    desc: 'تصميم أنظمة، اختيار Tech Stack، مراجعات',
  },
  {
    id: 'devops',
    label: 'DevOps',
    en: 'DevOps',
    group: 'dev',
    icon: Container,
    color: '#fb923c',
    desc: 'Docker، CI/CD، نشر، مراقبة',
  },
  {
    id: 'testing',
    label: 'الاختبارات',
    en: 'Testing',
    group: 'dev',
    icon: FlaskConical,
    color: '#f472b6',
    desc: 'Unit، E2E، تقارير أخطاء، استراتيجيات',
  },
  {
    id: 'security',
    label: 'الأمان',
    en: 'Security',
    group: 'dev',
    icon: ShieldCheck,
    color: '#f87171',
    desc: 'تدقيق أمني، OWASP، نمذجة تهديدات',
  },
  {
    id: 'mobile',
    label: 'الموبايل',
    en: 'Mobile',
    group: 'dev',
    icon: Smartphone,
    color: '#2dd4bf',
    desc: 'معمارية تطبيقات، ASO، أداء',
  },
  {
    id: 'ai',
    label: 'الذكاء الاصطناعي',
    en: 'AI',
    group: 'dev',
    icon: BrainCircuit,
    color: '#e879f9',
    desc: 'System Prompts، RAG، وكلاء، تقييم',
  },

  // ── تسويق ──────────────────────────────────────────────
  {
    id: 'strategy',
    label: 'الاستراتيجية',
    en: 'Strategy',
    group: 'marketing',
    icon: Compass,
    color: '#fbbf24',
    desc: 'خطط تسويقية، Personas، منافسين، تموضع',
  },
  {
    id: 'campaigns',
    label: 'الحملات الإعلانية',
    en: 'Campaigns',
    group: 'marketing',
    icon: Megaphone,
    color: '#fb7185',
    desc: 'كامبين كامل، Meta، Google، TikTok، Landing Pages',
  },
  {
    id: 'content',
    label: 'المحتوى',
    en: 'Content',
    group: 'marketing',
    icon: PenLine,
    color: '#60a5fa',
    desc: 'تقويم محتوى، مقالات، ريلز، إعادة توظيف',
  },
  {
    id: 'seo',
    label: 'SEO',
    en: 'SEO',
    group: 'marketing',
    icon: TrendingUp,
    color: '#4ade80',
    desc: 'تدقيق، كلمات مفتاحية، تحسين صفحات، SEO محلي',
  },
  {
    id: 'email',
    label: 'الإيميل ماركتنج',
    en: 'Email',
    group: 'marketing',
    icon: Mail,
    color: '#c084fc',
    desc: 'تسلسلات ترحيب، سلة متروكة، تواصل بارد',
  },
  {
    id: 'social',
    label: 'السوشيال ميديا',
    en: 'Social',
    group: 'marketing',
    icon: Share2,
    color: '#22d3ee',
    desc: 'استراتيجية، أفكار محتوى، إدارة مجتمع',
  },
  {
    id: 'analytics',
    label: 'التحليلات',
    en: 'Analytics',
    group: 'marketing',
    icon: ChartColumn,
    color: '#facc15',
    desc: 'تتبع، مؤشرات KPI، تقارير أداء',
  },
  {
    id: 'branding',
    label: 'البراندنج',
    en: 'Branding',
    group: 'marketing',
    icon: Gem,
    color: '#f0abfc',
    desc: 'اسم، هوية، نبرة صوت',
  },

  // ── منتج ومسار ─────────────────────────────────────────
  {
    id: 'product',
    label: 'المنتج والتخطيط',
    en: 'Product',
    group: 'product',
    icon: Lightbulb,
    color: '#a3e635',
    desc: 'PRD، نطاق MVP، قصص مستخدم',
  },
  {
    id: 'career',
    label: 'المسار المهني',
    en: 'Career',
    group: 'product',
    icon: Briefcase,
    color: '#94a3b8',
    desc: 'سيرة ذاتية، مقابلات، عروض freelance',
  },
];

export const FALLBACK_SPECIALTY: Specialty = {
  id: 'general',
  label: 'عام',
  en: 'General',
  group: 'product',
  icon: FileText,
  color: '#94a3b8',
  desc: 'برومبتات مستوردة أو عامة',
};

export const SPECIALTY_MAP: Record<string, Specialty> = Object.fromEntries(
  SPECIALTIES.map((s) => [s.id, s]),
);

export function getSpecialty(id: string): Specialty {
  return SPECIALTY_MAP[id] ?? FALLBACK_SPECIALTY;
}

export function getGroup(id: GroupId) {
  return GROUPS.find((g) => g.id === id) ?? GROUPS[0];
}

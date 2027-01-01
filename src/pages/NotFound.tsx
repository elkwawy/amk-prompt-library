import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { usePageMeta } from '../lib/meta';

export function NotFound() {
  usePageMeta('الصفحة غير موجودة');
  return (
    <div className="mx-auto max-w-xl py-10">
      <EmptyState
        icon={Compass}
        title="الصفحة دي مش موجودة"
        description="يمكن الرابط اتغير أو الصفحة اتشالت. ارجع للرئيسية أو كمّل تصفح المكتبة."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/" className="btn btn-primary">
              الرئيسية
            </Link>
            <Link to="/library" className="btn btn-ghost">
              المكتبة
            </Link>
          </div>
        }
      />
    </div>
  );
}

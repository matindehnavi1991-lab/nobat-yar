import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="text-center animate-slide-up max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-6xl font-black text-primary mb-4">404</h1>
        <h2 className="text-2xl font-bold mb-3">صفحه یافت نشد</h2>
        <p className="text-muted-foreground mb-8">
          Page not found — صفحه‌ای که دنبال آن می‌گردید وجود ندارد.
        </p>
        <Link href="/">
          <Button className="gap-2">
            <Home className="w-4 h-4" />
            بازگشت به خانه / Go Home
          </Button>
        </Link>
      </div>
    </div>
  );
}

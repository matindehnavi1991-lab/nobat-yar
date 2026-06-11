import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glow?: boolean;
}

export default function GlassCard({ className, hover = true, glow = false, children, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        'glass rounded-2xl p-6',
        hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10',
        glow && 'animate-glow-pulse',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

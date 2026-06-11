import { useTranslations } from 'next-intl';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReservationStatus, PaymentStatus } from '@/types';

interface StatusBadgeProps {
  status: ReservationStatus | PaymentStatus;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG = {
  pending:   { icon: Clock,         class: 'badge-pending' },
  confirmed: { icon: CheckCircle,   class: 'badge-confirmed' },
  cancelled: { icon: XCircle,       class: 'badge-cancelled' },
  paid:      { icon: CheckCircle,   class: 'badge-confirmed' },
  failed:    { icon: XCircle,       class: 'badge-cancelled' },
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const t = useTranslations();
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;

  const label = status === 'paid'
    ? (t.raw('payment') as Record<string,string>)?.success ?? 'Paid'
    : status === 'failed'
    ? (t.raw('payment') as Record<string,string>)?.failed ?? 'Failed'
    : t(`status.${status as ReservationStatus}`);

  return (
    <span className={cn(cfg.class, size === 'sm' ? 'text-xs' : 'text-sm')}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

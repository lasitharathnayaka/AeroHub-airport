import type { FlightStatus } from '@/types/flight';

interface StatusBadgeProps {
  status: FlightStatus;
  className?: string;
}

const STATUS_STYLES: Record<
  FlightStatus,
  { label: string; container: string; dot: string }
> = {
  BOARDING: {
    label: 'BOARDING',
    container: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    dot: 'bg-amber-400 animate-pulse',
  },
  ON_TIME: {
    label: 'ON TIME',
    container: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  DELAYED: {
    label: 'DELAYED',
    container: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    dot: 'bg-amber-400',
  },
  CANCELLED: {
    label: 'CANCELLED',
    container: 'bg-red-500/10 border-red-500/30 text-red-400',
    dot: 'bg-red-400',
  },
  DEPARTED: {
    label: 'DEPARTED',
    container: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
    dot: 'bg-indigo-400',
  },
};

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-semibold tracking-wider uppercase whitespace-nowrap ${style.container} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

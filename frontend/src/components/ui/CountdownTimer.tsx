import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  initialSeconds: number | null;
  className?: string;
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function CountdownTimer({
  initialSeconds,
  className = '',
}: CountdownTimerProps) {
  const [remaining, setRemaining] = useState<number | null>(initialSeconds);

  useEffect(() => {
    setRemaining(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (remaining === null || remaining <= 0) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remaining === null]);

  if (remaining === null) {
    return <span className={`font-mono text-slate-500 ${className}`}>—</span>;
  }

  return (
    <span className={`font-mono tabular-nums tracking-tight ${className}`}>
      {formatDuration(remaining)}
    </span>
  );
}

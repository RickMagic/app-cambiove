import { ChevronRight } from 'lucide-react';

export type StatusTone = 'live' | 'cache' | 'preview' | 'error';

export interface StatusPillProps {
  tone?: StatusTone;
  label: string;
  onClick?: () => void;
  showChevron?: boolean;
  className?: string;
}

const DOT_COLOR: Record<StatusTone, string> = {
  live: 'var(--ios-green-dot)',
  cache: 'var(--ios-orange)',
  preview: 'var(--ios-blue)',
  error: 'var(--ios-red)',
};

export function StatusPill({
  tone = 'live',
  label,
  onClick,
  showChevron = false,
  className = '',
}: StatusPillProps) {
  const baseClass = [
    'ios-glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums',
    onClick ? 'ios-press cursor-pointer' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="h-[7px] w-[7px] shrink-0 rounded-full"
        style={{ backgroundColor: DOT_COLOR[tone] }}
      />
      <span>{label}</span>
      {showChevron ? (
        <ChevronRight
          className="-mr-0.5 h-3.5 w-3.5 opacity-65"
          strokeWidth={2.2}
        />
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={baseClass}
        style={{ color: 'var(--ios-label-secondary)' }}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className={baseClass} style={{ color: 'var(--ios-label-secondary)' }}>
      {inner}
    </span>
  );
}

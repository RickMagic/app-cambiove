import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface GroupedListProps {
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function GroupedList({
  children,
  className = '',
  'aria-label': ariaLabel,
}: GroupedListProps) {
  return (
    <div
      role="list"
      aria-label={ariaLabel}
      className={[
        'ios-card overflow-hidden rounded-[20px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}

export interface GroupedListRowProps {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  showDivider?: boolean;
  insetDivider?: boolean;
  compact?: boolean;
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  ariaLabel?: string;
  className?: string;
}

export function GroupedListRow({
  leading,
  title,
  subtitle,
  trailing,
  showDivider = true,
  insetDivider = true,
  compact = false,
  onClick,
  ariaLabel,
  className = '',
}: GroupedListRowProps) {
  const interactive = typeof onClick === 'function';
  const content = (
    <div
      className={[
        'relative flex w-full items-center gap-3 px-3.5',
        compact ? 'min-h-[48px] py-1.5' : 'min-h-[58px] py-2.5',
      ].join(' ')}
    >
      {leading ? <div className="shrink-0">{leading}</div> : null}

      <div className="min-w-0 flex-1 text-left">
        <div
          className={[
            'truncate font-semibold tracking-[-0.014em]',
            compact ? 'text-[15px] leading-[1.2]' : 'ios-headline',
          ].join(' ')}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            className={[
              'mt-0.5 truncate font-medium',
              compact ? 'text-[11.5px] leading-[1.25]' : 'ios-footnote',
            ].join(' ')}
            style={{ color: 'var(--ios-label-secondary)' }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      {trailing ? <div className="shrink-0 text-right">{trailing}</div> : null}

      {showDivider ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-[0.5px]"
          style={{
            left: insetDivider && leading ? '60px' : '14px',
            backgroundColor: 'var(--ios-separator)',
          }}
        />
      ) : null}
    </div>
  );

  if (interactive) {
    return (
      <button
        type="button"
        role="listitem"
        aria-label={ariaLabel}
        onClick={onClick}
        className={[
          'ios-press-row ios-hover-row block w-full cursor-pointer border-0 bg-transparent p-0 text-inherit',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {content}
      </button>
    );
  }

  return (
    <div role="listitem" className={className}>
      {content}
    </div>
  );
}

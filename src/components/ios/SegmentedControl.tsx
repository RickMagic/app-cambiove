import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
}: SegmentedControlProps<T>) {
  const layoutId = useId();
  const shouldReduceMotion = useReducedMotion();
  const activeIndex = options.findIndex((opt) => opt.value === value);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (options.length <= 1) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = (activeIndex + 1) % options.length;
      onChange(options[next].value);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = (activeIndex - 1 + options.length) % options.length;
      onChange(options[prev].value);
    }
  };

  const heightClass = size === 'sm' ? 'min-h-[32px] text-[12.5px]' : 'min-h-[36px] text-[13.5px]';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={[
        'relative grid w-full items-center rounded-[12px] p-[3px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
        backgroundColor: 'var(--ios-segmented-track)',
      }}
    >
      {options.map((option, index) => {
        const isActive = option.value === value;
        const showRightDivider =
          index < options.length - 1 &&
          index !== activeIndex &&
          index + 1 !== activeIndex;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={[
              'relative z-10 flex items-center justify-center gap-1.5 rounded-[9px] px-2 font-semibold outline-none',
              'transition-[color,opacity] duration-150',
              heightClass,
            ].join(' ')}
            style={{
              color: isActive
                ? 'var(--ios-label-primary)'
                : 'var(--ios-label-secondary)',
            }}
          >
            {isActive ? (
              <motion.span
                layoutId={`ios-segment-pill-${layoutId}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-[9px]"
                style={{
                  backgroundColor: 'var(--ios-segmented-thumb)',
                  boxShadow: 'var(--ios-segmented-thumb-shadow)',
                }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: 'spring', duration: 0.34, bounce: 0.05 }
                }
              />
            ) : null}

            {option.icon ? (
              <span className="shrink-0 opacity-90">{option.icon}</span>
            ) : null}
            <span className="truncate">{option.label}</span>

            {index < options.length - 1 ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[22%] right-0 h-[56%] w-[0.5px] transition-opacity duration-150"
                style={{
                  backgroundColor: 'var(--ios-separator-strong)',
                  opacity: showRightDivider ? 0.65 : 0,
                }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

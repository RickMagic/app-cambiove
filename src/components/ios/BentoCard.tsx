import type { HTMLAttributes, ReactNode } from 'react';

export type BentoVariant = 'solid' | 'glass' | 'elevated';
export type BentoRadius = 'md' | 'lg' | 'xl';

export interface BentoCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: BentoVariant;
  radius?: BentoRadius;
  interactive?: boolean;
  children: ReactNode;
}

const VARIANT_CLASS: Record<BentoVariant, string> = {
  solid: 'ios-card',
  glass: 'ios-glass',
  elevated: 'ios-card-elevated',
};

const RADIUS_CLASS: Record<BentoRadius, string> = {
  md: 'rounded-[18px]',
  lg: 'rounded-[22px]',
  xl: 'rounded-[24px]',
};

export function BentoCard({
  variant = 'solid',
  radius = 'lg',
  interactive = false,
  className = '',
  children,
  ...rest
}: BentoCardProps) {
  return (
    <div
      className={[
        VARIANT_CLASS[variant],
        RADIUS_CLASS[radius],
        interactive ? 'ios-press cursor-pointer' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

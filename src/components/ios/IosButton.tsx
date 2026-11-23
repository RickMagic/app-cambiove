import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IosButtonVariant = 'primary' | 'tinted' | 'glass' | 'plain';
export type IosButtonSize = 'sm' | 'md' | 'icon';

export interface IosButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IosButtonVariant;
  size?: IosButtonSize;
  children: ReactNode;
}

const SIZE_CLASS: Record<IosButtonSize, string> = {
  sm: 'min-h-[34px] rounded-[12px] px-3 text-[13.5px] font-semibold',
  md: 'min-h-[44px] rounded-[14px] px-4 text-[15px] font-semibold',
  icon: 'h-[40px] w-[40px] rounded-full p-0',
};

export function IosButton({
  variant = 'tinted',
  size = 'md',
  className = '',
  style,
  children,
  ...rest
}: IosButtonProps) {
  const variantClasses =
    variant === 'glass'
      ? 'ios-glass'
      : 'border-0';

  const variantStyle =
    variant === 'primary'
      ? { backgroundColor: 'var(--ios-blue)', color: '#FFFFFF' }
      : variant === 'tinted'
        ? { backgroundColor: 'var(--ios-blue-soft)', color: 'var(--ios-blue)' }
        : variant === 'plain'
          ? { backgroundColor: 'transparent', color: 'var(--ios-blue)' }
          : { color: 'var(--ios-label-primary)' };

  return (
    <button
      type="button"
      className={[
        'ios-press inline-flex cursor-pointer items-center justify-center gap-1.5',
        SIZE_CLASS[size],
        variantClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...variantStyle, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}

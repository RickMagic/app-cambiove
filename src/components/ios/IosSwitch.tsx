import { motion, useReducedMotion } from 'motion/react';

export interface IosSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}

export function IosSwitch({ checked, onChange, ariaLabel }: IosSwitchProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[31px] w-[51px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[2px] transition-[background-color] duration-200"
      style={{
        backgroundColor: checked
          ? 'var(--ios-green-dot)'
          : 'var(--ios-fill-primary)',
      }}
    >
      <motion.span
        aria-hidden="true"
        animate={{ x: checked ? 20 : 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { type: 'spring', duration: 0.28, bounce: 0.1 }
        }
        className="block h-[27px] w-[27px] rounded-full bg-white"
        style={{
          boxShadow:
            '0 3px 8px rgba(0, 0, 0, 0.16), 0 1px 1px rgba(0, 0, 0, 0.08)',
        }}
      />
    </button>
  );
}

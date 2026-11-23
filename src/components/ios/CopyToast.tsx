import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';

export interface CopyToastProps {
  message: string | null;
}

export function CopyToast({ message }: CopyToastProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4"
      style={{
        top: 'calc(12px + var(--safe-area-inset-top, env(safe-area-inset-top, 0px)))',
      }}
    >
      <AnimatePresence>
        {message ? (
          <motion.div
            key={message}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.94 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.95 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.14 }
                : { type: 'spring', duration: 0.3, bounce: 0.08 }
            }
            className="ios-glass-elevated flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold tabular-nums"
            style={{ color: 'var(--ios-label-primary)' }}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: 'var(--ios-green-dot)' }}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="truncate">{message}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

import { motion, useReducedMotion } from 'motion/react';
import { Download, X } from 'lucide-react';
import type { AppUpdateInfo } from '../../services/updateService';

export interface UpdateBannerProps {
  update: AppUpdateInfo;
  onInspect: () => void;
  onDismiss: () => void;
}

function formatSizeMb(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function UpdateBanner({
  update,
  onInspect,
  onDismiss,
}: UpdateBannerProps) {
  const shouldReduceMotion = useReducedMotion();
  const sizeText = formatSizeMb(update.sizeBytes);

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.14 }
          : { type: 'spring', duration: 0.32, bounce: 0.05 }
      }
      role="status"
      className="ios-glass flex shrink-0 items-center justify-between gap-2.5 rounded-[18px] px-3 py-2"
      style={{
        borderColor: 'var(--ios-blue-soft)',
      }}
    >
      <button
        type="button"
        onClick={onInspect}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left text-inherit"
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-white"
          style={{ backgroundColor: 'var(--ios-blue)' }}
        >
          <Download className="h-4 w-4" strokeWidth={2.3} />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold">
            CuantoVE v{update.version} disponible
          </div>
          <div
            className="truncate text-[11px] font-medium tabular-nums"
            style={{ color: 'var(--ios-label-secondary)' }}
          >
            {sizeText
              ? `Nueva versión lista · ${sizeText}`
              : 'Nueva versión lista en GitHub'}
          </div>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onInspect}
          className="ios-press cursor-pointer rounded-full border-0 px-3 py-1 text-[12px] font-bold text-white"
          style={{ backgroundColor: 'var(--ios-blue)' }}
        >
          Ver
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Posponer aviso de actualización"
          title="Más tarde"
          className="ios-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-0"
          style={{
            backgroundColor: 'var(--ios-fill-secondary)',
            color: 'var(--ios-label-secondary)',
          }}
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.4} />
        </button>
      </div>
    </motion.div>
  );
}

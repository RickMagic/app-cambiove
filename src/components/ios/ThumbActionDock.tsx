import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpDown, Check, Copy, Keyboard } from 'lucide-react';
import type { ConversionDirection } from '../../hooks';

export interface QuickPresetItem {
  id: string;
  label: string;
  rawValue: string;
  isAutoBcv?: boolean;
}

export interface QuickPresetStripProps {
  direction: ConversionDirection;
  useEuro: boolean;
  bcvRateVes?: number;
  currentRaw: string;
  onSelectPreset: (rawValue: string, isAutoBcv?: boolean) => void;
}

export function QuickPresetStrip({
  direction,
  useEuro,
  bcvRateVes,
  currentRaw,
  onSelectPreset,
}: QuickPresetStripProps) {
  const symbol = useEuro ? '€' : '$';
  const bcvRaw =
    bcvRateVes && bcvRateVes > 0 ? bcvRateVes.toFixed(2) : '1';

  const presets: readonly QuickPresetItem[] =
    direction === 'FOREIGN_TO_VES'
      ? [
          { id: '1', label: `${symbol}1`, rawValue: '1' },
          { id: '5', label: `${symbol}5`, rawValue: '5' },
          { id: '10', label: `${symbol}10`, rawValue: '10' },
          { id: '20', label: `${symbol}20`, rawValue: '20' },
          { id: '50', label: `${symbol}50`, rawValue: '50' },
          { id: '100', label: `${symbol}100`, rawValue: '100' },
        ]
      : [
          { id: 'bcv', label: '1$ BCV', rawValue: bcvRaw, isAutoBcv: true },
          { id: '1000', label: '1k', rawValue: '1000' },
          { id: '5000', label: '5k', rawValue: '5000' },
          { id: '10000', label: '10k', rawValue: '10000' },
          { id: '50000', label: '50k', rawValue: '50000' },
          { id: '100000', label: '100k', rawValue: '100000' },
        ];

  return (
    <div
      role="group"
      aria-label="Montos rápidos"
      className="grid grid-cols-6 gap-1.5"
    >
      {presets.map((preset) => {
        const isActive =
          preset.rawValue === currentRaw ||
          (Number(preset.rawValue) === Number(currentRaw) &&
            currentRaw !== '' &&
            Number(currentRaw) > 0);

        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset.rawValue, preset.isAutoBcv)}
            className="ios-press min-h-[34px] cursor-pointer rounded-[11px] border-0 px-1 text-[12px] font-semibold tracking-tight tabular-nums"
            style={
              isActive
                ? {
                    backgroundColor: 'var(--ios-blue)',
                    color: '#FFFFFF',
                  }
                : {
                    backgroundColor: 'var(--ios-surface)',
                    color: 'var(--ios-label-primary)',
                    border: '0.5px solid var(--ios-separator)',
                  }
            }
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}

export interface ThumbActionDockProps extends QuickPresetStripProps {
  swapCount: number;
  swapLabel: string;
  justCopiedPrimary: boolean;
  canCopyPrimary: boolean;
  onOpenKeypad: () => void;
  onSwap: () => void;
  onCopyPrimary: () => void;
}

export function ThumbActionDock({
  direction,
  useEuro,
  bcvRateVes,
  currentRaw,
  swapCount,
  swapLabel,
  justCopiedPrimary,
  canCopyPrimary,
  onSelectPreset,
  onOpenKeypad,
  onSwap,
  onCopyPrimary,
}: ThumbActionDockProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.14 }
          : { type: 'spring', duration: 0.28, bounce: 0.04 }
      }
      className="flex shrink-0 flex-col gap-2 pt-0.5"
    >
      {/* Fila de montos rápidos tocables con el pulgar */}
      <QuickPresetStrip
        direction={direction}
        useEuro={useEuro}
        bcvRateVes={bcvRateVes}
        currentRaw={currentRaw}
        onSelectPreset={onSelectPreset}
      />

      {/* Barra inferior estilo Apple Wallet en Frosted Glass */}
      <div className="ios-glass-elevated flex items-center gap-2 rounded-[20px] p-1.5">
        <button
          type="button"
          onClick={onOpenKeypad}
          aria-label="Abrir teclado numérico para escribir monto"
          className="ios-press flex h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[15px] border-0 text-[15px] font-semibold text-white"
          style={{
            backgroundColor: 'var(--ios-blue)',
            boxShadow: '0 6px 16px -6px rgba(0, 122, 255, 0.45)',
          }}
        >
          <Keyboard className="h-[18px] w-[18px]" strokeWidth={2.2} />
          <span>Escribir monto</span>
        </button>

        <button
          type="button"
          onClick={onSwap}
          aria-label={`Intercambiar (${swapLabel})`}
          title={`Intercambiar (${swapLabel})`}
          className="ios-press flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[15px] border-0"
          style={{
            backgroundColor: 'var(--ios-fill-secondary)',
            color: 'var(--ios-blue)',
          }}
        >
          <motion.span
            animate={{ rotate: shouldReduceMotion ? 0 : swapCount * 180 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', duration: 0.36, bounce: 0.14 }
            }
            className="inline-flex items-center justify-center"
          >
            <ArrowUpDown className="h-[19px] w-[19px]" strokeWidth={2.2} />
          </motion.span>
        </button>

        <button
          type="button"
          onClick={onCopyPrimary}
          disabled={!canCopyPrimary}
          aria-label="Copiar conversión principal"
          title="Copiar monto"
          className="ios-press flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[15px] border-0 disabled:opacity-45"
          style={
            justCopiedPrimary
              ? {
                  backgroundColor: 'var(--ios-green-dot)',
                  color: '#FFFFFF',
                }
              : {
                  backgroundColor: 'var(--ios-fill-secondary)',
                  color: 'var(--ios-label-primary)',
                }
          }
        >
          {justCopiedPrimary ? (
            <Check className="h-[19px] w-[19px]" strokeWidth={2.6} />
          ) : (
            <Copy className="h-[18px] w-[18px]" strokeWidth={2.1} />
          )}
        </button>
      </div>
    </motion.div>
  );
}

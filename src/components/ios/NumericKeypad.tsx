import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpDown, Check, ChevronDown, Copy, Delete } from 'lucide-react';
import type { NumberLocale } from '../../types/currency';
import { getSeparators } from '../../utils/converter';

export interface NumericKeypadProps {
  locale?: NumberLocale;
  swapCount: number;
  swapLabel: string;
  justCopiedPrimary: boolean;
  canCopyPrimary: boolean;
  expanded?: boolean;
  collapsible?: boolean;
  onDismiss?: () => void;
  onDigit: (digit: string) => void;
  onDoubleZero: () => void;
  onDecimal: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onSwap: () => void;
  onCopyPrimary: () => void;
}

export function NumericKeypad({
  locale = 'es-VE',
  swapCount,
  swapLabel,
  justCopiedPrimary,
  canCopyPrimary,
  expanded = false,
  collapsible = false,
  onDismiss,
  onDigit,
  onDoubleZero,
  onDecimal,
  onBackspace,
  onClear,
  onSwap,
  onCopyPrimary,
}: NumericKeypadProps) {
  const shouldReduceMotion = useReducedMotion();
  const { decimal } = getSeparators(locale);

  const KEY_BASE = expanded
    ? 'flex h-full min-h-[42px] max-h-[76px] w-full cursor-pointer items-center justify-center rounded-[15px] text-[clamp(19px,2.8dvh,24px)] font-medium tabular-nums select-none'
    : 'flex h-[clamp(44px,6.1dvh,56px)] w-full cursor-pointer items-center justify-center rounded-[15px] text-[clamp(19px,2.5dvh,22px)] font-medium tabular-nums select-none';

  // Mantener presionado Borrar (420ms) limpia todo el monto
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleBackspaceDown = () => {
    longPressTriggeredRef.current = false;
    cancelLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      onClear();
    }, 420);
  };

  const handleBackspaceClick = () => {
    cancelLongPress();
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    onBackspace();
  };

  const grid = (
    <div
      className={[
        'grid grid-cols-4 gap-2',
        expanded ? 'min-h-0 flex-1 grid-rows-4' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Fila 1: 7 8 9 ⌫ */}
      {(['7', '8', '9'] as const).map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => onDigit(digit)}
          className={`${KEY_BASE} ios-key`}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        onPointerDown={handleBackspaceDown}
        onPointerUp={cancelLongPress}
        onPointerLeave={cancelLongPress}
        onPointerCancel={cancelLongPress}
        onClick={handleBackspaceClick}
        aria-label="Borrar dígito (mantén presionado para limpiar)"
        title="Borrar (mantén para limpiar)"
        className={`${KEY_BASE} ios-key-secondary`}
      >
        <Delete className="h-[20px] w-[20px]" strokeWidth={2} />
      </button>

      {/* Fila 2: 4 5 6 C */}
      {(['4', '5', '6'] as const).map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => onDigit(digit)}
          className={`${KEY_BASE} ios-key`}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        aria-label="Limpiar monto"
        title="Limpiar"
        className={`${KEY_BASE} ios-key-secondary text-[18px] font-semibold`}
        style={{ color: 'var(--ios-orange)' }}
      >
        C
      </button>

      {/* Fila 3: 1 2 3 ⇄ */}
      {(['1', '2', '3'] as const).map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => onDigit(digit)}
          className={`${KEY_BASE} ios-key`}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        onClick={onSwap}
        aria-label={`Intercambiar moneda (${swapLabel})`}
        title={`Intercambiar (${swapLabel})`}
        className={`${KEY_BASE} ios-key-secondary`}
        style={{ color: 'var(--ios-blue)' }}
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

      {/* Fila 4: , 0 00 Copiar */}
      <button
        type="button"
        onClick={onDecimal}
        aria-label="Separador decimal"
        className={`${KEY_BASE} ios-key`}
      >
        {decimal}
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className={`${KEY_BASE} ios-key`}
      >
        0
      </button>
      <button
        type="button"
        onClick={onDoubleZero}
        aria-label="Agregar doble cero"
        className={`${KEY_BASE} ios-key text-[18px]`}
      >
        00
      </button>
      <button
        type="button"
        onClick={onCopyPrimary}
        disabled={!canCopyPrimary}
        aria-label="Copiar conversión principal"
        title="Copiar monto convertido"
        className={`${KEY_BASE} ios-key-primary disabled:opacity-45`}
        style={
          justCopiedPrimary
            ? { backgroundColor: 'var(--ios-green-dot)' }
            : undefined
        }
      >
        {justCopiedPrimary ? (
          <Check className="h-[20px] w-[20px]" strokeWidth={2.5} />
        ) : (
          <Copy className="h-[19px] w-[19px]" strokeWidth={2.1} />
        )}
      </button>
    </div>
  );

  if (!collapsible) {
    return (
      <section
        aria-label="Teclado numérico"
        className={expanded ? 'flex min-h-0 flex-1 flex-col pt-0.5' : 'pt-0.5'}
      >
        {grid}
      </section>
    );
  }

  return (
    <motion.section
      aria-label="Teclado numérico"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.14 }
          : { type: 'spring', duration: 0.32, bounce: 0.04 }
      }
      className="ios-glass-elevated shrink-0 rounded-[22px] px-2.5 pt-2 pb-2.5"
    >
      {/* Barra superior estilo accesorio de teclado iOS (bajar o pulsar Listo) */}
      <div className="mb-2 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Ocultar teclado"
          className="ios-press inline-flex cursor-pointer items-center gap-1 rounded-full border-0 px-2 py-0.5 text-[12px] font-medium"
          style={{
            backgroundColor: 'var(--ios-fill-tertiary)',
            color: 'var(--ios-label-secondary)',
          }}
        >
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.4} />
          <span>Ocultar</span>
        </button>

        <span
          aria-hidden="true"
          className="h-[4px] w-[34px] rounded-full"
          style={{ backgroundColor: 'var(--ios-fill-primary)' }}
        />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Finalizar edición de monto"
          className="ios-press cursor-pointer rounded-full border-0 px-3 py-0.5 text-[13px] font-bold"
          style={{
            backgroundColor: 'var(--ios-blue-soft)',
            color: 'var(--ios-blue)',
          }}
        >
          Listo
        </button>
      </div>

      {grid}
    </motion.section>
  );
}

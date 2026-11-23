import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpDown, Check, Copy, Delete } from 'lucide-react';
import type { NumberLocale } from '../../types/currency';
import { getSeparators } from '../../utils/converter';

export interface NumericKeypadProps {
  locale?: NumberLocale;
  swapCount: number;
  swapLabel: string;
  justCopiedPrimary: boolean;
  canCopyPrimary: boolean;
  onDigit: (digit: string) => void;
  onDoubleZero: () => void;
  onDecimal: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onSwap: () => void;
  onCopyPrimary: () => void;
}

const KEY_BASE =
  'flex h-[clamp(44px,6.1dvh,54px)] w-full cursor-pointer items-center justify-center rounded-[15px] text-[21px] font-medium tabular-nums select-none';

export function NumericKeypad({
  locale = 'es-VE',
  swapCount,
  swapLabel,
  justCopiedPrimary,
  canCopyPrimary,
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

  return (
    <section
      aria-label="Teclado numérico"
      className="grid grid-cols-4 gap-2 pt-0.5"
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
    </section>
  );
}

import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function vibrateWebFallback(durationMs: number): void {
  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Algunos navegadores bloquean vibrate sin gesto previo
  }
}

export function hapticTap(enabled: boolean): void {
  if (!enabled) return;
  if (isNativePlatform()) {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    return;
  }
  vibrateWebFallback(8);
}

export function hapticSelection(enabled: boolean): void {
  if (!enabled) return;
  if (isNativePlatform()) {
    void Haptics.selectionChanged().catch(() => {});
    return;
  }
  vibrateWebFallback(6);
}

export function hapticMedium(enabled: boolean): void {
  if (!enabled) return;
  if (isNativePlatform()) {
    void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    return;
  }
  vibrateWebFallback(14);
}

export function hapticSuccess(enabled: boolean): void {
  if (!enabled) return;
  if (isNativePlatform()) {
    void Haptics.notification({ type: NotificationType.Success }).catch(
      () => {},
    );
    return;
  }
  vibrateWebFallback(16);
}

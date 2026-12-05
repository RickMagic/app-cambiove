import { useCallback, useEffect, useState } from 'react';
import type { AppSettings, NumberLocale } from '../types/currency';

const SETTINGS_STORAGE_KEY = 'cuantove.settings.v1';

const DEFAULT_SETTINGS: AppSettings = {
  locale: 'es-VE',
  decimals: 2,
  customRateVes: null,
  hapticsEnabled: true,
  christmasMode: true,
};

function readStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;

    const locale: NumberLocale =
      parsed.locale === 'en-US' || parsed.locale === 'es-VE'
        ? parsed.locale
        : DEFAULT_SETTINGS.locale;

    const decimals: 2 | 4 = parsed.decimals === 4 ? 4 : 2;

    const customRateVes =
      typeof parsed.customRateVes === 'number' &&
      Number.isFinite(parsed.customRateVes) &&
      parsed.customRateVes > 0
        ? parsed.customRateVes
        : null;

    const hapticsEnabled =
      typeof parsed.hapticsEnabled === 'boolean'
        ? parsed.hapticsEnabled
        : DEFAULT_SETTINGS.hapticsEnabled;

    const christmasMode =
      typeof parsed.christmasMode === 'boolean'
        ? parsed.christmasMode
        : DEFAULT_SETTINGS.christmasMode;

    return {
      locale,
      decimals,
      customRateVes,
      hapticsEnabled,
      christmasMode,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function persistSettings(next: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore WebView storage restrictions
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(readStoredSettings);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.christmasMode) {
      root.dataset.festive = 'christmas';
    } else {
      delete root.dataset.festive;
    }
  }, [settings.christmasMode]);

  const updateSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        persistSettings(next);
        return next;
      });
    },
    [],
  );

  const setLocale = useCallback(
    (locale: NumberLocale) => {
      updateSettings((prev) => ({ ...prev, locale }));
    },
    [updateSettings],
  );

  const setDecimals = useCallback(
    (decimals: 2 | 4) => {
      updateSettings((prev) => ({ ...prev, decimals }));
    },
    [updateSettings],
  );

  const setCustomRateVes = useCallback(
    (customRateVes: number | null) => {
      const normalized =
        customRateVes !== null &&
        Number.isFinite(customRateVes) &&
        customRateVes > 0
          ? customRateVes
          : null;
      updateSettings((prev) => ({ ...prev, customRateVes: normalized }));
    },
    [updateSettings],
  );

  const setHapticsEnabled = useCallback(
    (hapticsEnabled: boolean) => {
      updateSettings((prev) => ({ ...prev, hapticsEnabled }));
    },
    [updateSettings],
  );

  const setChristmasMode = useCallback(
    (christmasMode: boolean) => {
      updateSettings((prev) => ({ ...prev, christmasMode }));
    },
    [updateSettings],
  );

  return {
    settings,
    setLocale,
    setDecimals,
    setCustomRateVes,
    setHapticsEnabled,
    setChristmasMode,
  };
}

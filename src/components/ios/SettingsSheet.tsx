import { Smartphone, Vibrate } from 'lucide-react';
import type {
  AppSettings,
  NumberLocale,
  ThemePreference,
} from '../../types/currency';
import { BentoCard } from './BentoCard';
import { GroupedList, GroupedListRow } from './GroupedList';
import { IosBottomSheet } from './IosBottomSheet';
import { IosSwitch } from './IosSwitch';
import { SegmentedControl } from './SegmentedControl';
import type { SegmentOption } from './SegmentedControl';
import { ThemeSwitcher } from './ThemeSwitcher';

const LOCALE_OPTIONS: readonly SegmentOption<NumberLocale>[] = [
  { value: 'es-VE', label: '1.234,56' },
  { value: 'en-US', label: '1,234.56' },
];

const DECIMAL_OPTIONS: readonly SegmentOption<'2' | '4'>[] = [
  { value: '2', label: '2 decimales' },
  { value: '4', label: '4 decimales' },
];

export interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  themePreference: ThemePreference;
  settings: AppSettings;
  onThemeChange: (next: ThemePreference) => void;
  onLocaleChange: (next: NumberLocale) => void;
  onDecimalsChange: (next: 2 | 4) => void;
  onHapticsChange: (enabled: boolean) => void;
}

export function SettingsSheet({
  open,
  onOpenChange,
  themePreference,
  settings,
  onThemeChange,
  onLocaleChange,
  onDecimalsChange,
  onHapticsChange,
}: SettingsSheetProps) {
  return (
    <IosBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Ajustes"
      description="Personaliza la apariencia y el formato numérico"
    >
      {/* Apariencia */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Apariencia
        </div>
        <BentoCard variant="solid" radius="md" className="p-3.5">
          <div className="mb-2.5 text-[14.5px] font-semibold">
            Tema del sistema
          </div>
          <ThemeSwitcher value={themePreference} onChange={onThemeChange} />
        </BentoCard>
      </div>

      {/* Formato numérico */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Formato numérico
        </div>
        <BentoCard variant="solid" radius="md" className="space-y-3.5 p-3.5">
          <div>
            <div className="mb-2 text-[14px] font-semibold">
              Separadores de miles y decimales
            </div>
            <SegmentedControl
              options={LOCALE_OPTIONS}
              value={settings.locale}
              onChange={onLocaleChange}
              ariaLabel="Formato de separadores numéricos"
              size="sm"
            />
          </div>

          <div
            className="h-[0.5px] w-full"
            style={{ backgroundColor: 'var(--ios-separator)' }}
          />

          <div>
            <div className="mb-2 text-[14px] font-semibold">
              Precisión en equivalentes
            </div>
            <SegmentedControl
              options={DECIMAL_OPTIONS}
              value={String(settings.decimals) as '2' | '4'}
              onChange={(val) => onDecimalsChange(val === '4' ? 4 : 2)}
              ariaLabel="Cantidad de decimales"
              size="sm"
            />
          </div>
        </BentoCard>
      </div>

      {/* Interacción y Háptica */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Interacción
        </div>
        <GroupedList aria-label="Preferencias de interacción">
          <GroupedListRow
            showDivider={false}
            leading={
              <div
                className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                style={{
                  backgroundColor: 'var(--ios-green-soft)',
                  color: 'var(--ios-green)',
                }}
              >
                <Vibrate className="h-[18px] w-[18px]" strokeWidth={2.1} />
              </div>
            }
            title="Respuesta háptica"
            subtitle="Vibración sutil al interactuar"
            trailing={
              <IosSwitch
                checked={settings.hapticsEnabled}
                onChange={onHapticsChange}
                ariaLabel="Activar respuesta háptica"
              />
            }
          />
        </GroupedList>
      </div>

      {/* Info discreta */}
      <div
        className="flex items-center justify-center gap-1.5 pt-1 text-[12px] font-medium"
        style={{ color: 'var(--ios-label-tertiary)' }}
      >
        <Smartphone className="h-3.5 w-3.5" strokeWidth={2} />
        <span className="tabular-nums">
          CambioVE v0.6.0 · DolarApi VE &amp; CriptoYa
        </span>
      </div>
    </IosBottomSheet>
  );
}

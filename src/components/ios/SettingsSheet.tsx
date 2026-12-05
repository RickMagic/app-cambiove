import { ShieldCheck, Smartphone, Vibrate } from 'lucide-react';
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

      {/* Aviso legal y privacidad */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Aviso legal y privacidad
        </div>
        <BentoCard variant="solid" radius="md" className="space-y-2.5 p-3.5">
          <div className="flex items-start gap-2.5">
            <div
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
              style={{
                backgroundColor: 'var(--ios-blue-soft)',
                color: 'var(--ios-blue)',
              }}
            >
              <ShieldCheck className="h-[17px] w-[17px]" strokeWidth={2.1} />
            </div>
            <div className="min-w-0 space-y-1.5 text-[12.5px] leading-relaxed">
              <p style={{ color: 'var(--ios-label-primary)' }}>
                <strong>Herramienta informativa independiente.</strong> No está
                afiliada al BCV ni a Binance. Las tasas son solo referenciales y
                provienen de APIs públicas (<code>ve.dolarapi.com</code>,{' '}
                <code>criptoya.com</code> y <code>api.yadio.io</code>).
              </p>
              <p style={{ color: 'var(--ios-label-secondary)' }}>
                <strong>Privacidad:</strong> sin cuentas, sin anuncios ni
                rastreadores. Tus ajustes y caché se guardan solo en tu
                dispositivo. Código abierto bajo Licencia MIT.
              </p>
            </div>
          </div>
        </BentoCard>
      </div>

      {/* Info discreta */}
      <div
        className="flex items-center justify-center gap-1.5 pt-1 text-[12px] font-medium"
        style={{ color: 'var(--ios-label-tertiary)' }}
      >
        <Smartphone className="h-3.5 w-3.5" strokeWidth={2} />
        <span className="tabular-nums">
          CambioVE v1.0.1 · Licencia MIT · DolarApi, CriptoYa &amp; Yadio
        </span>
      </div>
    </IosBottomSheet>
  );
}

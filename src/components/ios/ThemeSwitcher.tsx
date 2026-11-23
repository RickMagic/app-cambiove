import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../../types/currency';
import { IosButton } from './IosButton';
import { SegmentedControl } from './SegmentedControl';
import type { SegmentOption } from './SegmentedControl';

const THEME_OPTIONS: readonly SegmentOption<ThemePreference>[] = [
  {
    value: 'system',
    label: 'Auto',
    icon: <Monitor className="h-3.5 w-3.5" strokeWidth={2.1} />,
  },
  {
    value: 'light',
    label: 'Claro',
    icon: <Sun className="h-3.5 w-3.5" strokeWidth={2.1} />,
  },
  {
    value: 'dark',
    label: 'OLED',
    icon: <Moon className="h-3.5 w-3.5" strokeWidth={2.1} />,
  },
];

export interface ThemeSwitcherProps {
  value: ThemePreference;
  onChange: (next: ThemePreference) => void;
  className?: string;
}

export function ThemeSwitcher({
  value,
  onChange,
  className = '',
}: ThemeSwitcherProps) {
  return (
    <SegmentedControl
      options={THEME_OPTIONS}
      value={value}
      onChange={onChange}
      ariaLabel="Tema de apariencia"
      size="sm"
      className={className}
    />
  );
}

export interface ThemeToggleButtonProps {
  isDark: boolean;
  onToggle: () => void;
}

export function ThemeToggleButton({
  isDark,
  onToggle,
}: ThemeToggleButtonProps) {
  return (
    <IosButton
      variant="glass"
      size="icon"
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro OLED'}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro OLED'}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" strokeWidth={2} />
      ) : (
        <Moon className="h-[18px] w-[18px]" strokeWidth={2} />
      )}
    </IosButton>
  );
}

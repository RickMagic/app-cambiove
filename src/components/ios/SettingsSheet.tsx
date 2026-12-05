import {
  Bell,
  BellOff,
  BellRing,
  Check,
  Download,
  ExternalLink,
  Landmark,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APP_VERSION } from '../../config/appInfo';
import type { UpdateCheckStatus } from '../../hooks';
import type { AppUpdateInfo, NotificationStatus } from '../../services';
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

const AMBIENCE_OPTIONS: readonly SegmentOption<'christmas' | 'original'>[] = [
  { value: 'christmas', label: 'Navidad' },
  { value: 'original', label: 'Original' },
];

export interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  themePreference: ThemePreference;
  settings: AppSettings;
  availableUpdate: AppUpdateInfo | null;
  updateStatus: UpdateCheckStatus;
  notifications: NotificationStatus;
  onThemeChange: (next: ThemePreference) => void;
  onChristmasModeChange: (enabled: boolean) => void;
  onLocaleChange: (next: NumberLocale) => void;
  onDecimalsChange: (next: 2 | 4) => void;
  onHapticsChange: (enabled: boolean) => void;
  onNotificationsEnabledChange: (enabled: boolean) => void;
  onNotificationsMutedChange: (muted: boolean) => void;
  onNotifyBcvChange: (enabled: boolean) => void;
  onNotifyUpdatesChange: (enabled: boolean) => void;
  onTestNotification: () => void;
  onOpenNotificationSettings: () => void;
  onCheckUpdates: () => void;
  onOpenUpdateSheet: () => void;
}

export function SettingsSheet({
  open,
  onOpenChange,
  themePreference,
  settings,
  availableUpdate,
  updateStatus,
  notifications,
  onThemeChange,
  onChristmasModeChange,
  onLocaleChange,
  onDecimalsChange,
  onHapticsChange,
  onNotificationsEnabledChange,
  onNotificationsMutedChange,
  onNotifyBcvChange,
  onNotifyUpdatesChange,
  onTestNotification,
  onOpenNotificationSettings,
  onCheckUpdates,
  onOpenUpdateSheet,
}: SettingsSheetProps) {
  const isChecking = updateStatus === 'checking';

  const notificationsMasterSubtitle =
    notifications.supported && notifications.permission === 'denied'
      ? 'Bloqueadas en ajustes de Android'
      : notifications.enabled
        ? notifications.muted
          ? 'Activas · Sin sonido'
          : 'Activas · Avisos 24/7 con sonido'
        : 'Desactivadas · Toca para activar';

  const updateSubtitle = availableUpdate
    ? `Nueva versión v${availableUpdate.version} disponible`
    : isChecking
      ? 'Buscando en GitHub Releases…'
      : updateStatus === 'error'
        ? 'No se pudo comprobar · Toca para reintentar'
        : `Al día · v${APP_VERSION}`;

  const handleUpdateRowClick = () => {
    if (availableUpdate) {
      onOpenUpdateSheet();
      return;
    }
    if (!isChecking) {
      onCheckUpdates();
    }
  };

  return (
    <IosBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Ajustes"
      description="Personaliza la apariencia y el formato numérico"
    >
      {/* Actualizaciones */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Actualizaciones
        </div>
        <GroupedList aria-label="Actualizaciones de la aplicación">
          <GroupedListRow
            showDivider={false}
            onClick={handleUpdateRowClick}
            ariaLabel={
              availableUpdate
                ? `Ver actualización v${availableUpdate.version}`
                : 'Buscar actualizaciones de CuantoVE'
            }
            leading={
              <div
                className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                style={
                  availableUpdate
                    ? {
                        backgroundColor: 'var(--ios-blue-soft)',
                        color: 'var(--ios-blue)',
                      }
                    : {
                        backgroundColor: 'var(--ios-fill-tertiary)',
                        color: 'var(--ios-label-secondary)',
                      }
                }
              >
                {availableUpdate ? (
                  <Download className="h-[18px] w-[18px]" strokeWidth={2.2} />
                ) : (
                  <RefreshCw
                    className={[
                      'h-[17px] w-[17px]',
                      isChecking ? 'ios-spin' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    strokeWidth={2.1}
                  />
                )}
              </div>
            }
            title="Versión de la app"
            subtitle={updateSubtitle}
            trailing={
              availableUpdate ? (
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-bold text-white"
                  style={{ backgroundColor: 'var(--ios-blue)' }}
                >
                  Ver
                </span>
              ) : updateStatus === 'up-to-date' ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                  style={{
                    backgroundColor: 'var(--ios-green-soft)',
                    color: 'var(--ios-green)',
                  }}
                >
                  <Check className="h-3 w-3" strokeWidth={2.6} />
                  Al día
                </span>
              ) : (
                <span
                  className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                  style={{
                    backgroundColor: 'var(--ios-fill-tertiary)',
                    color: 'var(--ios-label-secondary)',
                  }}
                >
                  {isChecking ? 'Revisando' : 'Buscar'}
                </span>
              )
            }
          />
        </GroupedList>
      </div>

      {/* Notificaciones */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Notificaciones
        </div>
        <GroupedList aria-label="Preferencias de notificaciones">
          <GroupedListRow
            showDivider={
              notifications.enabled ||
              (notifications.supported && notifications.permission === 'denied')
            }
            leading={
              <div
                className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                style={
                  notifications.enabled
                    ? {
                        backgroundColor: 'var(--ios-blue-soft)',
                        color: 'var(--ios-blue)',
                      }
                    : {
                        backgroundColor: 'var(--ios-fill-tertiary)',
                        color: 'var(--ios-label-secondary)',
                      }
                }
              >
                {notifications.enabled ? (
                  <Bell className="h-[18px] w-[18px]" strokeWidth={2.1} />
                ) : (
                  <BellOff className="h-[18px] w-[18px]" strokeWidth={2.1} />
                )}
              </div>
            }
            title="Activar notificaciones"
            subtitle={notificationsMasterSubtitle}
            trailing={
              <IosSwitch
                checked={notifications.enabled}
                onChange={onNotificationsEnabledChange}
                ariaLabel="Activar o desactivar notificaciones"
              />
            }
          />

          {notifications.supported && notifications.permission === 'denied' ? (
            <GroupedListRow
              showDivider={notifications.enabled}
              onClick={onOpenNotificationSettings}
              ariaLabel="Abrir ajustes de notificaciones de Android"
              leading={
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                  style={{
                    backgroundColor: 'var(--ios-orange-soft)',
                    color: 'var(--ios-orange)',
                  }}
                >
                  <ExternalLink
                    className="h-[17px] w-[17px]"
                    strokeWidth={2.1}
                  />
                </div>
              }
              title="Permitir en Android"
              subtitle="Abre los ajustes del sistema para habilitar avisos"
              trailing={
                <span
                  className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                  style={{
                    backgroundColor: 'var(--ios-orange-soft)',
                    color: 'var(--ios-orange)',
                  }}
                >
                  Abrir
                </span>
              }
            />
          ) : null}

          {notifications.enabled ? (
            <>
              <GroupedListRow
                showDivider
                leading={
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                    style={
                      notifications.muted
                        ? {
                            backgroundColor: 'var(--ios-orange-soft)',
                            color: 'var(--ios-orange)',
                          }
                        : {
                            backgroundColor: 'var(--ios-fill-tertiary)',
                            color: 'var(--ios-label-secondary)',
                          }
                    }
                  >
                    {notifications.muted ? (
                      <VolumeX
                        className="h-[18px] w-[18px]"
                        strokeWidth={2.1}
                      />
                    ) : (
                      <Volume2
                        className="h-[18px] w-[18px]"
                        strokeWidth={2.1}
                      />
                    )}
                  </div>
                }
                title="Silenciar notificaciones"
                subtitle="Sin sonido ni vibración"
                trailing={
                  <IosSwitch
                    checked={notifications.muted}
                    onChange={onNotificationsMutedChange}
                    ariaLabel="Silenciar sonido y vibración de notificaciones"
                  />
                }
              />

              <GroupedListRow
                showDivider
                leading={
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                    style={{
                      backgroundColor: 'var(--ios-blue-soft)',
                      color: 'var(--ios-blue)',
                    }}
                  >
                    <Landmark className="h-[17px] w-[17px]" strokeWidth={2.1} />
                  </div>
                }
                title="Dólar y Euro BCV"
                subtitle="Avisa cuando cambie la tasa oficial"
                trailing={
                  <IosSwitch
                    checked={notifications.notifyBcv}
                    onChange={onNotifyBcvChange}
                    ariaLabel="Notificar cambios en Dólar y Euro BCV"
                  />
                }
              />

              <GroupedListRow
                showDivider
                leading={
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                    style={{
                      backgroundColor: 'var(--ios-green-soft)',
                      color: 'var(--ios-green)',
                    }}
                  >
                    <Sparkles className="h-[17px] w-[17px]" strokeWidth={2.1} />
                  </div>
                }
                title="Nuevas versiones"
                subtitle="Avisa si hay una nueva versión"
                trailing={
                  <IosSwitch
                    checked={notifications.notifyUpdates}
                    onChange={onNotifyUpdatesChange}
                    ariaLabel="Notificar nuevas versiones de CuantoVE"
                  />
                }
              />

              <GroupedListRow
                showDivider={false}
                onClick={onTestNotification}
                ariaLabel="Enviar notificación de prueba"
                leading={
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                    style={{
                      backgroundColor: 'var(--ios-fill-tertiary)',
                      color: 'var(--ios-label-secondary)',
                    }}
                  >
                    <BellRing className="h-[17px] w-[17px]" strokeWidth={2.1} />
                  </div>
                }
                title="Probar notificación"
                subtitle={
                  notifications.supported
                    ? notifications.muted
                      ? 'Envía un aviso silencioso ahora'
                      : 'Envía un aviso de prueba ahora'
                    : 'Disponible en el APK Android'
                }
                trailing={
                  <span
                    className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{
                      backgroundColor: 'var(--ios-blue-soft)',
                      color: 'var(--ios-blue)',
                    }}
                  >
                    Probar
                  </span>
                }
              />
            </>
          ) : null}
        </GroupedList>
      </div>

      {/* Apariencia */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Apariencia
        </div>
        <BentoCard variant="solid" radius="md" className="space-y-3.5 p-3.5">
          <div>
            <div className="mb-2.5 text-[14.5px] font-semibold">
              Tema del sistema
            </div>
            <ThemeSwitcher value={themePreference} onChange={onThemeChange} />
          </div>

          <div
            className="h-[0.5px] w-full"
            style={{ backgroundColor: 'var(--ios-separator)' }}
          />

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold">
                Estilo de temporada
              </span>
              <span
                className="text-[11.5px] font-medium"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                {settings.christmasMode ? 'Navidad Cálida' : 'Original'}
              </span>
            </div>
            <SegmentedControl
              options={AMBIENCE_OPTIONS}
              value={settings.christmasMode ? 'christmas' : 'original'}
              onChange={(val) => onChristmasModeChange(val === 'christmas')}
              ariaLabel="Elegir modo Navidad o modo Original"
              size="sm"
            />
          </div>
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
                <code>criptoya.com</code> y <code>api.yadio.io</code>), y se
                consulta <code>api.github.com</code> solo para avisar de nuevas
                versiones.
              </p>
              <p style={{ color: 'var(--ios-label-secondary)' }}>
                <strong>Privacidad:</strong> sin cuentas, sin anuncios, sin
                servidores propios ni rastreadores. Tus ajustes, caché y
                notificaciones funcionan 100% de forma local en tu dispositivo.
                Código abierto bajo Licencia MIT.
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
          CuantoVE v{APP_VERSION} · Licencia MIT · DolarApi, CriptoYa &amp; Yadio
        </span>
      </div>
    </IosBottomSheet>
  );
}

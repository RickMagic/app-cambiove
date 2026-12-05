import { ArrowLeftRight, Download, ExternalLink } from 'lucide-react';
import { APP_VERSION } from '../../config/appInfo';
import type { AppUpdateInfo } from '../../services/updateService';
import { BentoCard } from './BentoCard';
import { IosBottomSheet } from './IosBottomSheet';
import { IosButton } from './IosButton';

export interface UpdateSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  update: AppUpdateInfo | null;
  onDownload: () => void;
  onLater: () => void;
}

function formatSizeMb(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

export function UpdateSheet({
  open,
  onOpenChange,
  update,
  onDownload,
  onLater,
}: UpdateSheetProps) {
  if (!update) return null;

  const sizeText = formatSizeMb(update.sizeBytes);

  return (
    <IosBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Actualización disponible"
      description={`CambioVE v${update.version}`}
    >
      {/* Cabecera con ícono de CambioVE y salto de versión */}
      <div className="flex items-center gap-3 px-0.5">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] text-white"
          style={{ backgroundColor: 'var(--ios-blue)' }}
        >
          <ArrowLeftRight className="h-6 w-6" strokeWidth={2.3} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-bold tracking-tight">
            {update.title}
          </div>
          <div
            className="mt-0.5 text-[12.5px] font-medium tabular-nums"
            style={{ color: 'var(--ios-label-secondary)' }}
          >
            Tu versión: v{APP_VERSION} →{' '}
            <strong style={{ color: 'var(--ios-blue)' }}>
              v{update.version}
            </strong>
            {sizeText ? ` · ${sizeText}` : ''}
          </div>
        </div>
      </div>

      {/* Novedades */}
      <BentoCard variant="solid" radius="md" className="p-3.5">
        <div
          className="text-[11.5px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Novedades de esta versión
        </div>

        {update.notes.length > 0 ? (
          <ul className="mt-2 space-y-1.5 text-[13.5px] leading-snug">
            {update.notes.map((line, i) => (
              <li key={i} className="flex gap-2">
                <span
                  aria-hidden="true"
                  style={{ color: 'var(--ios-blue)' }}
                >
                  •
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p
            className="mt-2 text-[13px] leading-snug"
            style={{ color: 'var(--ios-label-secondary)' }}
          >
            Incluye mejoras de rendimiento, estabilidad y correcciones recientes.
            Se instalará encima de tu app actual sin perder tus ajustes.
          </p>
        )}
      </BentoCard>

      {/* Acciones */}
      <div className="flex flex-col gap-2">
        <IosButton
          variant="primary"
          size="md"
          onClick={onDownload}
          className="h-[46px] w-full rounded-[15px]"
        >
          <Download className="h-[18px] w-[18px]" strokeWidth={2.3} />
          Descargar actualización (v{update.version})
        </IosButton>

        <button
          type="button"
          onClick={onLater}
          className="ios-press flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[13px] border-0 text-[14px] font-semibold"
          style={{
            backgroundColor: 'var(--ios-fill-tertiary)',
            color: 'var(--ios-label-secondary)',
          }}
        >
          Más tarde
        </button>

        <a
          href={update.releaseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex items-center justify-center gap-1 text-[12px] font-medium no-underline"
          style={{ color: 'var(--ios-label-tertiary)' }}
        >
          <span>Ver notas completas en GitHub Releases</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </IosBottomSheet>
  );
}

import { Drawer } from 'vaul';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export interface IosBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function IosBottomSheet({
  open,
  onOpenChange,
  title,
  description,
  headerAction,
  children,
}: IosBottomSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay
          className="fixed inset-0 z-40"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.48)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[86dvh] w-full flex-col rounded-t-[26px] outline-none md:max-w-[560px]"
          style={{
            backgroundColor: 'var(--ios-bg-grouped)',
            borderTop: '1px solid var(--ios-glass-border)',
            boxShadow: '0 -12px 40px -10px rgba(0, 0, 0, 0.35)',
            paddingBottom:
              'calc(20px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))',
          }}
        >
          {/* Classic iOS Grabber */}
          <div className="flex justify-center pt-2.5 pb-1.5">
            <span
              aria-hidden="true"
              className="h-[5px] w-[38px] rounded-full"
              style={{ backgroundColor: 'var(--ios-fill-primary)' }}
            />
          </div>

          {/* Sheet Header */}
          <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-3">
            <div className="min-w-0">
              <Drawer.Title className="text-[20px] leading-tight font-bold tracking-[-0.02em]">
                {title}
              </Drawer.Title>
              {description ? (
                <Drawer.Description
                  className="ios-footnote mt-0.5 truncate"
                  style={{ color: 'var(--ios-label-secondary)' }}
                >
                  {description}
                </Drawer.Description>
              ) : (
                <Drawer.Description className="sr-only">
                  {title}
                </Drawer.Description>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {headerAction}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label={`Cerrar ${title}`}
                className="ios-press flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full border-0"
                style={{
                  backgroundColor: 'var(--ios-fill-secondary)',
                  color: 'var(--ios-label-secondary)',
                }}
              >
                <X className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>

          {/* Scrollable Sheet Body */}
          <div className="sheet-scroll flex-1 space-y-4 px-4 pb-1">
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

import { GroupedList } from './GroupedList';

export interface RateRowSkeletonProps {
  count?: number;
  compact?: boolean;
}

export function RateRowSkeleton({
  count = 4,
  compact = true,
}: RateRowSkeletonProps) {
  return (
    <GroupedList aria-label="Cargando tasas de cambio">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={[
            'relative flex items-center gap-3 px-3.5',
            compact ? 'min-h-[48px] py-1.5' : 'min-h-[58px] py-2.5',
          ].join(' ')}
        >
          <div
            className={[
              'ios-skeleton shrink-0 rounded-[10px]',
              compact ? 'h-8 w-8' : 'h-9 w-9',
            ].join(' ')}
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="ios-skeleton h-3 w-24 rounded-full" />
            <div className="ios-skeleton h-2.5 w-28 rounded-full" />
          </div>
          <div className="flex flex-col items-end space-y-1.5">
            <div className="ios-skeleton h-3 w-20 rounded-full" />
            <div className="ios-skeleton h-2.5 w-14 rounded-full" />
          </div>

          {index < count - 1 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-[60px] h-[0.5px]"
              style={{ backgroundColor: 'var(--ios-separator)' }}
            />
          ) : null}
        </div>
      ))}
    </GroupedList>
  );
}

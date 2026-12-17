import Skeleton from '../landing/Skeleton';

const DESKTOP_ROWS = [1, 2, 3, 4, 5, 6];
const MOBILE_CARDS = [1, 2, 3, 4, 5];

export default function ProblemsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading problems">
      {/* Desktop / Tablet Table Skeleton */}
      <div className="nexcode-card-highlight hidden overflow-hidden rounded-[8px] border border-border bg-surface md:block">
        <div className="flex h-10 items-center border-b border-border bg-surface-elevated px-4">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="ml-8 h-3 w-20" />
          <Skeleton className="ml-auto h-3 w-20" />
          <Skeleton className="ml-16 hidden h-3 w-16 lg:block" />
        </div>
        <div className="divide-y divide-border">
          {DESKTOP_ROWS.map((row) => (
            <div
              key={row}
              className="flex h-[52px] items-center gap-4 px-4"
            >
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="ml-4 h-4 w-48 lg:w-64" />
              <Skeleton className="ml-auto h-5 w-16 rounded-[4px]" />
              <Skeleton className="ml-12 hidden h-5 w-20 rounded-[4px] lg:block" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Stacked Card Skeleton */}
      <div className="flex flex-col gap-3 md:hidden">
        {MOBILE_CARDS.map((card) => (
          <div
            key={card}
            className="nexcode-card-highlight rounded-[8px] border border-border bg-surface p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-5 w-14 rounded-[4px]" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-[4px]" />
              <Skeleton className="h-5 w-14 rounded-[4px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

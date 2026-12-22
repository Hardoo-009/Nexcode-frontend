import Skeleton from '../landing/Skeleton';

const DESKTOP_ROWS = [1, 2, 3, 4, 5, 6];
const MOBILE_CARDS = [1, 2, 3, 4, 5];

export default function ProblemsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading problems">
      {/* Desktop / Tablet Table Skeleton */}
      <div className="lp-card hidden overflow-hidden rounded-[14px] md:block">
        <div className="flex h-11 items-center border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="ml-6 h-3 w-12" />
          <Skeleton className="ml-8 h-3 w-24" />
          <Skeleton className="ml-auto h-3 w-20" />
          <Skeleton className="ml-16 hidden h-3 w-16 lg:block" />
        </div>
        <div className="divide-y divide-[var(--lp-border)]">
          {DESKTOP_ROWS.map((row) => (
            <div key={row} className="flex h-[54px] items-center gap-4 px-4">
              <Skeleton className="h-3 w-6" />
              <Skeleton className="ml-2 h-5 w-5 rounded-full" />
              <Skeleton className="ml-2 h-4 w-48 lg:w-64" />
              <Skeleton className="ml-auto h-5 w-16 rounded-full" />
              <Skeleton className="ml-12 hidden h-5 w-20 rounded-full lg:block" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Stacked Card Skeleton */}
      <div className="flex flex-col gap-3 md:hidden">
        {MOBILE_CARDS.map((card) => (
          <div key={card} className="lp-card rounded-[12px] p-4">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

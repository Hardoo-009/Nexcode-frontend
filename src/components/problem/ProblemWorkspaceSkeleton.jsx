import Skeleton from '../landing/Skeleton';

export default function ProblemWorkspaceSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading problem workspace"
      className="flex flex-1 min-h-0 flex-col gap-2 bg-[var(--lp-bg)] p-2 lg:h-[calc(100vh-52px)] lg:flex-none lg:flex-row lg:overflow-hidden"
    >
      {/* Left Pane Skeleton */}
      <div className="ws-pane flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] lg:w-[46%] lg:flex-none">
        <div className="flex h-[42px] shrink-0 items-center gap-4 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <div className="space-y-5 p-5 md:p-6">
          <div className="border-b border-[var(--lp-border)] pb-5">
            <Skeleton className="h-7 w-56" />
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-[6px]" />
              <Skeleton className="h-5 w-16 rounded-[6px]" />
            </div>
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <div className="space-y-2 rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-4">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </div>

      {/* Right Pane Skeleton */}
      <div className="ws-pane hidden min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] lg:flex lg:w-[54%] lg:flex-none">
        <div className="flex h-[42px] shrink-0 items-center gap-4 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4">
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-14" />
        </div>
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3">
          <Skeleton className="h-7 w-48 rounded-[6px]" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex-1 space-y-3 bg-[var(--lp-surface-well)] p-5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="flex h-[52px] shrink-0 items-center justify-between border-t border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4">
          <Skeleton className="h-8 w-20 rounded-[6px]" />
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-16 rounded-[6px]" />
            <Skeleton className="h-8 w-20 rounded-[6px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

import { AlertCircle, Inbox, RotateCcw, SearchX } from 'lucide-react';
import Button from '../landing/Button';

export default function ProblemsStatePanel({
  variant,
  message,
  onReset,
  onRetry,
}) {
  if (variant === 'error') {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="rounded-[8px] border border-danger/30 bg-danger/12 p-6 text-center md:p-8"
      >
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-danger/30 bg-bg text-danger">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-[18px] font-semibold text-text">
          Unable to load problems.
        </h2>
        <p className="mt-1.5 text-[14px] text-text-muted">
          {message || 'Check your connection and try again.'}
        </p>
        {onRetry && (
          <div className="mt-5">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'zero-data') {
    return (
      <div className="nexcode-card-highlight rounded-[8px] border border-border bg-surface p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-bg text-text-muted">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-[18px] font-semibold text-text">
          No problems available yet.
        </h2>
        <p className="mt-1.5 text-[14px] text-text-muted">
          Problems created in the admin suite will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="nexcode-card-highlight rounded-[8px] border border-border bg-surface p-8 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-bg text-text-muted">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-[18px] font-semibold text-text">
        No problems match these filters.
      </h2>
      <p className="mt-1.5 text-[14px] text-text-muted">
        Try broadening your difficulty, tag, or search selection.
      </p>
      {onReset && (
        <div className="mt-5">
          <Button type="button" variant="secondary" size="md" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </Button>
        </div>
      )}
    </div>
  );
}

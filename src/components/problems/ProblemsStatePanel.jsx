import {
  ArrowCounterClockwise,
  MagnifyingGlassMinus,
  Tray,
  WarningCircle,
} from '@phosphor-icons/react';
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
        className="rounded-[14px] border p-6 text-center md:p-8"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface))',
          borderColor:
            'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
        }}
      >
        <div
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border bg-[var(--lp-bg)]"
          style={{
            borderColor:
              'color-mix(in srgb, var(--lp-danger) 35%, transparent)',
            color: 'var(--lp-danger)',
          }}
        >
          <WarningCircle size={20} weight="duotone" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-[18px] font-semibold text-[var(--lp-text)]">
          Unable to load problems.
        </h2>
        <p className="mt-1.5 text-[14px] text-[var(--lp-text-muted)]">
          {message || 'Check your connection and try again.'}
        </p>
        {onRetry && (
          <div className="mt-5">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'zero-data') {
    return (
      <div className="lp-card rounded-[14px] p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] text-[var(--lp-text-muted)]">
          <Tray size={20} weight="duotone" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-[18px] font-semibold text-[var(--lp-text)]">
          No problems available yet.
        </h2>
        <p className="mt-1.5 text-[14px] text-[var(--lp-text-muted)]">
          Problems created in the admin suite will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="lp-card rounded-[14px] p-8 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] text-[var(--lp-text-muted)]">
        <MagnifyingGlassMinus size={20} weight="duotone" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-[18px] font-semibold text-[var(--lp-text)]">
        No problems match these filters.
      </h2>
      <p className="mt-1.5 text-[14px] text-[var(--lp-text-muted)]">
        Try broadening your difficulty, tag, or search selection.
      </p>
      {onReset && (
        <div className="mt-5">
          <Button type="button" variant="primary" size="md" onClick={onReset}>
            <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
            <span>Reset filters</span>
          </Button>
        </div>
      )}
    </div>
  );
}

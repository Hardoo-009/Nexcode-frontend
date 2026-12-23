import {
  ArrowRight,
  CheckCircle,
  CircleNotch,
  Clock,
  Tray,
  XCircle,
} from '@phosphor-icons/react';
import { formatMemory, formatRuntime } from '../../utils/formatMetrics';

export default function ResultPanel({
  submitResult,
  submitting,
  onViewSubmissions,
}) {
  if (submitting) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <CircleNotch
          size={20}
          weight="bold"
          className="animate-spin text-[var(--lp-accent)]"
          aria-hidden="true"
        />
        <p className="mt-3 font-sans text-xs text-[var(--lp-text-muted)]">
          Evaluating against hidden test cases on Judge0 CE...
        </p>
      </div>
    );
  }

  if (!submitResult) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] text-[var(--lp-text-muted)]">
          <Tray size={20} weight="duotone" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-[17px] font-semibold text-[var(--lp-text)]">
          No submission result yet.
        </h3>
        <p className="mt-1.5 max-w-[340px] font-sans text-[14px] leading-[1.6] text-[var(--lp-text-muted)]">
          Click Submit to test your solution against all visible and hidden test
          cases.
        </p>
      </div>
    );
  }

  const isAccepted = Boolean(submitResult.accepted);
  const errorLabel = submitResult.error || 'Wrong Answer';
  const isTle =
    !isAccepted && String(errorLabel).toLowerCase().includes('time limit');

  const toneColor = isAccepted
    ? 'var(--lp-success)'
    : isTle
      ? 'var(--lp-warning)'
      : 'var(--lp-danger)';

  return (
    <div className="ws-scroll flex-1 overflow-y-auto p-4 md:p-5">
      {/* Verdict Banner */}
      <div
        className="rounded-[10px] border p-4"
        style={{
          backgroundColor: `color-mix(in srgb, ${toneColor} 11%, transparent)`,
          borderColor: `color-mix(in srgb, ${toneColor} 28%, transparent)`,
          color: toneColor,
        }}
      >
        <div className="flex items-center gap-2.5">
          {isAccepted ? (
            <CheckCircle size={20} weight="duotone" className="shrink-0" aria-hidden="true" />
          ) : isTle ? (
            <Clock size={20} weight="duotone" className="shrink-0" aria-hidden="true" />
          ) : (
            <XCircle size={20} weight="duotone" className="shrink-0" aria-hidden="true" />
          )}
          <h3 className="font-display text-[18px] font-semibold">
            {isAccepted ? 'Accepted' : errorLabel}
          </h3>
        </div>
      </div>

      {/* 3-Cell Metric Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {submitResult.passedTestCases !== undefined &&
          submitResult.totalTestCases !== undefined && (
            <div className="rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3.5">
              <div className="font-sans text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                Test Cases
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--lp-text)]">
                {submitResult.passedTestCases} / {submitResult.totalTestCases}
              </div>
            </div>
          )}

        {submitResult.runtime !== undefined && submitResult.runtime !== null && (
          <div className="rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3.5">
            <div className="font-sans text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
              Runtime
            </div>
            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--lp-text)]">
              {formatRuntime(submitResult.runtime)}
            </div>
          </div>
        )}

        {submitResult.memory !== undefined && submitResult.memory !== null && (
          <div className="rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3.5">
            <div className="font-sans text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
              Memory
            </div>
            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--lp-text)]">
              {formatMemory(submitResult.memory)}
            </div>
          </div>
        )}
      </div>

      {onViewSubmissions && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onViewSubmissions}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs font-medium text-[var(--lp-accent)] underline-offset-4 transition-opacity duration-150 hover:underline"
          >
            <span>View all submissions</span>
            <ArrowRight size={14} weight="duotone" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

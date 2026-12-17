import { CheckCircle2, Clock, Inbox, Loader2, XCircle } from 'lucide-react';

export default function ResultPanel({
  submitResult,
  submitting,
  onViewSubmissions,
}) {
  if (submitting) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <Loader2
          className="h-5 w-5 animate-spin text-accent"
          aria-hidden="true"
        />
        <p className="mt-3 font-mono text-xs text-text-muted">
          Evaluating against hidden test cases on Judge0 CE...
        </p>
      </div>
    );
  }

  if (!submitResult) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-surface text-text-muted">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-[17px] font-semibold text-text">
          No submission result yet.
        </h3>
        <p className="mt-1.5 max-w-[340px] text-[14px] leading-[1.6] text-text-muted">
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

  const bannerStyles = isAccepted
    ? 'border-success/25 bg-success/12 text-success'
    : isTle
      ? 'border-warning/25 bg-warning/12 text-warning'
      : 'border-danger/30 bg-danger/12 text-danger';

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-5">
      {/* Verdict Banner */}
      <div className={`rounded-[8px] border p-4 ${bannerStyles}`}>
        <div className="flex items-center gap-2.5">
          {isAccepted ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : isTle ? (
            <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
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
            <div className="rounded-[8px] border border-border bg-surface p-3.5">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
                Test Cases
              </div>
              <div className="mt-1 font-mono text-sm font-medium tabular-nums text-text">
                {submitResult.passedTestCases} / {submitResult.totalTestCases}
              </div>
            </div>
          )}

        {submitResult.runtime !== undefined && submitResult.runtime !== null && (
          <div className="rounded-[8px] border border-border bg-surface p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
              Runtime
            </div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums text-text">
              {submitResult.runtime} sec
            </div>
          </div>
        )}

        {submitResult.memory !== undefined && submitResult.memory !== null && (
          <div className="rounded-[8px] border border-border bg-surface p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
              Memory
            </div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums text-text">
              {submitResult.memory} KB
            </div>
          </div>
        )}
      </div>

      {onViewSubmissions && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onViewSubmissions}
            className="cursor-pointer font-mono text-xs font-medium text-accent transition-colors duration-150 ease-out hover:text-accent-hover"
          >
            View all submissions &rarr;
          </button>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import {
  ArrowRight,
  Check,
  CheckCircle,
  CircleNotch,
  Clock,
  Copy,
  Lock,
  Sparkle,
  Tray,
  XCircle,
} from '@phosphor-icons/react';
import { formatMemory, formatRuntime } from '../../utils/formatMetrics';
import LiveJudgingStepper from './LiveJudgingStepper';

export default function ResultPanel({
  submitResult,
  submitting,
  executionStage,
  isSocketConnected = true,
  isPro = false,
  codeReview = null,
  loadingCodeReview = false,
  onRunCodeReview,
  pricingState,
  onViewSubmissions,
}) {
  const [copiedRefactor, setCopiedRefactor] = useState(false);

  if (submitting) {
    return (
      <LiveJudgingStepper
        stage={executionStage?.stage || 'queued'}
        message={
          executionStage?.message ||
          'Evaluating against hidden test cases on Judge0 CE...'
        }
        isConnected={isSocketConnected}
        isPriority={Boolean(executionStage?.isPriority)}
      />
    );
  }

  const handleCopyRefactor = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRefactor(true);
      toast.success('Refactored code copied');
      window.setTimeout(() => setCopiedRefactor(false), 1600);
    } catch {
      toast.error('Copy failed');
    }
  };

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

      {/* 1-Click AI Code Audit (Accepted Submissions) */}
      {isAccepted && (
        <div className="mt-5 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] p-4">
          {!isPro ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Lock
                  size={16}
                  weight="duotone"
                  className="mt-0.5 shrink-0 text-[var(--lp-text-muted)]"
                  aria-hidden="true"
                />
                <p className="font-sans text-xs leading-relaxed text-[var(--lp-text-secondary)]">
                  Unlock 1-click Big-O complexity analysis &amp; optimal refactor
                  with Nexcode Pro.
                </p>
              </div>
              <Link
                to="/pricing"
                state={pricingState}
                className="inline-flex h-7 shrink-0 items-center rounded-[6px] bg-[var(--lp-accent)] px-2.5 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] hover:opacity-90"
              >
                Upgrade
              </Link>
            </div>
          ) : !codeReview ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkle
                  size={16}
                  weight="duotone"
                  className="text-[var(--lp-accent)]"
                  aria-hidden="true"
                />
                <span className="font-sans text-xs font-semibold text-[var(--lp-text)]">
                  AI Code Audit
                </span>
              </div>
              <button
                type="button"
                disabled={loadingCodeReview}
                onClick={onRunCodeReview}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[var(--lp-accent)] px-3 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingCodeReview ? (
                  <>
                    <CircleNotch
                      size={13}
                      weight="bold"
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkle size={13} weight="duotone" aria-hidden="true" />
                    <span>Run AI Code Audit</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkle
                    size={16}
                    weight="duotone"
                    className="text-[var(--lp-accent)]"
                    aria-hidden="true"
                  />
                  <span className="font-sans text-xs font-semibold text-[var(--lp-text)]">
                    AI Code Audit
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  <span className="rounded bg-[var(--lp-surface)] px-2 py-0.5 text-[var(--lp-text)] border border-[var(--lp-border)]">
                    Time: {codeReview.timeComplexity}
                  </span>
                  <span className="rounded bg-[var(--lp-surface)] px-2 py-0.5 text-[var(--lp-text)] border border-[var(--lp-border)]">
                    Space: {codeReview.spaceComplexity}
                  </span>
                  {codeReview.rating && (
                    <span className="rounded bg-[var(--lp-accent)]/15 px-2 py-0.5 font-semibold text-[var(--lp-accent)]">
                      {codeReview.rating}
                    </span>
                  )}
                </div>
              </div>

              {codeReview.summary && (
                <p className="font-sans text-xs leading-relaxed text-[var(--lp-text-secondary)]">
                  {codeReview.summary}
                </p>
              )}

              {Array.isArray(codeReview.strengths) &&
                codeReview.strengths.length > 0 && (
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--lp-success)]">
                      Strengths
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 font-sans text-xs text-[var(--lp-text-secondary)]">
                      {codeReview.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {Array.isArray(codeReview.improvements) &&
                codeReview.improvements.length > 0 && (
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--lp-warning)]">
                      Improvements
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 font-sans text-xs text-[var(--lp-text-secondary)]">
                      {codeReview.improvements.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {codeReview.refactoredCode && (
                <div className="overflow-hidden rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)]">
                  <div className="flex items-center justify-between border-b border-[var(--lp-border)] px-3 py-1.5">
                    <span className="font-mono text-[10.5px] text-[var(--lp-text-muted)]">
                      Optimal Refactor
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRefactor(codeReview.refactoredCode)}
                      className="inline-flex cursor-pointer items-center gap-1 font-sans text-[11px] font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]"
                    >
                      {copiedRefactor ? (
                        <>
                          <Check size={12} weight="bold" className="text-[var(--lp-success)]" />
                          <span className="text-[var(--lp-success)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} weight="duotone" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="ws-scroll m-0 max-h-60 overflow-auto p-3 font-mono text-[12px] leading-[1.6] text-[var(--lp-text)]">
                    <code>{codeReview.refactoredCode}</code>
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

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

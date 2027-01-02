import {
  Check,
  CheckCircle,
  CircleNotch,
  Copy,
  Lock,
  Sparkle,
  XCircle,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { formatMemory, formatRuntime } from '../../utils/formatMetrics';
import LiveJudgingStepper from './LiveJudgingStepper';

export default function TestcasePanel({
  visibleTestCases = [],
  runResult,
  running,
  executionStage,
  isSocketConnected = true,
  isPro = false,
  edgeCases = null,
  loadingEdgeCases = false,
  onGenerateEdgeCases,
  pricingState,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showProHint, setShowProHint] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  if (running) {
    return (
      <LiveJudgingStepper
        stage={executionStage?.stage || 'queued'}
        message={
          executionStage?.message || 'Running visible test cases on Judge0 CE...'
        }
        isConnected={isSocketConnected}
        isPriority={Boolean(executionStage?.isPriority)}
      />
    );
  }

  const handleCopyText = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success('Copied to clipboard');
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? '' : prev));
      }, 1500);
    } catch {
      toast.error('Copy failed');
    }
  };

  if (runResult && !runResult.testCases && runResult.error) {
    return (
      <div className="ws-scroll flex-1 overflow-y-auto p-4 md:p-5">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[8px] border p-4 text-sm"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
            borderColor:
              'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
            color: 'var(--lp-danger)',
          }}
        >
          <XCircle size={17} weight="duotone" className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-sans font-semibold">Execution failed</p>
            <p className="mt-1 font-mono text-xs">{runResult.error}</p>
          </div>
        </div>
      </div>
    );
  }

  const cases = runResult?.testCases || visibleTestCases || [];
  const safeIndex =
    cases.length > 0 ? Math.min(selectedIndex, cases.length - 1) : 0;
  const activeCase = cases[safeIndex];

  return (
    <div className="ws-scroll flex-1 overflow-y-auto p-4 md:p-5">
      {runResult && (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border px-3.5 py-2.5"
          style={
            runResult.success
              ? {
                  backgroundColor:
                    'color-mix(in srgb, var(--lp-success) 11%, transparent)',
                  borderColor:
                    'color-mix(in srgb, var(--lp-success) 28%, transparent)',
                  color: 'var(--lp-success)',
                }
              : {
                  backgroundColor:
                    'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
                  borderColor:
                    'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                  color: 'var(--lp-danger)',
                }
          }
        >
          <div className="flex items-center gap-2 font-sans text-sm font-medium">
            {runResult.success ? (
              <CheckCircle size={17} weight="duotone" className="shrink-0" aria-hidden="true" />
            ) : (
              <XCircle size={17} weight="duotone" className="shrink-0" aria-hidden="true" />
            )}
            <span>
              {runResult.success
                ? 'All visible cases passed'
                : 'Some cases failed'}
            </span>
          </div>

          {(runResult.runtime !== undefined ||
            runResult.memory !== undefined) && (
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              {runResult.runtime !== undefined && (
                <span>{formatRuntime(runResult.runtime)}</span>
              )}
              {runResult.memory !== undefined && (
                <span>{formatMemory(runResult.memory)}</span>
              )}
            </div>
          )}
        </div>
      )}

      {cases.length === 0 ? (
        <p className="font-sans text-sm text-[var(--lp-text-muted)]">
          Click Run to execute your code against visible test cases.
        </p>
      ) : (
        <>
          {/* Case Selector Pills */}
          <div
            role="tablist"
            aria-label="Test cases"
            className="mb-4 flex flex-wrap items-center gap-2"
          >
            {cases.map((tc, idx) => {
              const isSelected = idx === safeIndex;
              const hasResult = Boolean(runResult?.testCases);
              const passed = tc.status_id == 3;

              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(idx)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border px-3 py-1.5 font-sans text-xs font-medium transition-colors duration-150 ease-out ${
                    isSelected
                      ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                      : 'border-[var(--lp-border)] bg-[var(--lp-surface-well)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {hasResult &&
                    (passed ? (
                      <CheckCircle
                        size={14}
                        weight="duotone"
                        className="text-[var(--lp-success)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        size={14}
                        weight="duotone"
                        className="text-[var(--lp-danger)]"
                        aria-hidden="true"
                      />
                    ))}
                  <span>Case {idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Active Case Details */}
          {activeCase && (
            <div className="space-y-3">
              <div>
                <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                  Input
                </p>
                <div className="ws-code-font rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-[var(--lp-text)]">
                  {runResult?.testCases ? activeCase.stdin : activeCase.input}
                </div>
              </div>

              {runResult?.testCases && (
                <div>
                  <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                    Your Output
                  </p>
                  <div className="ws-code-font rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-[var(--lp-text)]">
                    {activeCase.stdout ?? '(empty)'}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                  Expected Output
                </p>
                <div className="ws-code-font rounded-[8px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-[var(--lp-text)]">
                  {runResult?.testCases
                    ? activeCase.expected_output
                    : activeCase.output}
                </div>
              </div>

              {(activeCase.stderr || activeCase.compile_output) && (
                <div
                  role="alert"
                  className="ws-code-font rounded-[8px] border p-3 font-mono text-xs whitespace-pre-wrap"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
                    borderColor:
                      'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                    color: 'var(--lp-danger)',
                  }}
                >
                  {activeCase.stderr || activeCase.compile_output}
                </div>
              )}
            </div>
          )}

          {!runResult && (
            <p className="mt-4 font-sans text-xs text-[var(--lp-text-muted)]">
              Click Run to execute your code against visible test cases.
            </p>
          )}
        </>
      )}

      {/* AI Edge-Case Generator Section */}
      <div className="mt-6 border-t border-[var(--lp-border)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkle
              size={14}
              weight="duotone"
              className="text-[var(--lp-accent)]"
              aria-hidden="true"
            />
            <span className="font-sans text-xs font-semibold text-[var(--lp-text)]">
              AI Edge-Case Generator
            </span>
          </div>

          <button
            type="button"
            disabled={loadingEdgeCases}
            onClick={() => {
              if (!isPro) {
                setShowProHint((prev) => !prev);
                return;
              }
              onGenerateEdgeCases?.();
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingEdgeCases ? (
              <>
                <CircleNotch
                  size={13}
                  weight="bold"
                  className="animate-spin text-[var(--lp-accent)]"
                  aria-hidden="true"
                />
                <span>Generating...</span>
              </>
            ) : !isPro ? (
              <>
                <Lock
                  size={13}
                  weight="duotone"
                  className="text-[var(--lp-text-muted)]"
                  aria-hidden="true"
                />
                <span>Generate Edge Cases</span>
              </>
            ) : (
              <>
                <Sparkle
                  size={13}
                  weight="duotone"
                  className="text-[var(--lp-accent)]"
                  aria-hidden="true"
                />
                <span>Generate Edge Cases</span>
              </>
            )}
          </button>
        </div>

        {!isPro && showProHint && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-3.5 py-2.5 text-xs">
            <span className="text-[var(--lp-text-secondary)]">
              AI Edge-Case Generation is included in Nexcode Pro.
            </span>
            <Link
              to="/pricing"
              state={pricingState}
              className="font-semibold text-[var(--lp-accent)] hover:underline"
            >
              Upgrade to Pro
            </Link>
          </div>
        )}

        {Array.isArray(edgeCases) && edgeCases.length > 0 && (
          <div className="mt-3 space-y-2.5">
            {edgeCases.slice(0, 3).map((ec, idx) => (
              <div
                key={idx}
                className="rounded-[9px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-3.5"
              >
                <p className="font-sans text-xs font-semibold text-[var(--lp-text)]">
                  {ec.title}
                </p>
                {ec.whyItMatters && (
                  <p className="mt-1 font-sans text-[11.5px] leading-relaxed text-[var(--lp-text-secondary)]">
                    {ec.whyItMatters}
                  </p>
                )}

                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-2.5">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[var(--lp-text-muted)]">
                        Input
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(ec.input, `in-${idx}`)}
                        className="cursor-pointer text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                        aria-label="Copy edge case input"
                      >
                        {copiedKey === `in-${idx}` ? (
                          <Check size={12} weight="bold" className="text-[var(--lp-success)]" />
                        ) : (
                          <Copy size={12} weight="duotone" />
                        )}
                      </button>
                    </div>
                    <pre className="m-0 overflow-x-auto font-mono text-[11.5px] text-[var(--lp-text)] whitespace-pre-wrap break-words">
                      {ec.input}
                    </pre>
                  </div>

                  <div className="rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-2.5">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[var(--lp-text-muted)]">
                        Expected
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(ec.expectedOutput, `out-${idx}`)
                        }
                        className="cursor-pointer text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                        aria-label="Copy expected output"
                      >
                        {copiedKey === `out-${idx}` ? (
                          <Check size={12} weight="bold" className="text-[var(--lp-success)]" />
                        ) : (
                          <Copy size={12} weight="duotone" />
                        )}
                      </button>
                    </div>
                    <pre className="m-0 overflow-x-auto font-mono text-[11.5px] text-[var(--lp-text)] whitespace-pre-wrap break-words">
                      {ec.expectedOutput}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

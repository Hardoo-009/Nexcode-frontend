import { CheckCircle, CircleNotch, XCircle } from '@phosphor-icons/react';
import { useState } from 'react';
import { formatMemory, formatRuntime } from '../../utils/formatMetrics';

export default function TestcasePanel({
  visibleTestCases = [],
  runResult,
  running,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (running) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <CircleNotch
          size={20}
          weight="bold"
          className="animate-spin text-[var(--lp-accent)]"
          aria-hidden="true"
        />
        <p className="mt-3 font-sans text-xs text-[var(--lp-text-muted)]">
          Running visible test cases on Judge0 CE...
        </p>
      </div>
    );
  }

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
    </div>
  );
}

import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useState } from 'react';

export default function TestcasePanel({
  visibleTestCases = [],
  runResult,
  running,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (running) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <Loader2
          className="h-5 w-5 animate-spin text-accent"
          aria-hidden="true"
        />
        <p className="mt-3 font-mono text-xs text-text-muted">
          Running visible test cases on Judge0 CE...
        </p>
      </div>
    );
  }

  if (runResult && !runResult.testCases && runResult.error) {
    return (
      <div className="flex-1 overflow-y-auto p-4 md:p-5">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[8px] border border-danger/30 bg-danger/12 p-4 text-sm text-danger"
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Execution failed</p>
            <p className="mt-1 font-mono text-xs">{runResult.error}</p>
          </div>
        </div>
      </div>
    );
  }

  const cases = runResult?.testCases || visibleTestCases || [];
  const safeIndex = cases.length > 0 ? Math.min(selectedIndex, cases.length - 1) : 0;
  const activeCase = cases[safeIndex];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-5">
      {runResult && (
        <div
          className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border px-3.5 py-2.5 ${
            runResult.success
              ? 'border-success/25 bg-success/12 text-success'
              : 'border-danger/30 bg-danger/12 text-danger'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            {runResult.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {runResult.success
                ? 'All visible cases passed'
                : 'Some cases failed'}
            </span>
          </div>

          {(runResult.runtime !== undefined || runResult.memory !== undefined) && (
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              {runResult.runtime !== undefined && (
                <span>{runResult.runtime} sec</span>
              )}
              {runResult.memory !== undefined && (
                <span>{runResult.memory} KB</span>
              )}
            </div>
          )}
        </div>
      )}

      {cases.length === 0 ? (
        <p className="text-sm text-text-muted">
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
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 ease-out ${
                    isSelected
                      ? 'border-accent bg-surface-elevated text-text'
                      : 'border-border bg-surface text-text-muted hover:border-border-hover hover:text-text'
                  }`}
                >
                  {hasResult &&
                    (passed ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="h-3.5 w-3.5 text-danger"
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
                <p className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                  Input
                </p>
                <div className="rounded-[6px] border border-border bg-surface p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-text">
                  {runResult?.testCases ? activeCase.stdin : activeCase.input}
                </div>
              </div>

              {runResult?.testCases && (
                <div>
                  <p className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                    Your Output
                  </p>
                  <div className="rounded-[6px] border border-border bg-surface p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-text">
                    {activeCase.stdout ?? '(empty)'}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                  Expected Output
                </p>
                <div className="rounded-[6px] border border-border bg-surface p-3 font-mono text-[13px] break-words whitespace-pre-wrap text-text">
                  {runResult?.testCases
                    ? activeCase.expected_output
                    : activeCase.output}
                </div>
              </div>

              {(activeCase.stderr || activeCase.compile_output) && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-danger/30 bg-danger/12 p-3 font-mono text-xs whitespace-pre-wrap text-danger"
                >
                  {activeCase.stderr || activeCase.compile_output}
                </div>
              )}
            </div>
          )}

          {!runResult && (
            <p className="mt-4 font-mono text-xs text-text-muted">
              Click Run to execute your code against visible test cases.
            </p>
          )}
        </>
      )}
    </div>
  );
}

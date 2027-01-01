import { ArrowDown, CircleNotch } from '@phosphor-icons/react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Inbox,
  RotateCcw,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import { formatMemory, formatRuntime } from '../utils/formatMetrics';
import Skeleton from './landing/Skeleton';

const SKELETON_ROWS = [1, 2, 3, 4];

function getStatusMeta(status) {
  const normalized = String(status || '').trim().toLowerCase();
  switch (normalized) {
    case 'accepted':
      return { label: 'Accepted', colorVar: 'var(--lp-success)' };
    case 'wrong':
      return { label: 'Wrong Answer', colorVar: 'var(--lp-danger)' };
    case 'error':
      return { label: 'Error', colorVar: 'var(--lp-danger)' };
    case 'tle':
      return { label: 'Time Limit Exceeded', colorVar: 'var(--lp-warning)' };
    case 'pending':
      return { label: 'Pending', colorVar: 'var(--lp-accent)' };
    default:
      return {
        label: normalized
          ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
          : 'Unknown',
        colorVar: 'var(--lp-text-muted)',
      };
  }
}

function StatusPill({ status }) {
  const meta = getStatusMeta(status);
  return (
    <span
      style={{
        backgroundColor: `color-mix(in srgb, ${meta.colorVar} 12%, transparent)`,
        color: meta.colorVar,
      }}
      className="inline-flex shrink-0 items-center rounded-[6px] px-2 py-0.5 font-sans text-xs font-medium whitespace-nowrap"
    >
      {meta.label}
    </span>
  );
}

function formatLanguage(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  if (normalized === 'javascript' || normalized === 'js') return 'JavaScript';
  if (normalized === 'java') return 'Java';
  return lang || '—';
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

const SubmissionHistory = ({ problemId, refreshKey = 0 }) => {
  const [submissions, setSubmissions] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosClient.get(
        `/problem/submittedproblem/${problemId}`,
        { params: { limit: 10 } },
      );
      setSubmissions(response.data?.submissions || []);
      setNextCursor(response.data?.pagination?.nextCursor || null);
      setHasMore(Boolean(response.data?.pagination?.hasMore));
    } catch (err) {
      setError('Failed to fetch submission history.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await axiosClient.get(
          `/problem/submittedproblem/${problemId}`,
          { params: { limit: 10 } },
        );
        if (!cancelled) {
          setSubmissions(response.data?.submissions || []);
          setNextCursor(response.data?.pagination?.nextCursor || null);
          setHasMore(Boolean(response.data?.pagination?.hasMore));
          setError(null);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Failed to fetch submission history.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [problemId, refreshKey]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore || !nextCursor) return;
    setLoadingMore(true);
    try {
      const response = await axiosClient.get(
        `/problem/submittedproblem/${problemId}`,
        { params: { limit: 10, cursor: nextCursor } },
      );
      const incoming = response.data?.submissions || [];
      setSubmissions((prev) => {
        const seen = new Set(prev.map((item) => item._id));
        const unique = incoming.filter((item) => !seen.has(item._id));
        return [...prev, ...unique];
      });
      setNextCursor(response.data?.pagination?.nextCursor || null);
      setHasMore(Boolean(response.data?.pagination?.hasMore));
    } catch (err) {
      console.error('Failed to load more submissions:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!selectedSubmission) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedSubmission(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSubmission]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyCode = async (codeText) => {
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText);
      setCopiedCode(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const modalCodeLines = String(selectedSubmission?.code || '').split('\n');

  return (
    <div>
      {/* Single Clean Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-[18px] font-semibold text-[var(--lp-text)]">
          Submissions
        </h2>
        {!loading && !error && (
          <span className="font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
            {submissions.length}{' '}
            <span className="font-sans">
              {submissions.length === 1 ? 'submission' : 'submissions'}
            </span>
          </span>
        )}
      </div>

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading submissions"
          className="overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)]"
        >
          <div className="divide-y divide-[var(--lp-border)]">
            {SKELETON_ROWS.map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-20 rounded-[6px]" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-5 w-10 rounded-[6px]" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-16 rounded-[6px]" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-[10px] border p-6 text-center"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface-well))',
            borderColor:
              'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
          }}
        >
          <div
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-[8px] border bg-[var(--lp-surface)]"
            style={{
              borderColor:
                'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
              color: 'var(--lp-danger)',
            }}
          >
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-3 font-sans text-sm font-medium text-[var(--lp-text)]">
            {error}
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={fetchSubmissions}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-muted)]">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-[17px] font-semibold text-[var(--lp-text)]">
            No submissions yet.
          </h3>
          <p className="mx-auto mt-1.5 max-w-[340px] font-sans text-[14px] leading-[1.6] text-[var(--lp-text-secondary)]">
            Run your solution against visible cases, then click Submit to record
            your first attempt.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< 640px) */}
          <div className="divide-y divide-[var(--lp-border)] overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] sm:hidden">
            {submissions.map((sub) => {
              const isExpanded = expandedId === sub._id;
              return (
                <div key={sub._id} className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <StatusPill status={sub.status} />
                      <span className="inline-flex shrink-0 rounded-[6px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                        {formatLanguage(sub.language)}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        setCopiedCode(false);
                        setExpandedId(isExpanded ? null : sub._id);
                      }}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 py-1 font-sans text-xs font-medium whitespace-nowrap text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
                    >
                      <Code2
                        className="h-3.5 w-3.5 text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span>{isExpanded ? 'Hide' : 'Code'}</span>
                      <ChevronDown
                        className={`h-3 w-3 text-[var(--lp-text-muted)] transition-transform duration-150 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tabular-nums text-[var(--lp-text-secondary)]">
                    <span>{formatRuntime(sub.runtime)}</span>
                    <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
                      &middot;
                    </span>
                    <span>{formatMemory(sub.memory)}</span>
                    <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
                      &middot;
                    </span>
                    <span>
                      {sub.testCasesPassed}/{sub.testCasesTotal} passed
                    </span>
                    <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
                      &middot;
                    </span>
                    <span className="font-sans text-[var(--lp-text-muted)]">
                      {formatDate(sub.createdAt)}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 space-y-2.5">
                      {sub.errorMessage && (
                        <div
                          role="alert"
                          className="rounded-[8px] border px-3 py-2 font-mono text-[11px] break-words"
                          style={{
                            backgroundColor:
                              'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
                            borderColor:
                              'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                            color: 'var(--lp-danger)',
                          }}
                        >
                          {sub.errorMessage}
                        </div>
                      )}

                      <div className="overflow-hidden rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)]">
                        <div className="flex items-center justify-between border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3 py-1.5">
                          <span className="font-sans text-[11px] font-medium text-[var(--lp-text-secondary)]">
                            Submitted code
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(sub.code)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-text)]"
                          >
                            {copiedCode ? (
                              <>
                                <Check
                                  className="h-3 w-3 text-[var(--lp-success)]"
                                  aria-hidden="true"
                                />
                                <span className="text-[var(--lp-success)]">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy
                                  className="h-3 w-3 text-[var(--lp-text-muted)]"
                                  aria-hidden="true"
                                />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="ws-scroll max-h-64 overflow-x-auto overflow-y-auto py-2.5">
                          <pre className="ws-code-font m-0 font-mono text-[12px] leading-[1.6] text-[var(--lp-text)]">
                            <code className="ws-code-font">
                              {String(sub.code || '')
                                .split('\n')
                                .map((line, i) => (
                                  <div key={i} className="flex px-3">
                                    <span
                                      aria-hidden="true"
                                      className="mr-3 inline-block w-5 shrink-0 select-none text-right tabular-nums text-[var(--lp-text-muted)] opacity-60"
                                    >
                                      {i + 1}
                                    </span>
                                    <span className="whitespace-pre">
                                      {line.length > 0 ? line : ' '}
                                    </span>
                                  </div>
                                ))}
                            </code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop Table (>= 640px) */}
          <div className="hidden overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] sm:block">
            <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-9 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                <th scope="col" className="px-3.5">
                  Status
                </th>
                <th scope="col" className="px-2.5">
                  Lang
                </th>
                <th scope="col" className="px-2.5">
                  Metrics
                </th>
                <th scope="col" className="w-20 px-3.5 text-right">
                  Code
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--lp-border)]">
              {submissions.map((sub) => (
                <tr
                  key={sub._id}
                  className="transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-hover)]/65"
                >
                  <td className="px-3.5 py-3 align-middle">
                    <StatusPill status={sub.status} />
                    <div className="mt-1 font-sans text-[11px] text-[var(--lp-text-muted)]">
                      {formatDate(sub.createdAt)}
                    </div>
                  </td>

                  <td className="px-2.5 py-3 align-middle">
                    <span className="inline-flex rounded-[6px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                      {formatLanguage(sub.language)}
                    </span>
                  </td>

                  <td className="px-2.5 py-3 align-middle font-mono tabular-nums">
                    <div className="text-xs text-[var(--lp-text)]">
                      {formatRuntime(sub.runtime)} &middot;{' '}
                      {formatMemory(sub.memory)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--lp-text-muted)]">
                      {sub.testCasesPassed}/{sub.testCasesTotal} passed
                    </div>
                  </td>

                  <td className="px-3.5 py-3 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedCode(false);
                        setSelectedSubmission(sub);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 py-1.5 font-sans text-xs font-medium whitespace-nowrap text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface-elevated)]"
                    >
                      <Code2
                        className="h-3.5 w-3.5 text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span>Code</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {hasMore ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <CircleNotch
                      size={14}
                      weight="bold"
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Loading submissions...</span>
                  </>
                ) : (
                  <>
                    <ArrowDown size={14} weight="duotone" aria-hidden="true" />
                    <span>Load more submissions</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            submissions.length > 0 && (
              <p className="mt-4 text-center font-mono text-[11px] text-[var(--lp-text-muted)]">
                All submissions loaded
              </p>
            )
          )}
        </>
      )}

      {/* Submission Code Inspection Modal */}
      {selectedSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submission-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[12px] border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--lp-border)] px-5 py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  id="submission-modal-title"
                  className="font-display text-[17px] font-semibold text-[var(--lp-text)]"
                >
                  Submission &middot;{' '}
                  {formatLanguage(selectedSubmission.language)}
                </h3>
                <StatusPill status={selectedSubmission.status} />
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                aria-label="Close submission modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Metadata Strip */}
            <div className="flex flex-wrap items-center gap-4 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-5 py-3 font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
              <span>
                <span className="font-sans">Runtime:</span>{' '}
                <strong className="font-medium text-[var(--lp-text)]">
                  {formatRuntime(selectedSubmission.runtime)}
                </strong>
              </span>
              <span>
                <span className="font-sans">Memory:</span>{' '}
                <strong className="font-medium text-[var(--lp-text)]">
                  {formatMemory(selectedSubmission.memory)}
                </strong>
              </span>
              <span>
                <span className="font-sans">Passed:</span>{' '}
                <strong className="font-medium text-[var(--lp-text)]">
                  {selectedSubmission.testCasesPassed}/
                  {selectedSubmission.testCasesTotal}
                </strong>
              </span>
              <span className="ml-auto hidden font-sans sm:inline">
                {formatDate(selectedSubmission.createdAt)}
              </span>
            </div>

            <div className="ws-scroll flex-1 overflow-y-auto p-5">
              {selectedSubmission.errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-[8px] border px-3.5 py-3 font-mono text-xs"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
                    borderColor:
                      'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                    color: 'var(--lp-danger)',
                  }}
                >
                  {selectedSubmission.errorMessage}
                </div>
              )}

              {/* Harmonized Code Frame */}
              <div className="overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)]">
                <div className="flex items-center justify-between border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4 py-2">
                  <span className="font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
                    Submitted code
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(selectedSubmission.code)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2.5 py-1 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
                  >
                    {copiedCode ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[var(--lp-success)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--lp-success)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 text-[var(--lp-text-muted)]"
                          aria-hidden="true"
                        />
                        <span>Copy code</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="ws-scroll overflow-x-auto py-3.5">
                  <pre className="ws-code-font m-0 font-mono text-[13px] leading-[1.65] text-[var(--lp-text)]">
                    <code className="ws-code-font">
                      {modalCodeLines.map((line, i) => (
                        <div key={i} className="flex px-4">
                          <span
                            aria-hidden="true"
                            className="mr-4 inline-block w-6 shrink-0 select-none text-right tabular-nums text-[var(--lp-text-muted)] opacity-60"
                          >
                            {i + 1}
                          </span>
                          <span className="whitespace-pre">
                            {line.length > 0 ? line : ' '}
                          </span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;

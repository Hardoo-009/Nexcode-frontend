import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Inbox,
  RotateCcw,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import Badge from './landing/Badge';
import Button from './landing/Button';
import Skeleton from './landing/Skeleton';

const SKELETON_ROWS = [1, 2, 3, 4];

function getStatusMeta(status) {
  const normalized = String(status || '').trim().toLowerCase();
  switch (normalized) {
    case 'accepted':
      return { label: 'Accepted', variant: 'success' };
    case 'wrong':
      return { label: 'Wrong Answer', variant: 'danger' };
    case 'error':
      return { label: 'Error', variant: 'danger' };
    case 'tle':
      return { label: 'Time Limit Exceeded', variant: 'warning' };
    case 'pending':
      return { label: 'Pending', variant: 'accent' };
    default:
      return {
        label: normalized
          ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
          : 'Unknown',
        variant: 'neutral',
      };
  }
}

function formatLanguage(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  if (normalized === 'javascript' || normalized === 'js') return 'JavaScript';
  if (normalized === 'java') return 'Java';
  return lang || '—';
}

function formatMemory(memory) {
  const num = Number(memory);
  if (!Number.isFinite(num)) return '—';
  if (num < 1024) return `${num} kB`;
  return `${(num / 1024).toFixed(2)} MB`;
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosClient.get(
        `/problem/submittedproblem/${problemId}`,
      );
      setSubmissions(response.data.submissions || []);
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
        );
        if (!cancelled) {
          setSubmissions(response.data.submissions || []);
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

  return (
    <div>
      {/* Single Clean Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-[18px] font-semibold text-text">
          Submissions
        </h2>
        {!loading && !error && (
          <span className="font-mono text-xs tabular-nums text-text-muted">
            {submissions.length}{' '}
            {submissions.length === 1 ? 'submission' : 'submissions'}
          </span>
        )}
      </div>

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading submissions"
          className="overflow-hidden rounded-[8px] border border-border bg-surface"
        >
          <div className="divide-y divide-border">
            {SKELETON_ROWS.map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-20 rounded-[4px]" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-5 w-10 rounded-[4px]" />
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
          className="rounded-[8px] border border-danger/30 bg-danger/12 p-6 text-center"
        >
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-[8px] border border-danger/30 bg-bg text-danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-text">{error}</p>
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={fetchSubmissions}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </div>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-bg text-text-muted">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-[17px] font-semibold text-text">
            No submissions yet.
          </h3>
          <p className="mx-auto mt-1.5 max-w-[340px] text-[14px] leading-[1.6] text-text-muted">
            Run your solution against visible cases, then click Submit to record
            your first attempt.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[8px] border border-border bg-surface">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-9 border-b border-border bg-surface-elevated">
                <th
                  scope="col"
                  className="px-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
                >
                  Lang
                </th>
                <th
                  scope="col"
                  className="px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
                >
                  Metrics
                </th>
                <th
                  scope="col"
                  className="w-20 px-3.5 text-right font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
                >
                  Code
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {submissions.map((sub) => {
                const statusMeta = getStatusMeta(sub.status);
                return (
                  <tr
                    key={sub._id}
                    className="transition-colors duration-150 ease-out hover:bg-surface-elevated/60"
                  >
                    <td className="px-3.5 py-3 align-middle">
                      <Badge variant={statusMeta.variant} uppercase={false}>
                        {statusMeta.label}
                      </Badge>
                      <div className="mt-1 font-mono text-[11px] tabular-nums text-text-muted">
                        {formatDate(sub.createdAt)}
                      </div>
                    </td>

                    <td className="px-2.5 py-3 align-middle">
                      <span className="inline-flex rounded-[4px] border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-text-muted">
                        {formatLanguage(sub.language)}
                      </span>
                    </td>

                    <td className="px-2.5 py-3 align-middle font-mono tabular-nums">
                      <div className="text-xs text-text">
                        {sub.runtime} s &middot; {formatMemory(sub.memory)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-text-muted">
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
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-border bg-bg px-2.5 py-1.5 font-mono text-xs font-medium text-text transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated"
                      >
                        <Code2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span>Code</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Submission Code Inspection Modal */}
      {selectedSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submission-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111b]/80 p-4"
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[10px] border border-border bg-surface-elevated shadow-[0_24px_60px_rgba(0,0,0,0.6)] [[data-nexcode-theme='light']_&]:bg-[#ffffff]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  id="submission-modal-title"
                  className="font-display text-[17px] font-semibold text-text"
                >
                  Submission &middot; {formatLanguage(selectedSubmission.language)}
                </h3>
                <Badge
                  variant={getStatusMeta(selectedSubmission.status).variant}
                  uppercase={false}
                >
                  {getStatusMeta(selectedSubmission.status).label}
                </Badge>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                aria-label="Close submission modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-text-muted transition-colors duration-150 ease-out hover:border-border-hover hover:text-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Metadata Strip */}
            <div className="flex flex-wrap items-center gap-4 border-b border-border bg-surface px-5 py-3 font-mono text-xs tabular-nums text-text-muted">
              <span>
                Runtime:{' '}
                <strong className="font-medium text-text">
                  {selectedSubmission.runtime} s
                </strong>
              </span>
              <span>
                Memory:{' '}
                <strong className="font-medium text-text">
                  {formatMemory(selectedSubmission.memory)}
                </strong>
              </span>
              <span>
                Passed:{' '}
                <strong className="font-medium text-text">
                  {selectedSubmission.testCasesPassed}/
                  {selectedSubmission.testCasesTotal}
                </strong>
              </span>
              <span className="ml-auto hidden sm:inline">
                {formatDate(selectedSubmission.createdAt)}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {selectedSubmission.errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-[6px] border border-danger/30 bg-danger/12 px-3.5 py-3 font-mono text-xs text-danger"
                >
                  {selectedSubmission.errorMessage}
                </div>
              )}

              {/* Harmonized Light + Dark Code Frame */}
              <div className="overflow-hidden rounded-[8px] border border-[#1e2d40] bg-[#0a111c] [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#fafbfd]">
                <div className="flex items-center justify-between border-b border-[#1e2d40] bg-[#111c2b] px-4 py-2 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f4f7fa]">
                  <span className="font-mono text-xs text-text-muted">
                    Submitted code
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(selectedSubmission.code)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#2d435e] bg-[#0a111c] px-2.5 py-1 font-mono text-xs font-medium text-[#e2e8f0] transition-colors duration-150 ease-out hover:border-accent [[data-nexcode-theme='light']_&]:border-[#cbd5e1] [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:text-[#0f172a]"
                  >
                    {copiedCode ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-success"
                          aria-hidden="true"
                        />
                        <span className="text-success">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 text-text-muted"
                          aria-hidden="true"
                        />
                        <span>Copy code</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="overflow-x-auto p-4">
                  <pre
                    style={{ fontVariantLigatures: 'none' }}
                    className="m-0 font-mono text-[13px] leading-[1.65] text-[#e2e8f0] [[data-nexcode-theme='light']_&]:text-[#1e293b]"
                  >
                    <code style={{ fontVariantLigatures: 'none' }}>
                      {selectedSubmission.code}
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

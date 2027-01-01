import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowRight,
  Check,
  CircleNotch,
  Code,
  Copy,
  MagnifyingGlass,
  Tray,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import axiosClient from '../../utils/axiosClient';
import { formatMemory, formatRuntime } from '../../utils/formatMetrics';
import { normalizeTags } from '../../utils/problemTags';
import TopicIcon from '../../utils/topicIcons';
import DifficultyBadge from '../common/DifficultyBadge';

function getStatusMeta(status) {
  const normalized = String(status || '').trim().toLowerCase();
  switch (normalized) {
    case 'accepted':
      return { label: 'Accepted', colorVar: 'var(--lp-success)' };
    case 'wrong':
    case 'wrong answer':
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

function formatRelativeTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function toUtcIsoDate(dateString) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function ProfileActivityFeed({
  recentSubmissions = [],
  solvedProblems = [],
  selectedDate,
  onClearDate,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
}) {
  const [activeTab, setActiveTab] = useState('submissions');
  const [solvedSearch, setSolvedSearch] = useState('');
  const [selectedSub, setSelectedSub] = useState(null);
  const [loadingCode, setLoadingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);
  const codeCacheRef = useRef(new Map());
  const codeAbortRef = useRef(null);
  const activeSubIdRef = useRef(null);

  const closeModal = () => {
    codeAbortRef.current?.abort();
    codeAbortRef.current = null;
    activeSubIdRef.current = null;
    setSelectedSub(null);
    setLoadingCode(false);
    setCodeError('');
  };

  const loadSubmissionCode = async (sub) => {
    if (!sub?._id) return;
    codeAbortRef.current?.abort();
    activeSubIdRef.current = sub._id;

    const cached = codeCacheRef.current.get(sub._id);
    if (cached) {
      setLoadingCode(false);
      setCodeError('');
      setSelectedSub((prev) =>
        prev && prev._id === sub._id ? { ...prev, ...cached } : prev,
      );
      return;
    }

    if (typeof sub.code === 'string' && sub.code.length > 0) {
      const entry = {
        code: sub.code,
        errorMessage: sub.errorMessage || '',
      };
      codeCacheRef.current.set(sub._id, entry);
      setLoadingCode(false);
      setCodeError('');
      return;
    }

    const controller = new AbortController();
    codeAbortRef.current = controller;
    setLoadingCode(true);
    setCodeError('');

    try {
      const { data } = await axiosClient.get(`/submission/${sub._id}/code`, {
        signal: controller.signal,
      });
      if (controller.signal.aborted || activeSubIdRef.current !== sub._id) {
        return;
      }
      const entry = {
        code: data?.code ?? '',
        errorMessage: data?.errorMessage ?? sub.errorMessage ?? '',
      };
      codeCacheRef.current.set(sub._id, entry);
      setSelectedSub((prev) =>
        prev && prev._id === sub._id ? { ...prev, ...entry } : prev,
      );
    } catch (err) {
      if (
        err?.code === 'ERR_CANCELED' ||
        err?.name === 'CanceledError' ||
        controller.signal.aborted
      ) {
        return;
      }
      if (activeSubIdRef.current === sub._id) {
        setCodeError(
          err.response?.data?.message || 'Unable to load submitted code.',
        );
      }
    } finally {
      if (!controller.signal.aborted && activeSubIdRef.current === sub._id) {
        setLoadingCode(false);
      }
    }
  };

  useEffect(() => {
    if (!selectedSub) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        codeAbortRef.current?.abort();
        activeSubIdRef.current = null;
        setSelectedSub(null);
        setLoadingCode(false);
        setCodeError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedSub]);

  useEffect(() => {
    return () => {
      codeAbortRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filteredSubmissions = useMemo(() => {
    const list = Array.isArray(recentSubmissions) ? recentSubmissions : [];
    if (!selectedDate) return list;
    return list.filter((sub) => toUtcIsoDate(sub.createdAt) === selectedDate);
  }, [recentSubmissions, selectedDate]);

  const filteredSolved = useMemo(() => {
    const list = Array.isArray(solvedProblems) ? solvedProblems : [];
    const q = solvedSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => {
      const titleMatch = String(p.title || '')
        .toLowerCase()
        .includes(q);
      const tagMatch = normalizeTags(p.tags).some((tag) =>
        tag.toLowerCase().includes(q),
      );
      return titleMatch || tagMatch;
    });
  }, [solvedProblems, solvedSearch]);

  const handleCopyCode = async (codeText) => {
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText);
      setCopiedCode(true);
      toast.success('Code copied to clipboard');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  return (
    <section className="profile-card overflow-hidden rounded-[14px]">
      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-5">
        <div
          role="tablist"
          aria-label="Profile activity sections"
          className="flex items-center gap-2"
        >
          {[
            {
              id: 'submissions',
              label: 'Recent Submissions',
              count: filteredSubmissions.length,
            },
            {
              id: 'solved',
              label: 'Solved Problems',
              count: filteredSolved.length,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex h-12 cursor-pointer items-center gap-2 px-3 font-sans text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--lp-text)]'
                    : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--lp-text-secondary)]">
                  {tab.count}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="profile-feed-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-2 bottom-0 left-2 h-[2px] rounded-full bg-[var(--lp-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'submissions' && selectedDate && (
          <button
            type="button"
            onClick={onClearDate}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 py-1 font-sans text-xs text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
          >
            <span>Filtered: {selectedDate}</span>
            <X size={13} weight="bold" className="text-[var(--lp-text-muted)]" />
          </button>
        )}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {activeTab === 'submissions' ? (
          filteredSubmissions.length === 0 ? (
            <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-8 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-muted)]">
                <Tray size={20} weight="duotone" aria-hidden="true" />
              </div>
              <h3 className="mt-3.5 font-display text-[17px] font-semibold text-[var(--lp-text)]">
                {selectedDate
                  ? `No submissions on ${selectedDate}`
                  : 'No submissions yet'}
              </h3>
              <p className="mt-1 font-sans text-[13.5px] text-[var(--lp-text-secondary)]">
                {selectedDate
                  ? 'Clear the date filter to view your full submission history.'
                  : 'Pick a problem, run your solution, and submit it to start tracking progress.'}
              </p>
              <div className="mt-4">
                {selectedDate ? (
                  <button
                    type="button"
                    onClick={onClearDate}
                    className="inline-flex h-9 cursor-pointer items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                  >
                    Clear date filter
                  </button>
                ) : (
                  <Link
                    to="/problems"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] hover:opacity-90"
                  >
                    <span>Solve your first problem</span>
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
            <div className="divide-y divide-[var(--lp-border)] overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)]">
              {filteredSubmissions.map((sub) => {
                const problemObj =
                  sub.problem && typeof sub.problem === 'object'
                    ? sub.problem
                    : sub.problemId && typeof sub.problemId === 'object'
                      ? sub.problemId
                      : null;
                const problemId = problemObj?._id || (typeof sub.problemId === 'string' ? sub.problemId : null);
                const problemTitle = problemObj?.title || 'Deleted Problem';

                return (
                  <div
                    key={sub._id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-[var(--lp-surface-elevated)]/55 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={sub.status} />
                        {problemId ? (
                          <Link
                            to={`/problem/${problemId}`}
                            className="truncate font-sans text-[14px] font-medium text-[var(--lp-text)] hover:underline"
                          >
                            {problemTitle}
                          </Link>
                        ) : (
                          <span className="truncate font-sans text-[14px] font-medium text-[var(--lp-text)]">
                            {problemTitle}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] tabular-nums text-[var(--lp-text-secondary)]">
                        <span className="rounded-[5px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-[11px] font-medium">
                          {formatLanguage(sub.language)}
                        </span>
                        <span>{formatRuntime(sub.runtime)}</span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--lp-text-muted)]"
                        >
                          &middot;
                        </span>
                        <span>{formatMemory(sub.memory)}</span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--lp-text-muted)]"
                        >
                          &middot;
                        </span>
                        <span className="font-sans text-[var(--lp-text-muted)]">
                          {formatRelativeTime(sub.createdAt)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCopiedCode(false);
                        const cached = codeCacheRef.current.get(sub._id);
                        setSelectedSub({
                          ...sub,
                          ...(cached || {}),
                          resolvedTitle: problemTitle,
                        });
                        loadSubmissionCode(sub);
                      }}
                      className="inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium whitespace-nowrap text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                    >
                      <Code
                        size={15}
                        weight="duotone"
                        className="text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span>View Code</span>
                    </button>
                  </div>
                );
              })}
            </div>
            {hasMore && onLoadMore ? (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <CircleNotch
                        size={14}
                        weight="bold"
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      <span>Loading activity...</span>
                    </>
                  ) : (
                    <>
                      <ArrowDown size={14} weight="duotone" aria-hidden="true" />
                      <span>Load more activity</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              filteredSubmissions.length > 0 &&
              !selectedDate && (
                <p className="mt-4 text-center font-mono text-[11px] text-[var(--lp-text-muted)]">
                  All activity loaded
                </p>
              )
            )}
            </>
          )
        ) : (
          <div className="space-y-4">
            <div className="relative max-w-sm">
              <MagnifyingGlass
                size={15}
                weight="duotone"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--lp-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={solvedSearch}
                onChange={(e) => setSolvedSearch(e.target.value)}
                placeholder="Search solved problems..."
                aria-label="Search solved problems"
                className="h-9 w-full rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] pr-8 pl-9 font-sans text-xs text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:border-[var(--lp-accent)] focus:outline-none"
              />
              {solvedSearch && (
                <button
                  type="button"
                  onClick={() => setSolvedSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                >
                  <X size={13} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>

            {filteredSolved.length === 0 ? (
              <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-8 text-center">
                <p className="font-sans text-sm text-[var(--lp-text-secondary)]">
                  {solvedSearch
                    ? 'No solved problems match your search.'
                    : 'You have not solved any problems yet.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--lp-border)] overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)]">
                {filteredSolved.map((problem) => {
                  const tags = normalizeTags(problem.tags);
                  return (
                    <div
                      key={problem._id}
                      className="flex flex-col gap-3 p-4 transition-colors hover:bg-[var(--lp-surface-elevated)]/55 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/problem/${problem._id}`}
                          className="font-sans text-[14.5px] font-medium text-[var(--lp-text)] hover:underline"
                        >
                          {problem.title}
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <DifficultyBadge difficulty={problem.difficulty} />
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                            >
                              <TopicIcon tag={tag} size={12} />
                              <span>{tag}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        to={`/problem/${problem._id}`}
                        className="inline-flex h-8 w-fit shrink-0 items-center gap-1 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium whitespace-nowrap text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                      >
                        <span>Open</span>
                        <ArrowRight size={14} weight="bold" aria-hidden="true" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* View Code Modal (portaled to document.body to escape stacking contexts) */}
      {selectedSub &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-sub-modal-title"
            className="nexcode-profile-page fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px] sm:p-6"
            onClick={closeModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-2xl"
            >
              {/* Pinned Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--lp-border)] px-5 py-4">
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <h3
                    id="profile-sub-modal-title"
                    className="truncate font-display text-[17px] font-semibold text-[var(--lp-text)]"
                  >
                    {selectedSub.resolvedTitle} &middot;{' '}
                    {formatLanguage(selectedSub.language)}
                  </h3>
                  <StatusPill status={selectedSub.status} />
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={
                      loadingCode || Boolean(codeError) || !selectedSub.code
                    }
                    onClick={() => handleCopyCode(selectedSub.code)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {copiedCode ? (
                      <>
                        <Check
                          size={14}
                          weight="bold"
                          className="text-[var(--lp-success)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--lp-success)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          size={14}
                          weight="duotone"
                          className="text-[var(--lp-text-muted)]"
                          aria-hidden="true"
                        />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close submission modal"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]"
                  >
                    <X size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Pinned Metadata Strip */}
              <div className="flex shrink-0 flex-wrap items-center gap-4 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-5 py-2.5 font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
                <span>
                  Runtime:{' '}
                  <strong className="font-medium text-[var(--lp-text)]">
                    {formatRuntime(selectedSub.runtime)}
                  </strong>
                </span>
                <span>
                  Memory:{' '}
                  <strong className="font-medium text-[var(--lp-text)]">
                    {formatMemory(selectedSub.memory)}
                  </strong>
                </span>
                <span className="ml-auto font-sans">
                  {formatRelativeTime(selectedSub.createdAt)}
                </span>
              </div>

              {/* Scrollable Code Container */}
              <div className="ws-scroll min-h-0 flex-1 overflow-auto p-4 sm:p-5">
                {selectedSub.errorMessage && (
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
                    {selectedSub.errorMessage}
                  </div>
                )}

                {loadingCode ? (
                  <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-5">
                    <div className="mb-4 flex items-center gap-2 font-mono text-xs text-[var(--lp-text-secondary)]">
                      <CircleNotch
                        size={15}
                        weight="bold"
                        className="animate-spin text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span>Loading submitted code...</span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="nx-skeleton h-3.5 w-3/4 rounded" />
                      <div className="nx-skeleton h-3.5 w-1/2 rounded" />
                      <div className="nx-skeleton h-3.5 w-2/3 rounded" />
                    </div>
                  </div>
                ) : codeError ? (
                  <div className="flex flex-col items-start gap-3 rounded-[10px] border border-[var(--lp-danger)]/35 bg-[var(--lp-danger)]/10 p-4 text-xs text-[var(--lp-danger)]">
                    <div className="flex items-center gap-2">
                      <WarningCircle
                        size={16}
                        weight="duotone"
                        aria-hidden="true"
                      />
                      <span>{codeError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadSubmissionCode(selectedSub)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-danger)]/35 bg-[var(--lp-surface)] px-3 py-1.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                    >
                      <ArrowCounterClockwise
                        size={13}
                        weight="duotone"
                        aria-hidden="true"
                      />
                      <span>Retry</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)]">
                    <div className="ws-scroll overflow-x-auto py-3.5">
                      <pre className="m-0 font-mono text-[13px] leading-[1.65] text-[var(--lp-text)]">
                        <code>
                          {String(selectedSub.code || '')
                            .split('\n')
                            .map((line, i) => (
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
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

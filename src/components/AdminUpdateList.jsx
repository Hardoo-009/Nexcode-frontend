import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  Inbox,
  Pencil,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import AdminShell from './admin/AdminShell';
import Skeleton from './landing/Skeleton';
import DifficultyBadge from './problems/DifficultyBadge';
import axiosClient from '../utils/axiosClient';
import { normalizeTags } from '../utils/problemTags';

const SKELETON_ROWS = [1, 2, 3, 4, 5];

export default function AdminUpdateList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(Array.isArray(data?.getProblem) ? data.getProblem : []);
    } catch (err) {
      setError('Failed to fetch problems.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        if (!cancelled) {
          setProblems(Array.isArray(data?.getProblem) ? data.getProblem : []);
          setError(null);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Failed to fetch problems.');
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
  }, []);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return problems;
    return problems.filter((problem) => {
      const titleMatch = String(problem.title || '')
        .toLowerCase()
        .includes(q);
      const tagMatch = normalizeTags(problem.tags).some((tag) =>
        tag.toLowerCase().includes(q),
      );
      return titleMatch || tagMatch;
    });
  }, [problems, searchQuery]);

  return (
    <AdminShell
      backTo="/admin"
      backLabel="Admin Panel"
      breadcrumb="Update Problems"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[30px]">
            Update Problems
          </h1>
          <p className="mt-1 font-sans text-[14px] text-[var(--lp-text-secondary)]">
            Select a problem to edit its description, test cases, or reference
            solutions.
          </p>
        </div>

        {!loading && !error && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 font-mono text-xs tabular-nums text-[var(--lp-text)]">
            {filteredProblems.length}
            <span className="font-sans text-[var(--lp-text-secondary)]">
              {filteredProblems.length === 1 ? 'problem' : 'problems'}
            </span>
          </span>
        )}
      </div>

      {/* Search Bar */}
      <div className="mb-5">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--lp-text-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search problems by title or tag..."
            aria-label="Search problems by title or tag"
            className="h-10 w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] pr-9 pl-10 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors focus:border-[var(--lp-accent)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[5px] text-[var(--lp-text-muted)] hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading problems"
          className="admin-card overflow-hidden rounded-[12px]"
        >
          <div className="divide-y divide-[var(--lp-border)]">
            {SKELETON_ROWS.map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-6" />
                  <Skeleton className="h-4 w-44" />
                </div>
                <Skeleton className="h-5 w-16 rounded-[6px]" />
                <Skeleton className="hidden h-5 w-24 rounded-[6px] sm:block" />
                <Skeleton className="h-8 w-20 rounded-[7px]" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="admin-card rounded-[12px] p-8 text-center"
        >
          <div
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface-input))',
              borderColor:
                'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
              color: 'var(--lp-danger)',
            }}
          >
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 font-sans text-sm font-medium text-[var(--lp-text)]">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchProblems}
            className="mt-4 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      ) : filteredProblems.length === 0 ? (
        <div className="admin-card rounded-[12px] p-10 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-muted)]">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 font-display text-[17px] font-semibold text-[var(--lp-text)]">
            {searchQuery ? 'No matching problems' : 'No problems found'}
          </h2>
          <p className="mt-1 font-sans text-[13.5px] text-[var(--lp-text-secondary)]">
            {searchQuery
              ? 'Try clearing your search or searching by another tag.'
              : 'Create a problem first to edit it here.'}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< 768px) */}
          <div className="admin-card divide-y divide-[var(--lp-border)] overflow-hidden rounded-[12px] md:hidden">
            {filteredProblems.map((problem, index) => {
              const tags = normalizeTags(problem.tags);
              return (
                <div key={problem._id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
                        #{String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="mt-0.5 font-sans text-[15px] font-medium text-[var(--lp-text)]">
                        {problem.title}
                      </h2>
                    </div>

                    <Link
                      to={`/admin/update/${problem._id}`}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] bg-[var(--lp-accent)] px-3 font-sans text-xs font-semibold whitespace-nowrap text-[var(--lp-accent-fg)] transition-opacity hover:opacity-90"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <DifficultyBadge difficulty={problem.difficulty} />
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[6px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="admin-card hidden overflow-hidden rounded-[12px] md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="h-10 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                  <th scope="col" className="w-14 px-5">
                    #
                  </th>
                  <th scope="col" className="px-4">
                    Title
                  </th>
                  <th scope="col" className="w-36 px-4">
                    Difficulty
                  </th>
                  <th scope="col" className="px-4">
                    Tags
                  </th>
                  <th scope="col" className="w-32 px-5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--lp-border)]">
                {filteredProblems.map((problem, index) => {
                  const tags = normalizeTags(problem.tags);
                  return (
                    <tr
                      key={problem._id}
                      className="transition-colors duration-150 hover:bg-[var(--lp-surface-elevated)]/65"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
                        {String(index + 1).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-3.5 font-sans text-[14px] font-medium text-[var(--lp-text)]">
                        {problem.title}
                      </td>
                      <td className="px-4 py-3.5">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-[6px] bg-[var(--lp-surface-tag)] px-2 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/admin/update/${problem._id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-[var(--lp-accent)] px-3 font-sans text-xs font-semibold whitespace-nowrap text-[var(--lp-accent-fg)] transition-opacity hover:opacity-90"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminShell>
  );
}

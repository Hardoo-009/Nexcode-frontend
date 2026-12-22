import { Check } from 'lucide-react';
import { Link } from 'react-router';
import { normalizeTags } from '../../utils/problemFilters';
import DifficultyBadge from './DifficultyBadge';

export default function ProblemCardList({
  problems,
  solvedIdSet,
  activeTag = 'all',
  onTagClick,
}) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {problems.map((problem, idx) => {
        const isSolved = solvedIdSet.has(String(problem._id));
        const tagList = normalizeTags(problem.tags);
        const rowNumber = String(idx + 1).padStart(2, '0');

        return (
          <li key={problem._id} className="lp-card rounded-[12px] p-4">
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/problem/${problem._id}`}
                className="min-w-0 font-sans text-[15px] font-medium leading-[1.4] text-[var(--lp-text)] transition-colors duration-150 ease-out hover:text-[var(--lp-accent)]"
              >
                <span className="mr-2 font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
                  {rowNumber}
                </span>
                {problem.title}
              </Link>

              <div className="shrink-0">
                {isSolved ? (
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--lp-success) 16%, transparent)',
                      color: 'var(--lp-success)',
                    }}
                  >
                    <Check
                      className="h-3.5 w-3.5"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className="sr-only">Solved</span>
                  </span>
                ) : (
                  <span className="inline-flex h-5 w-5 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-[var(--lp-border-hover)]"
                    />
                    <span className="sr-only">Not solved</span>
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <DifficultyBadge difficulty={problem.difficulty} />
              {tagList.map((tag) => {
                const isTagActive = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick?.(isTagActive ? 'all' : tag)}
                    className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-sans text-[11.5px] font-medium transition-colors duration-150 ${
                      isTagActive
                        ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                        : 'bg-[var(--lp-surface-tag)] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

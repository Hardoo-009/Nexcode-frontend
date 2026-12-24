import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';
import { Link, useNavigate } from 'react-router';
import { normalizeTags } from '../../utils/problemFilters';
import TopicIcon from '../../utils/topicIcons';
import DifficultyBadge from '../common/DifficultyBadge';

export default function ProblemTable({
  problems,
  solvedIdSet,
  activeTag = 'all',
  onTagClick,
}) {
  const navigate = useNavigate();

  return (
    <div className="lp-card relative hidden overflow-hidden rounded-[12px] md:block">
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="h-11 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] font-sans text-xs font-medium uppercase tracking-[0.05em] text-[var(--lp-text-secondary)]">
            <th scope="col" className="w-12 px-4">
              #
            </th>
            <th scope="col" className="w-14 px-2">
              Status
            </th>
            <th scope="col" className="px-4">
              Title
            </th>
            <th scope="col" className="w-28 px-3">
              Difficulty
            </th>
            <th scope="col" className="hidden w-48 px-3 lg:table-cell xl:w-56">
              Tags
            </th>
            <th scope="col" className="w-24 px-4 text-right">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--lp-border)]">
          <AnimatePresence initial={false}>
            {problems.map((problem, idx) => {
              const isSolved = solvedIdSet.has(String(problem._id));
              const tagList = normalizeTags(problem.tags);
              const rowNumber = String(idx + 1).padStart(2, '0');

              return (
                <motion.tr
                  key={problem._id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.18,
                    delay: Math.min(idx * 0.02, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => navigate(`/problem/${problem._id}`)}
                  className="group relative cursor-pointer transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)]/75"
                >
                  <td className="relative px-4 py-3.5 align-middle font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-r-full bg-[var(--lp-accent)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                    />
                    {rowNumber}
                  </td>

                  <td className="px-2 py-3.5 align-middle">
                    {isSolved ? (
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center"
                        style={{ color: 'var(--lp-success)' }}
                      >
                        <CheckCircle
                          size={18}
                          weight="duotone"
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
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex min-w-0 items-center gap-2">
                      <Link
                        to={`/problem/${problem._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="truncate font-sans text-[14.5px] font-medium leading-[1.4] text-[var(--lp-text)] transition-[color,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-[var(--lp-accent)]"
                      >
                        {problem.title}
                      </Link>
                    </div>

                    {tagList.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 lg:hidden">
                        {tagList.map((tag) => {
                          const isTagActive = activeTag === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onTagClick?.(isTagActive ? 'all' : tag);
                              }}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 font-sans text-[11.5px] font-medium transition-colors duration-150 ${
                                isTagActive
                                  ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                                  : 'bg-[var(--lp-surface-tag)] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                              }`}
                            >
                              <TopicIcon tag={tag} size={12} />
                              <span>{tag}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3.5 align-middle">
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </td>

                  <td className="hidden px-3 py-3.5 align-middle lg:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {tagList.map((tag) => {
                        const isTagActive = activeTag === tag;
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onTagClick?.(isTagActive ? 'all' : tag);
                            }}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 font-sans text-[11.5px] font-medium transition-colors duration-150 ${
                              isTagActive
                                ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                                : 'bg-[var(--lp-surface-tag)] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                            }`}
                          >
                            <TopicIcon tag={tag} size={12} />
                            <span>{tag}</span>
                          </button>
                        );
                      })}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-right align-middle">
                    <span className="inline-flex -translate-x-1 items-center gap-1 font-sans text-xs font-medium text-[var(--lp-accent)] opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100">
                      <span>{isSolved ? 'Review' : 'Solve'}</span>
                      <ArrowRight size={14} weight="duotone" aria-hidden="true" />
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

import { CheckCircle2, Circle } from 'lucide-react';
import { Link } from 'react-router';
import DifficultyBadge from './DifficultyBadge';

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim()).filter(Boolean);
  }
  return String(tags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

export default function ProblemTable({ problems, solvedIdSet }) {
  return (
    <div className="nexcode-card-highlight hidden overflow-hidden rounded-[8px] border border-border bg-surface md:block">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="h-10 border-b border-border bg-surface-elevated">
            <th
              scope="col"
              className="w-16 px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted lg:w-20"
            >
              Status
            </th>
            <th
              scope="col"
              className="px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted"
            >
              <span className="lg:hidden">Problem</span>
              <span className="hidden lg:inline">Title</span>
            </th>
            <th
              scope="col"
              className="w-32 px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted lg:w-36"
            >
              Difficulty
            </th>
            <th
              scope="col"
              className="hidden w-56 px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted lg:table-cell"
            >
              Tags
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {problems.map((problem) => {
            const isSolved = solvedIdSet.has(problem._id);
            const tagList = normalizeTags(problem.tags);

            return (
              <tr
                key={problem._id}
                className="transition-colors duration-150 ease-out hover:bg-surface-elevated"
              >
                <td className="px-4 py-3.5 align-middle">
                  {isSolved ? (
                    <span className="inline-flex items-center">
                      <CheckCircle2
                        className="h-4 w-4 text-success"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Solved</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center">
                      <Circle
                        className="h-[15px] w-[15px] text-border-hover"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Not solved</span>
                    </span>
                  )}
                </td>

                <td className="px-4 py-3.5 align-middle">
                  <Link
                    to={`/problem/${problem._id}`}
                    className="font-sans text-[15px] font-medium leading-[1.4] text-text transition-colors duration-150 ease-out hover:text-accent"
                  >
                    {problem.title}
                  </Link>

                  {tagList.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 lg:hidden">
                      {tagList.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[4px] border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </td>

                <td className="px-4 py-3.5 align-middle">
                  <DifficultyBadge difficulty={problem.difficulty} />
                </td>

                <td className="hidden px-4 py-3.5 align-middle lg:table-cell">
                  <div className="flex flex-wrap gap-1.5">
                    {tagList.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[4px] border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

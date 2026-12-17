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

export default function ProblemCardList({ problems, solvedIdSet }) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {problems.map((problem) => {
        const isSolved = solvedIdSet.has(problem._id);
        const tagList = normalizeTags(problem.tags);

        return (
          <li
            key={problem._id}
            className="nexcode-card-highlight rounded-[8px] border border-border bg-surface p-4 transition-colors duration-150 ease-out hover:border-border-hover"
          >
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/problem/${problem._id}`}
                className="min-w-0 font-sans text-[15px] font-medium leading-[1.4] text-text transition-colors duration-150 ease-out hover:text-accent"
              >
                {problem.title}
              </Link>

              <div className="shrink-0">
                {isSolved ? (
                  <span className="inline-flex items-center gap-1 rounded-[4px] border border-success/25 bg-success/12 px-2 py-0.5 font-mono text-xs font-medium text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Solved</span>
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
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={problem.difficulty} />
              {tagList.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[4px] border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

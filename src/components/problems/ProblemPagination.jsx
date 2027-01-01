import { CaretLeft, CaretRight } from '@phosphor-icons/react';

function buildPageRange(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);

  return pages;
}

export default function ProblemPagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalItems <= 0) return null;

  const {
    currentPage = 1,
    limit = 10,
    totalItems = 0,
    totalPages = 1,
    hasNextPage = false,
    hasPrevPage = false,
  } = pagination;

  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, totalItems);
  const pageItems = buildPageRange(currentPage, totalPages);

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-[11px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-3 sm:flex-row">
      <p className="font-mono text-xs tabular-nums text-[var(--lp-text-secondary)]">
        Showing{' '}
        <span className="font-semibold text-[var(--lp-text)]">
          {startItem}–{endItem}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-[var(--lp-text)]">
          {totalItems}
        </span>{' '}
        {totalItems === 1 ? 'problem' : 'problems'}
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Problems pagination"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={!hasPrevPage}
            onClick={() => onPageChange(currentPage - 1)}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CaretLeft size={13} weight="duotone" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {pageItems.map((item) => {
              if (typeof item === 'string') {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="px-1.5 font-mono text-xs text-[var(--lp-text-muted)]"
                  >
                    ...
                  </span>
                );
              }
              const active = item === currentPage;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[7px] border px-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-[var(--lp-accent)] bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                      : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() => onPageChange(currentPage + 1)}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <CaretRight size={13} weight="duotone" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}

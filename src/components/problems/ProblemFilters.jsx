import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowCounterClockwise,
  BracketsSquare,
  CaretDown,
  CircleNotch,
  Graph,
  GridFour,
  LinkSimple,
  MagnifyingGlass,
  Shuffle,
  Stack,
  X,
} from '@phosphor-icons/react';

const TAG_OPTIONS = [
  { id: 'all', label: 'All', icon: Stack },
  { id: 'array', label: 'Array', icon: BracketsSquare },
  { id: 'linkedlist', label: 'Linked List', icon: LinkSimple },
  { id: 'graph', label: 'Graph', icon: Graph },
  { id: 'dp', label: 'DP', icon: GridFour },
];

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'solved', label: 'Solved' },
  { id: 'unsolved', label: 'Unsolved' },
];

export default function ProblemFilters({
  filters,
  searchQuery,
  onFilterChange,
  onSearchChange,
  onReset,
  hasActiveFilters,
  filteredCount,
  totalCount,
  onPickRandom,
  canPickRandom = false,
  pickingRandom = false,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        document.activeElement?.isContentEditable;
      if (isEditable) return;

      event.preventDefault();
      searchRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      if (searchQuery) {
        onSearchChange('');
      }
      searchRef.current?.blur();
    }
  };

  return (
    <div className="mb-6 border-b border-[var(--lp-border)] pb-5">
      {/* Row 1: Search + Status + Difficulty + Pick Random */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input with '/' shortcut */}
        <div className="relative w-full lg:max-w-[340px]">
          <MagnifyingGlass
            size={15}
            weight="duotone"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--lp-text-muted)]"
          />
          <input
            ref={searchRef}
            id="filter-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search problems by title..."
            aria-label="Search problems by title"
            className={`h-10 w-full rounded-[9px] border bg-[var(--lp-surface-input)] pr-14 pl-9 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors duration-150 focus:border-[var(--lp-accent)] focus:outline-none ${
              searchQuery.trim()
                ? 'border-[var(--lp-accent)]'
                : 'border-[var(--lp-border)] hover:border-[var(--lp-border-hover)]'
            }`}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] text-[var(--lp-text-muted)] transition-colors duration-150 hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)]"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-2.5 inline-flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-1.5 font-mono text-[10px] text-[var(--lp-text-muted)]"
            >
              /
            </kbd>
          )}
        </div>

        {/* Status Segmented Pill + Difficulty Select + Pick Random */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter by solved status"
            className="inline-flex items-center rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-0.5 font-sans text-[13px]"
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = filters.status === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onFilterChange('status', opt.id)}
                  aria-pressed={active}
                  className={`relative cursor-pointer rounded-[7px] px-3 py-1.5 font-medium transition-colors duration-150 ${
                    active
                      ? 'text-[var(--lp-text)]'
                      : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="problems-status-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Difficulty Dropdown (Vertically Centered Chevron, No Dot) */}
          <div className="relative flex items-center">
            <select
              id="filter-difficulty"
              aria-label="Filter by difficulty"
              value={filters.difficulty}
              onChange={(e) => onFilterChange('difficulty', e.target.value)}
              className={`h-10 cursor-pointer appearance-none rounded-[9px] border bg-[var(--lp-surface-input)] pr-9 pl-3.5 font-sans text-[13px] font-medium text-[var(--lp-text)] transition-colors duration-150 focus:border-[var(--lp-accent)] focus:outline-none ${
                filters.difficulty !== 'all'
                  ? 'border-[var(--lp-accent)]'
                  : 'border-[var(--lp-border)] hover:border-[var(--lp-border-hover)]'
              }`}
            >
              <option value="all">All difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
              <CaretDown
                size={15}
                weight="duotone"
                aria-hidden="true"
                className="text-[var(--lp-text-secondary)]"
              />
            </span>
          </div>

          {/* Pick Random Unsolved Problem */}
          <button
            type="button"
            onClick={onPickRandom}
            disabled={!canPickRandom || pickingRandom}
            title={
              canPickRandom
                ? 'Open a random unsolved problem'
                : 'No unsolved problems available'
            }
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--lp-border)] bg-transparent px-3 font-sans text-[13px] font-medium text-[var(--lp-text-secondary)] transition-colors duration-150 hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {pickingRandom ? (
              <CircleNotch
                size={15}
                weight="bold"
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Shuffle size={15} weight="duotone" aria-hidden="true" />
            )}
            <span>Pick random</span>
          </button>
        </div>
      </div>

      {/* Row 2: Icon Topic Filter Pills + Showing Count + Reset */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter by topic tag"
          className="flex flex-wrap items-center gap-1.5"
        >
          {TAG_OPTIONS.map((tag) => {
            const Icon = tag.icon;
            const active = filters.tag === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onFilterChange('tag', tag.id)}
                aria-pressed={active}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-sans text-[13px] font-medium transition-colors duration-150 ${
                  active
                    ? 'border-transparent text-[var(--lp-accent-fg)]'
                    : 'border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="problems-topic-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-full bg-[var(--lp-accent)]"
                  />
                )}
                <Icon
                  size={14}
                  weight="duotone"
                  aria-hidden="true"
                  className="relative z-10 shrink-0"
                />
                <span className="relative z-10 whitespace-nowrap">
                  {tag.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="font-sans text-[13px] text-[var(--lp-text-secondary)]">
            Showing{' '}
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--lp-text)]">
              {filteredCount}
            </span>{' '}
            of{' '}
            <span className="font-mono text-xs tabular-nums">{totalCount}</span>
          </span>

          <AnimatePresence initial={false}>
            {hasActiveFilters && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.15 }}
                onClick={onReset}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
              >
                <ArrowCounterClockwise size={13} weight="duotone" aria-hidden="true" />
                <span>Reset filters</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

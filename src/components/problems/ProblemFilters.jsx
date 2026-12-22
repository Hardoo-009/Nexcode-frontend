import { ChevronDown, RotateCcw, Search, X } from 'lucide-react';
import Button from '../landing/Button';

export default function ProblemFilters({
  filters,
  searchQuery,
  onFilterChange,
  onSearchChange,
  onReset,
  hasActiveFilters,
}) {
  const selectBase =
    "h-11 w-full appearance-none rounded-[6px] border bg-surface pr-9 pl-3 text-sm text-text transition-colors duration-150 ease-out focus:border-accent cursor-pointer [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_2px_rgba(15,23,42,0.05)]";

  const optionClasses = 'bg-surface text-text';

  return (
    <div className="pb-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        {/* Search by title (client-side over fetched problems) */}
        <div className="w-full lg:max-w-[320px] lg:flex-1">
          <label
            htmlFor="filter-search"
            className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
          >
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-[15px] w-[15px] -translate-y-1/2 text-text-muted"
            />
            <input
              id="filter-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search problems by title..."
              className={`h-11 w-full rounded-[6px] border bg-surface pr-9 pl-9 text-sm text-text placeholder:text-text-subtle transition-colors duration-150 ease-out focus:border-accent [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_2px_rgba(15,23,42,0.05)] ${
                searchQuery.trim()
                  ? 'border-accent/60'
                  : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Selects Grid: 2-col on mobile, 3-col on tablet, inline on desktop */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:flex lg:items-end">
          {/* Status */}
          <div className="lg:min-w-[160px]">
            <label
              htmlFor="filter-status"
              className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="filter-status"
                value={filters.status}
                onChange={(e) => onFilterChange('status', e.target.value)}
                className={`${selectBase} ${
                  filters.status !== 'all'
                    ? 'border-accent/60'
                    : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
                }`}
              >
                <option value="all" className={optionClasses}>
                  All problems
                </option>
                <option value="solved" className={optionClasses}>
                  Solved problems
                </option>
                <option value="unsolved" className={optionClasses}>
                  Unsolved problems
                </option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted"
              />
            </div>
          </div>

          {/* Difficulty */}
          <div className="lg:min-w-[160px]">
            <label
              htmlFor="filter-difficulty"
              className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
            >
              Difficulty
            </label>
            <div className="relative">
              <select
                id="filter-difficulty"
                value={filters.difficulty}
                onChange={(e) => onFilterChange('difficulty', e.target.value)}
                className={`${selectBase} ${
                  filters.difficulty !== 'all'
                    ? 'border-accent/60'
                    : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
                }`}
              >
                <option value="all" className={optionClasses}>
                  All difficulties
                </option>
                <option value="easy" className={optionClasses}>
                  Easy
                </option>
                <option value="medium" className={optionClasses}>
                  Medium
                </option>
                <option value="hard" className={optionClasses}>
                  Hard
                </option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted"
              />
            </div>
          </div>

          {/* Tag */}
          <div className="col-span-2 md:col-span-1 lg:min-w-[160px]">
            <label
              htmlFor="filter-tag"
              className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted"
            >
              Tag
            </label>
            <div className="relative">
              <select
                id="filter-tag"
                value={filters.tag}
                onChange={(e) => onFilterChange('tag', e.target.value)}
                className={`${selectBase} ${
                  filters.tag !== 'all'
                    ? 'border-accent/60'
                    : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
                }`}
              >
                <option value="all" className={optionClasses}>
                  All tags
                </option>
                <option value="array" className={optionClasses}>
                  Array
                </option>
                <option value="linkedlist" className={optionClasses}>
                  Linked List
                </option>
                <option value="graph" className={optionClasses}>
                  Graph
                </option>
                <option value="dp" className={optionClasses}>
                  DP
                </option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted"
              />
            </div>
          </div>
        </div>

        {/* Reset Filters */}
        {hasActiveFilters && (
          <div className="lg:ml-auto">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onReset}
              className="h-11 w-full lg:w-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

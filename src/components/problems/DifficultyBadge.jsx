const DIFFICULTY_STYLES = {
  easy: {
    colorVar: 'var(--lp-success, var(--color-success))',
    bars: 1,
  },
  medium: {
    colorVar: 'var(--lp-warning, var(--color-warning))',
    bars: 2,
  },
  hard: {
    colorVar: 'var(--lp-danger, var(--color-danger))',
    bars: 3,
  },
};

export default function DifficultyBadge({ difficulty }) {
  const normalized = String(difficulty || '').trim().toLowerCase();
  const config = DIFFICULTY_STYLES[normalized] || {
    colorVar: 'var(--lp-text-muted, var(--color-text-muted))',
    bars: 0,
  };

  return (
    <span
      style={{
        backgroundColor: `color-mix(in srgb, ${config.colorVar} 11%, transparent)`,
        color: config.colorVar,
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 font-sans text-xs font-medium leading-[1.4] whitespace-nowrap"
    >
      {config.bars > 0 && (
        <span aria-hidden="true" className="inline-flex items-end gap-[2px]">
          <span
            className={`h-1.5 w-[2px] rounded-[1px] bg-current ${
              config.bars >= 1 ? 'opacity-100' : 'opacity-30'
            }`}
          />
          <span
            className={`h-2 w-[2px] rounded-[1px] bg-current ${
              config.bars >= 2 ? 'opacity-100' : 'opacity-30'
            }`}
          />
          <span
            className={`h-2.5 w-[2px] rounded-[1px] bg-current ${
              config.bars >= 3 ? 'opacity-100' : 'opacity-30'
            }`}
          />
        </span>
      )}
      <span>{normalized || 'unknown'}</span>
    </span>
  );
}

const DIFFICULTY_META = {
  easy: {
    label: 'Easy',
    fg: 'var(--nx-diff-easy-fg)',
    bg: 'var(--nx-diff-easy-bg)',
    border: 'var(--nx-diff-easy-border)',
    halo: 'var(--nx-diff-easy-halo)',
  },
  medium: {
    label: 'Medium',
    fg: 'var(--nx-diff-medium-fg)',
    bg: 'var(--nx-diff-medium-bg)',
    border: 'var(--nx-diff-medium-border)',
    halo: 'var(--nx-diff-medium-halo)',
  },
  hard: {
    label: 'Hard',
    fg: 'var(--nx-diff-hard-fg)',
    bg: 'var(--nx-diff-hard-bg)',
    border: 'var(--nx-diff-hard-border)',
    halo: 'var(--nx-diff-hard-halo)',
  },
};

export default function DifficultyBadge({
  difficulty,
  size = 'sm',
  className = '',
}) {
  const normalized = String(difficulty || '')
    .trim()
    .toLowerCase();
  const meta = DIFFICULTY_META[normalized] || {
    label: normalized
      ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
      : 'Unknown',
    fg: 'var(--lp-text-muted, var(--color-text-muted))',
    bg: 'var(--lp-surface-tag, var(--color-surface-elevated))',
    border: 'var(--lp-border, var(--color-border))',
    halo: 'transparent',
  };

  const sizeClass =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px]'
      : 'px-2.5 py-1 text-xs';

  return (
    <span
      style={{
        backgroundColor: meta.bg,
        borderColor: meta.border,
        color: meta.fg,
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border font-sans font-medium leading-none whitespace-nowrap ${sizeClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{
          backgroundColor: meta.fg,
          boxShadow: `0 0 0 3px ${meta.halo}`,
        }}
      />
      <span>{meta.label}</span>
    </span>
  );
}

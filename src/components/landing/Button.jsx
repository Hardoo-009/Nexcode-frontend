import { Link } from 'react-router';

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--lp-cta-bg)] text-[var(--lp-cta-fg)] border border-transparent shadow-[var(--lp-cta-shadow)] hover:shadow-[var(--lp-cta-shadow-hover)]',
  secondary:
    'bg-[var(--lp-surface)] text-[var(--lp-text)] border border-[var(--lp-border)] hover:bg-[var(--lp-surface-elevated)] hover:border-[var(--lp-border-hover)]',
  ghost:
    'bg-transparent text-[var(--lp-text-muted)] border border-transparent hover:text-[var(--lp-text)] hover:bg-[var(--lp-surface-elevated)]',
  accent:
    'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)] border border-transparent hover:brightness-105',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-[8px] font-sans font-medium whitespace-nowrap cursor-pointer',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.98]',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}

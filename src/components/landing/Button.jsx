import { Link } from 'react-router';

const VARIANT_CLASSES = {
  primary:
    'bg-accent text-accent-fg border border-transparent hover:bg-accent-hover',
  secondary:
    'bg-surface text-text border border-border hover:bg-surface-elevated hover:border-border-hover',
  ghost:
    'bg-transparent text-text-muted border border-transparent hover:text-text hover:bg-surface-elevated',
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
    'inline-flex items-center justify-center gap-2 rounded-[6px] font-sans font-medium whitespace-nowrap cursor-pointer',
    'transition-[background-color,border-color,color,opacity] duration-150 ease-out',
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

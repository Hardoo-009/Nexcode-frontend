import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeSlash } from '@phosphor-icons/react';

export default function PasswordField({
  id,
  label,
  labelRight,
  placeholder,
  autoComplete,
  error,
  hintId,
  helperContent,
  disabled = false,
  registerProps,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const errorId = `${id}-error`;
  const describedBy =
    [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[13.5px] font-medium text-[var(--lp-text)]"
        >
          {label}
        </label>
        {labelRight}
      </div>
      <div
        className={`flex h-11 items-center gap-2 rounded-[8px] border bg-[var(--lp-surface-input)] px-3.5 transition-colors duration-150 ease-out focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20 ${
          error
            ? 'border-[var(--lp-danger)]'
            : 'border-[var(--lp-input-border)] hover:border-[var(--lp-border-hover)]'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className="w-full min-w-0 bg-transparent text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none disabled:cursor-not-allowed"
          {...registerProps}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showPassword ? (
            <EyeSlash size={16} weight="duotone" aria-hidden="true" />
          ) : (
            <Eye size={16} weight="duotone" aria-hidden="true" />
          )}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-1.5 overflow-hidden text-xs text-[var(--lp-danger)]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      {helperContent}
    </div>
  );
}

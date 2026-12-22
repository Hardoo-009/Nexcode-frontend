import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordField({
  id,
  label,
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
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13.5px] font-medium text-[var(--lp-text)]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-[8px] border bg-[var(--lp-bg)] pr-11 pl-3.5 text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)]/70 transition-colors duration-150 ease-out focus:border-[var(--lp-accent)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 [[data-nexcode-theme='light']_&]:bg-[#ffffff] ${
            error
              ? 'border-[var(--lp-danger)]'
              : 'border-[var(--lp-border)] hover:border-[var(--lp-border-hover)]'
          }`}
          {...registerProps}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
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

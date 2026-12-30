import { useEffect, useRef } from 'react';

const OTP_LENGTH = 6;

export default function OtpInput({
  value = '',
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
}) {
  const inputRefs = useRef([]);

  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] || '');

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  const updateAt = (nextDigits) => {
    onChange(nextDigits.join('').slice(0, OTP_LENGTH));
  };

  const handleChange = (index, rawValue) => {
    if (disabled) return;
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      updateAt(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      const startIndex = cleaned.length >= OTP_LENGTH ? 0 : index;
      for (let i = 0; i < cleaned.length && startIndex + i < OTP_LENGTH; i += 1) {
        next[startIndex + i] = cleaned[i];
      }
      updateAt(next);
      const focusIdx = Math.min(startIndex + cleaned.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    updateAt(next);
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (disabled) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        updateAt(next);
      } else if (index > 0) {
        next[index - 1] = '';
        updateAt(next);
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index, event) => {
    if (disabled) return;
    const pasted = event.clipboardData?.getData('text') || '';
    const cleaned = pasted.replace(/\D/g, '');
    if (!cleaned) return;

    event.preventDefault();
    const next = [...digits];
    const startIndex = cleaned.length >= OTP_LENGTH ? 0 : index;
    for (let i = 0; i < cleaned.length && startIndex + i < OTP_LENGTH; i += 1) {
      next[startIndex + i] = cleaned[i];
    }
    updateAt(next);
    const focusIdx = Math.min(startIndex + cleaned.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div
      className="flex items-center justify-between gap-1.5 sm:gap-2.5"
      role="group"
      aria-label="6-digit verification code"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.target.select()}
          className={`auth-otp-box h-12 sm:h-14 w-11 sm:w-12 rounded-xl border text-center font-mono text-lg sm:text-xl font-semibold tabular-nums transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
            hasError
              ? 'border-[var(--lp-danger-border)] bg-[var(--lp-danger-soft)] text-[var(--lp-danger)] focus:border-[var(--lp-danger)] focus:ring-2 focus:ring-[var(--lp-danger-soft)]'
              : 'border-[var(--lp-border-strong)] bg-[var(--lp-surface-recessed)] text-[var(--lp-text-primary)] focus:border-[var(--lp-accent)] focus:ring-2 focus:ring-[var(--lp-accent-soft)]'
          }`}
        />
      ))}
    </div>
  );
}

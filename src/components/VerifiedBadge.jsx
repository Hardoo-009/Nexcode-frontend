import { SealCheck } from '@phosphor-icons/react';

export default function VerifiedBadge({
  size = 16,
  showLabel = false,
  className = '',
}) {
  return (
    <span
      title="Nexcode Pro Verified"
      aria-label="Nexcode Pro Verified"
      className={`inline-flex shrink-0 items-center gap-1 ${className}`}
    >
      <SealCheck
        size={size}
        weight="fill"
        style={{ color: '#38bdf8' }}
        aria-hidden="true"
      />
      {showLabel && (
        <span className="font-sans text-xs font-medium text-[#38bdf8]">
          Pro
        </span>
      )}
    </span>
  );
}

import { useId } from 'react';

export default function NexcodeLogo({ className = 'h-7 w-7' }) {
  const gradId = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="5.5"
          y1="5.5"
          x2="26.5"
          y2="26.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--lp-logo-from, var(--lp-accent, #22d3ee))" />
          <stop offset="100%" stopColor="var(--lp-logo-to, var(--lp-accent-sky, #0284c7))" />
        </linearGradient>
      </defs>
      <path d="M5.5 9.5L10.5 16.5V26.5H5.5V9.5Z" fill="currentColor" />
      <path d="M21.5 5.5H26.5V22.5L21.5 15.5V5.5Z" fill="currentColor" />
      <path d="M5.5 5.5H11.5L26.5 26.5H20.5L5.5 5.5Z" fill={`url(#${gradId})`} />
    </svg>
  );
}

export default function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`nexcode-skeleton rounded-[6px] ${className}`}
    />
  );
}

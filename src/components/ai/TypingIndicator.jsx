function TypingIndicator({ languageLabel = 'code' }) {
  return (
    <div className="flex items-center gap-2.5 px-1 py-3">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-[var(--lp-warning)] animate-pulse motion-reduce:animate-none"
      />
      <span className="font-sans text-xs text-[var(--lp-text-muted)]">
        Analyzing your {languageLabel} code...
      </span>
    </div>
  );
}

export default TypingIndicator;

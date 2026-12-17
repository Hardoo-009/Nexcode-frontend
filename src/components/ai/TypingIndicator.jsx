function TypingIndicator({ languageLabel = 'code' }) {
  return (
    <div className="flex items-center gap-2.5 px-1 py-3">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-accent animate-pulse motion-reduce:animate-none"
      />
      <span className="font-mono text-xs text-text-muted">
        Analyzing your {languageLabel} code...
      </span>
    </div>
  );
}

export default TypingIndicator;

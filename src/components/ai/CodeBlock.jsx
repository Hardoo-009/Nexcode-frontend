import { useEffect, useState } from 'react';
import { ArrowDownToLine, Check, Code2, Copy } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import {
  oneDark,
  oneLight,
} from 'react-syntax-highlighter/dist/esm/styles/prism';

function getActiveTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-nexcode-theme') === 'light'
    ? 'light'
    : 'dark';
}

function CodeBlock({ code, language = 'text', onApply }) {
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState(getActiveTheme);
  const isLight = theme === 'light';

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getActiveTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-nexcode-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Could not copy code:', error);
    }
  };

  const normalizedLanguage =
    {
      js: 'javascript',
      jsx: 'jsx',
      py: 'python',
      c: 'c',
      'c++': 'cpp',
      'c#': 'csharp',
      ts: 'typescript',
    }[language.toLowerCase()] || language.toLowerCase();

  return (
    <div className="my-3 overflow-hidden rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] text-[var(--lp-text)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3 py-1.5">
        <div className="flex items-center gap-2 font-sans text-[11px]">
          <Code2
            size={13}
            className="text-[var(--lp-warning)]"
            aria-hidden="true"
          />
          <span className="font-semibold uppercase tracking-[0.06em] text-[var(--lp-text)]">
            {language}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(code)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
              title="Apply code to editor"
            >
              <ArrowDownToLine size={12} aria-hidden="true" />
              <span className="hidden sm:inline">Apply</span>
            </button>
          )}

          <button
            type="button"
            onClick={copyCode}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
            title="Copy code"
          >
            {copied ? (
              <Check
                size={12}
                className="text-[var(--lp-success)]"
                aria-hidden="true"
              />
            ) : (
              <Copy
                size={12}
                className="text-[var(--lp-text-muted)]"
                aria-hidden="true"
              />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <SyntaxHighlighter
        language={normalizedLanguage}
        style={isLight ? oneLight : oneDark}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: '12px 14px',
          background: isLight ? '#f8fafc' : '#1c1a18',
          fontSize: '12.5px',
          lineHeight: '1.65',
          fontVariantLigatures: 'none',
        }}
        codeTagProps={{
          style: {
            fontFamily: "'JetBrains Mono', monospace",
            background: 'transparent',
            fontVariantLigatures: 'none',
          },
        }}
        wrapLongLines={false}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export default CodeBlock;

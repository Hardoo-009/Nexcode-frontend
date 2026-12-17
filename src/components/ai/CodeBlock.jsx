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
    <div
      className={`my-3 overflow-hidden rounded-[8px] border ${
        isLight
          ? 'border-[#d8e0ea] bg-[#fafbfd] text-[#1e293b]'
          : 'border-[#1e2d40] bg-[#0a111c] text-[#e2e8f0]'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-3 border-b px-3 py-1.5 ${
          isLight
            ? 'border-[#d8e0ea] bg-[#f8fafc]'
            : 'border-[#1e2d40] bg-[#111c2b]'
        }`}
      >
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <Code2 size={13} className="text-accent" aria-hidden="true" />
          <span
            className={`font-medium uppercase tracking-[0.06em] ${
              isLight ? 'text-[#0f172a]' : 'text-[#e2e8f0]'
            }`}
          >
            {language}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(code)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors duration-150 ease-out hover:border-accent ${
                isLight
                  ? 'border-[#d8e0ea] bg-[#ffffff] text-[#0f172a]'
                  : 'border-[#1e2d40] bg-[#0a111c] text-[#e2e8f0]'
              }`}
              title="Apply code to editor"
            >
              <ArrowDownToLine size={12} aria-hidden="true" />
              <span className="hidden sm:inline">Apply</span>
            </button>
          )}

          <button
            type="button"
            onClick={copyCode}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors duration-150 ease-out hover:border-accent ${
              isLight
                ? 'border-[#d8e0ea] bg-[#ffffff] text-[#0f172a]'
                : 'border-[#1e2d40] bg-[#0a111c] text-[#e2e8f0]'
            }`}
            title="Copy code"
          >
            {copied ? (
              <Check size={12} className="text-success" aria-hidden="true" />
            ) : (
              <Copy size={12} className="text-text-muted" aria-hidden="true" />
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
          background: isLight ? '#fafbfd' : '#0a111c',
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

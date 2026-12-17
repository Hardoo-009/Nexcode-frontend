import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

function formatLanguageLabel(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  if (normalized === 'java') return 'Java';
  if (normalized === 'javascript' || normalized === 'js') return 'JavaScript';
  return lang || 'Code';
}

export default function SolutionsPanel({ problemTitle, solutions = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (codeText, idx) => {
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText);
      setCopiedIndex(idx);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedIndex(null);
      }, 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  if (!solutions || solutions.length === 0) {
    return (
      <div>
        <h2 className="font-display text-[18px] font-semibold text-text">
          Reference Solutions
        </h2>
        <p className="mt-1 text-[14px] text-text-muted">
          Reference implementations used to validate test cases for this
          problem.
        </p>
        <div className="mt-5 rounded-[8px] border border-border bg-surface p-6 text-center text-sm text-text-muted">
          No reference solutions available for this problem.
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(selectedIndex, solutions.length - 1);
  const activeSolution = solutions[safeIndex];
  const isCopied = copiedIndex === safeIndex;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[18px] font-semibold text-text">
            Reference Solutions
          </h2>
          <p className="mt-1 text-[14px] text-text-muted">
            Reference implementations used to validate test cases for this
            problem.
          </p>
        </div>

        {solutions.length > 1 && (
          <div
            role="group"
            aria-label="Select reference solution language"
            className="inline-flex shrink-0 items-center self-start rounded-[6px] border border-border bg-surface-elevated p-0.5"
          >
            {solutions.map((sol, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`${sol.language}-${idx}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedIndex(idx)}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-150 ease-out ${
                    active
                      ? 'bg-surface text-accent [[data-nexcode-theme=\'light\']_&]:bg-[#ffffff]'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  {formatLanguageLabel(sol.language)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Harmonized Light + Dark Code Card */}
      <div className="mt-5 overflow-hidden rounded-[8px] border border-[#1e2d40] bg-[#0a111c] [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#fafbfd]">
        <div className="flex items-center justify-between gap-3 border-b border-[#1e2d40] bg-[#111c2b] px-4 py-2.5 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f4f7fa]">
          <span className="truncate font-mono text-xs font-medium text-text">
            {problemTitle} &middot;{' '}
            {formatLanguageLabel(activeSolution?.language)}
          </span>

          <button
            type="button"
            onClick={() => handleCopy(activeSolution?.completeCode, safeIndex)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#2d435e] bg-[#0a111c] px-2.5 py-1 font-mono text-xs font-medium text-[#e2e8f0] transition-colors duration-150 ease-out hover:border-accent [[data-nexcode-theme='light']_&]:border-[#cbd5e1] [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:text-[#0f172a]"
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                <span className="text-success">Copied</span>
              </>
            ) : (
              <>
                <Copy
                  className="h-3.5 w-3.5 text-text-muted"
                  aria-hidden="true"
                />
                <span>Copy code</span>
              </>
            )}
          </button>
        </div>

        <div className="overflow-x-auto p-4">
          <pre
            style={{ fontVariantLigatures: 'none' }}
            className="m-0 font-mono text-[13px] leading-[1.65] text-[#e2e8f0] [[data-nexcode-theme='light']_&]:text-[#1e293b]"
          >
            <code style={{ fontVariantLigatures: 'none' }}>
              {activeSolution?.completeCode}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}

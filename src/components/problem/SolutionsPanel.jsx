import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Check, Copy } from '@phosphor-icons/react';

function formatLanguageLabel(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  if (normalized === 'java') return 'Java';
  if (normalized === 'javascript' || normalized === 'js') return 'JavaScript';
  return lang || 'Code';
}

const LANG_ORDER = { cpp: 0, 'c++': 0, java: 1, javascript: 2, js: 2 };

export default function SolutionsPanel({ problemTitle, solutions = [] }) {
  const orderedSolutions = useMemo(() => {
    if (!Array.isArray(solutions)) return [];
    return [...solutions].sort((a, b) => {
      const aRank = LANG_ORDER[String(a?.language || '').toLowerCase()] ?? 9;
      const bRank = LANG_ORDER[String(b?.language || '').toLowerCase()] ?? 9;
      return aRank - bRank;
    });
  }, [solutions]);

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
      toast.success('Code copied to clipboard');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedIndex(null);
      }, 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  if (orderedSolutions.length === 0) {
    return (
      <div>
        <h2 className="font-display text-[18px] font-semibold text-[var(--lp-text)]">
          Reference Solutions
        </h2>
        <p className="mt-1 font-sans text-[14px] text-[var(--lp-text-secondary)]">
          Reference implementations used to validate test cases for this
          problem.
        </p>
        <div className="mt-5 rounded-[10px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-6 text-center font-sans text-sm text-[var(--lp-text-muted)]">
          No reference solutions available for this problem.
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(selectedIndex, orderedSolutions.length - 1);
  const activeSolution = orderedSolutions[safeIndex];
  const isCopied = copiedIndex === safeIndex;
  const codeLines = String(activeSolution?.completeCode || '').split('\n');

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[18px] font-semibold text-[var(--lp-text)]">
            Reference Solutions
          </h2>
          <p className="mt-1 font-sans text-[14px] text-[var(--lp-text-secondary)]">
            Reference implementations used to validate test cases for this
            problem.
          </p>
        </div>

        {orderedSolutions.length > 1 && (
          <div
            role="group"
            aria-label="Select reference solution language"
            className="inline-flex shrink-0 items-center self-start rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] p-0.5"
          >
            {orderedSolutions.map((sol, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`${sol.language}-${idx}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative cursor-pointer rounded-[6px] px-2.5 py-1 font-sans text-xs font-medium transition-colors duration-150 ease-out ${
                    active
                      ? 'text-[var(--lp-accent-fg)]'
                      : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ws-sol-lang"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[6px] bg-[var(--lp-accent)]"
                    />
                  )}
                  <span className="relative z-10">
                    {formatLanguageLabel(sol.language)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Harmonized Warm Stone + Crisp Light Code Frame */}
      <div className="mt-5 overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4 py-2.5">
          <span className="truncate font-sans text-xs font-medium text-[var(--lp-text)]">
            {problemTitle} &middot;{' '}
            {formatLanguageLabel(activeSolution?.language)}
          </span>

          <button
            type="button"
            onClick={() => handleCopy(activeSolution?.completeCode, safeIndex)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2.5 py-1 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
          >
            {isCopied ? (
              <>
                <Check
                  size={14}
                  weight="bold"
                  className="text-[var(--lp-success)]"
                  aria-hidden="true"
                />
                <span className="text-[var(--lp-success)]">Copied</span>
              </>
            ) : (
              <>
                <Copy
                  size={14}
                  weight="duotone"
                  className="text-[var(--lp-text-muted)]"
                  aria-hidden="true"
                />
                <span>Copy code</span>
              </>
            )}
          </button>
        </div>

        <div className="ws-scroll overflow-x-auto py-3.5">
          <pre className="ws-code-font m-0 font-mono text-[13px] leading-[1.65] text-[var(--lp-text)]">
            <code className="ws-code-font">
              {codeLines.map((line, i) => (
                <div key={i} className="flex px-4">
                  <span
                    aria-hidden="true"
                    className="mr-4 inline-block w-6 shrink-0 select-none text-right tabular-nums text-[var(--lp-text-muted)] opacity-60"
                  >
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">
                    {line.length > 0 ? line : ' '}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}

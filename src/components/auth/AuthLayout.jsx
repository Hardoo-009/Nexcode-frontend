import { Link } from 'react-router';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import useTheme from '../../hooks/useTheme';
import Badge from '../landing/Badge';

const PREVIEW_SUBMISSIONS = [
  {
    problem: 'Two Sum',
    language: 'C++',
    verdict: 'Accepted',
    verdictVariant: 'success',
    metrics: '4 ms · 13.4 MB',
  },
  {
    problem: 'Valid Parentheses',
    language: 'Java',
    verdict: 'Accepted',
    verdictVariant: 'success',
    metrics: '2 ms · 41.2 MB',
  },
  {
    problem: 'Merge Intervals',
    language: 'JavaScript',
    verdict: 'Wrong Answer',
    verdictVariant: 'danger',
    metrics: '14 ms · 44.0 MB',
  },
  {
    problem: 'Binary Search',
    language: 'C++',
    verdict: 'Accepted',
    verdictVariant: 'success',
    metrics: '0 ms · 12.1 MB',
  },
];

export default function AuthLayout({ children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="nexcode-landing relative min-h-screen bg-bg text-text lg:grid lg:grid-cols-12 [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
      {/* Theme Toggle: Far top-right of viewport on desktop & mobile */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        }
        className="absolute top-2 right-5 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-text-muted transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated hover:text-text md:top-3 md:right-8"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Left Column: Utility Header + Centered Form */}
      <div className="flex min-h-screen flex-col bg-bg lg:col-span-6 [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
        <header className="flex h-14 items-center px-5 pr-16 md:h-16 md:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Nexcode home"
              className="inline-flex items-center gap-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-text"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-[2px] bg-accent"
              />
              <span>Nexcode</span>
            </Link>

            <span
              aria-hidden="true"
              className="h-4 w-px bg-border"
            />

            <Link
              to="/"
              aria-label="Back to Nexcode home"
              className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-10 md:px-8 md:py-12">
          <div className="w-full max-w-[420px] lg:max-w-[400px]">{children}</div>
        </main>
      </div>

      {/* Right Column: Quiet Submission Verdict Preview (Desktop >= 1024px) */}
      <aside
        aria-label="Nexcode submission history preview"
        className="relative hidden items-center justify-center overflow-hidden border-l border-border bg-surface px-8 py-12 lg:col-span-6 lg:flex"
      >
        <div
          aria-hidden="true"
          className="bg-dot-grid pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 w-full max-w-[440px]">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-accent">
            JUDGE0 CE &middot; SUBMISSION LOG
          </p>
          <h2 className="mt-2 font-display text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-text">
            Every attempt, saved with verdicts and runtime.
          </h2>
          <p className="mt-2.5 text-[14px] leading-[1.6] text-text-muted">
            Run visible samples, submit against hidden test cases, and inspect
            past solutions across C++, Java, and JavaScript.
          </p>

          {/* Intentionally Dark Preview Card */}
          <div
            data-nexcode-theme="dark"
            className="mt-6 overflow-hidden rounded-[10px] border border-[#1e2e42] bg-[#0f1926] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#1e2e42] bg-[#162334]">
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#94a3b8]"
                  >
                    Problem
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#94a3b8]"
                  >
                    Lang
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#94a3b8]"
                  >
                    Verdict
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-right font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#94a3b8]"
                  >
                    Telemetry
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2e42]">
                {PREVIEW_SUBMISSIONS.map((row) => (
                  <tr key={row.problem}>
                    <td className="px-4 py-3 text-[13px] font-medium text-[#f2f1ec]">
                      {row.problem}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-[#94a3b8]">
                      {row.language}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={row.verdictVariant} uppercase={false}>
                        {row.verdict}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#94a3b8]">
                      {row.metrics}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 font-mono text-[11px] text-text-muted">
            Illustrative preview &middot; Cookie-based JWT session
          </p>
        </div>
      </aside>
    </div>
  );
}

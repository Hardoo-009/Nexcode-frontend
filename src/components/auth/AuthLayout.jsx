import { Link } from 'react-router';
import { motion, MotionConfig } from 'motion/react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import useTheme from '../../hooks/useTheme';
import NexcodeLogo from '../brand/NexcodeLogo';
import AuthAlgorithmShowcase from './AuthAlgorithmShowcase';
import '../landing/landing.css';

function AuthThemePill({ theme, toggleTheme }) {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className="relative inline-flex h-8 cursor-pointer items-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] p-0.5 transition-colors duration-150 hover:border-[var(--lp-border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lp-accent)]"
    >
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {isLight && (
          <motion.span
            layoutId="auth-theme-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-xs"
          />
        )}
        <Sun
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`relative z-10 transition-colors duration-150 ${
            isLight ? 'text-[var(--lp-text)]' : 'text-[var(--lp-text-muted)]'
          }`}
        />
      </span>
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {!isLight && (
          <motion.span
            layoutId="auth-theme-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-xs"
          />
        )}
        <Moon
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`relative z-10 transition-colors duration-150 ${
            !isLight ? 'text-[var(--lp-text)]' : 'text-[var(--lp-text-muted)]'
          }`}
        />
      </span>
    </button>
  );
}

export default function AuthLayout({
  children,
  defaultMode = 'bfs',
  showcaseEyebrow = 'NEXCODE WORKSPACE',
  showcaseHeadline = 'Think in patterns. Ship optimal code.',
  showcaseSubtitle = 'Pick up right where your last C++, Java, or JavaScript session left off.',
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-landing relative min-h-screen overflow-x-clip bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Shared Atmospheric Canvas */}
        <div
          aria-hidden="true"
          className="lp-hero-aura pointer-events-none fixed inset-0"
        />
        <div
          aria-hidden="true"
          className="lp-grid-backdrop pointer-events-none fixed inset-0"
        />

        {/* Top Utility Header */}
        <header className="relative z-20 mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Nexcode home"
              className="inline-flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]"
            >
              <NexcodeLogo className="h-6 w-6 shrink-0 text-[var(--lp-text)]" />
              <span>Nexcode</span>
            </Link>

            <span
              aria-hidden="true"
              className="h-4 w-px bg-[var(--lp-border)]"
            />

            <Link
              to="/"
              aria-label="Back to Nexcode home"
              className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>

          <AuthThemePill theme={theme} toggleTheme={toggleTheme} />
        </header>

        {/* Main Two-Column Auth Shell */}
        <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1200px] items-center px-5 py-8 sm:px-8 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
          >
            {/* Left Column: Elevated Auth Form Card */}
            <div className="mx-auto w-full max-w-[440px] lg:col-span-6">
              <div className="lp-card relative overflow-hidden rounded-[16px] p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[inherit]"
                  style={{
                    background:
                      'radial-gradient(340px circle at 92% 4%, var(--lp-glow-cyan), transparent 70%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.4) 40%, rgba(255,255,255,0.45) 50%, rgba(56,189,248,0.4) 60%, transparent 100%)',
                  }}
                />
                <div className="relative z-10">{children}</div>
              </div>
            </div>

            {/* Right Column: Live DSA Algorithm Visualizer (Desktop >= 1024px) */}
            <aside
              aria-label="Interactive DSA algorithm visualizer"
              className="hidden lg:col-span-6 lg:block"
            >
              <AuthAlgorithmShowcase
                defaultMode={defaultMode}
                eyebrow={showcaseEyebrow}
                headline={showcaseHeadline}
                subtitle={showcaseSubtitle}
              />
            </aside>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { List, Moon, Sun, X } from '@phosphor-icons/react';
import useTheme from '../../hooks/useTheme';
import NexcodeLogo from '../brand/NexcodeLogo';
import Button from './Button';
import Container from './Container';
import Skeleton from './Skeleton';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Workspace', href: '#workspace' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
];

function ThemePillSwitch({ theme, toggleTheme, idPrefix }) {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      }
      className="relative inline-flex h-8 cursor-pointer items-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] p-0.5 transition-colors duration-150 hover:border-[var(--lp-border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lp-accent)]"
    >
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {isLight && (
          <motion.span
            layoutId={`${idPrefix}-theme-thumb`}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-xs"
          />
        )}
        <Sun
          size={14}
          weight="duotone"
          aria-hidden="true"
          className={`relative z-10 transition-colors duration-150 ${
            isLight
              ? 'text-[var(--lp-text)]'
              : 'text-[var(--lp-text-muted)]'
          }`}
        />
      </span>
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {!isLight && (
          <motion.span
            layoutId={`${idPrefix}-theme-thumb`}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-xs"
          />
        )}
        <Moon
          size={14}
          weight="duotone"
          aria-hidden="true"
          className={`relative z-10 transition-colors duration-150 ${
            !isLight
              ? 'text-[var(--lp-text)]'
              : 'text-[var(--lp-text-muted)]'
          }`}
        />
      </span>
    </button>
  );
}

export default function LandingNavbar({ isAuthenticated, isCheckingAuth }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 8);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const renderAuthActions = (fullWidth = false) => {
    if (isCheckingAuth) {
      return (
        <Skeleton
          className={fullWidth ? 'h-10 w-full' : 'h-9 w-[144px] rounded-[8px]'}
        />
      );
    }

    if (isAuthenticated) {
      return (
        <Button
          to="/problems"
          variant="primary"
          size="sm"
          className={fullWidth ? 'h-10 w-full text-sm' : 'h-9 px-4 text-[13px]'}
          onClick={() => setMobileOpen(false)}
        >
          Open problems
        </Button>
      );
    }

    return (
      <>
        <Button
          to="/login"
          variant="ghost"
          size="sm"
          className={
            fullWidth
              ? 'h-10 w-full text-sm text-[#e5dfd6] hover:text-[#faf7f2] [[data-nexcode-theme=\'light\']_&]:text-[var(--lp-text-secondary)] [[data-nexcode-theme=\'light\']_&]:hover:text-[var(--lp-text)]'
              : 'h-9 px-3.5 text-[13px]'
          }
          onClick={() => setMobileOpen(false)}
        >
          Log in
        </Button>
        <Button
          to="/signup"
          variant="primary"
          size="sm"
          className={fullWidth ? 'h-10 w-full text-sm' : 'h-9 px-4 text-[13px]'}
          onClick={() => setMobileOpen(false)}
        >
          Start practicing
        </Button>
      </>
    );
  };

  return (
    <header
      id="navbar"
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-[border-color,background-color] duration-200"
      style={{
        backgroundColor: 'var(--lp-nav-bg)',
        borderColor:
          isScrolled || mobileOpen ? 'var(--lp-border)' : 'transparent',
      }}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]"
        >
          <NexcodeLogo className="h-6 w-6 shrink-0 text-[var(--lp-text)]" />
          <span>Nexcode</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13.5px] font-medium text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--lp-text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemePillSwitch
            theme={theme}
            toggleTheme={toggleTheme}
            idPrefix="desktop"
          />
          {renderAuthActions(false)}
        </div>

        <div className="flex items-center gap-2.5 md:hidden">
          <ThemePillSwitch
            theme={theme}
            toggleTheme={toggleTheme}
            idPrefix="mobile"
          />
          <button
            type="button"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface-elevated)]"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X size={16} weight="bold" aria-hidden="true" />
            ) : (
              <List size={16} weight="duotone" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-b border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-2xl md:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#e5dfd6] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] hover:text-[#faf7f2] [[data-nexcode-theme='light']_&]:text-[var(--lp-text-secondary)] [[data-nexcode-theme='light']_&]:hover:text-[var(--lp-text)]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="mt-3 flex flex-col gap-2 border-t border-[var(--lp-border)] pt-3">
                {renderAuthActions(true)}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2px Scroll Progress Bar */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{
            scaleX,
            transformOrigin: '0% 50%',
            background:
              'linear-gradient(90deg, var(--lp-accent) 0%, var(--lp-accent-secondary) 100%)',
          }}
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px]"
        />
      )}
    </header>
  );
}

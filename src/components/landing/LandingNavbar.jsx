import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Menu, Moon, Sun, X } from 'lucide-react';
import useTheme from '../../hooks/useTheme';
import Button from './Button';
import Container from './Container';
import Skeleton from './Skeleton';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Demo', href: '#demo' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
];

export default function LandingNavbar({ isAuthenticated, isCheckingAuth }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 12);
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
          className={fullWidth ? 'h-10 w-full' : 'h-10 w-[132px]'}
        />
      );
    }

    if (isAuthenticated) {
      return (
        <Button
          to="/problems"
          variant="primary"
          className={fullWidth ? 'w-full' : ''}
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
          className={fullWidth ? 'w-full' : ''}
          onClick={() => setMobileOpen(false)}
        >
          Log in
        </Button>
        <Button
          to="/signup"
          variant="primary"
          className={fullWidth ? 'w-full' : ''}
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
      className={`sticky top-0 z-40 border-b bg-bg/95 transition-[border-color,background-color] duration-150 ease-out ${
        isScrolled || mobileOpen ? 'border-border' : 'border-transparent'
      }`}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-text"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-[2px] bg-accent"
          />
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
              className="text-sm font-medium text-text-muted transition-colors duration-150 ease-out hover:text-text"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-text-muted transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated hover:text-text"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          {renderAuthActions(false)}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-text-muted transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated hover:text-text"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border bg-surface text-text transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </Container>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-border bg-surface md:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[6px] px-3 py-2.5 text-sm font-medium text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              {renderAuthActions(true)}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}

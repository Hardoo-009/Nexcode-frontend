import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  CaretDown,
  GearSix,
  Moon,
  ShieldCheck,
  SignOut,
  Sparkle,
  Sun,
  User,
} from '@phosphor-icons/react';
import useTheme from '../../hooks/useTheme';
import NexcodeLogo from '../brand/NexcodeLogo';
import Container from '../landing/Container';
import VerifiedBadge from '../VerifiedBadge';

function getInitials(user) {
  const first = String(user?.firstName || '').trim();
  const last = String(user?.lastName || '').trim();
  if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
  if (first) return first[0].toUpperCase();
  return 'N';
}

function AppThemePill({ theme, toggleTheme }) {
  const isLight = theme === 'light';
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className="relative inline-flex h-8 cursor-pointer items-center rounded-full border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-elevated,var(--color-surface-elevated))] p-0.5 transition-colors duration-150 hover:border-[var(--lp-border-hover,var(--color-border-hover))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lp-accent,var(--color-accent))]"
    >
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {isLight && (
          <motion.span
            layoutId="app-theme-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface,var(--color-surface))] shadow-xs"
          />
        )}
        <motion.span
          animate={
            prefersReduced
              ? undefined
              : { rotate: isLight ? 0 : -18, scale: isLight ? 1.05 : 0.92 }
          }
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative z-10 flex items-center justify-center"
        >
          <Sun
            size={14}
            weight="duotone"
            aria-hidden="true"
            className={`transition-colors duration-150 ${
              isLight
                ? 'text-[var(--lp-text,var(--color-text))]'
                : 'text-[var(--lp-text-muted,var(--color-text-muted))]'
            }`}
          />
        </motion.span>
      </span>
      <span className="relative z-10 flex h-6.5 w-6.5 items-center justify-center">
        {!isLight && (
          <motion.span
            layoutId="app-theme-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface,var(--color-surface))] shadow-xs"
          />
        )}
        <motion.span
          animate={
            prefersReduced
              ? undefined
              : { rotate: !isLight ? 0 : 18, scale: !isLight ? 1.05 : 0.92 }
          }
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative z-10 flex items-center justify-center"
        >
          <Moon
            size={14}
            weight="duotone"
            aria-hidden="true"
            className={`transition-colors duration-150 ${
              !isLight
                ? 'text-[var(--lp-text,var(--color-text))]'
                : 'text-[var(--lp-text-muted,var(--color-text-muted))]'
            }`}
          />
        </motion.span>
      </span>
    </button>
  );
}

export default function AppNavbar({
  user,
  onLogout,
  fullWidth = false,
  compact = false,
  backTo,
  backLabel = 'All Problems',
  breadcrumb,
}) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const isProfilePage = location.pathname === '/profile';
  const isSettingsPage = location.pathname === '/settings';
  const isPricingPage = location.pathname === '/pricing';
  const isAdminPage = location.pathname.startsWith('/admin');
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const menuContainerRef = useRef(null);

  const isAdmin = user?.role === 'admin';
  const initials = getInitials(user);
  const showAvatar = Boolean(user?.avatarUrl) && failedAvatarUrl !== user?.avatarUrl;
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Account';

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const innerContent = (
    <div
      className={`flex items-center justify-between gap-4 ${
        compact ? 'h-[52px]' : 'h-16'
      }`}
    >
      {/* Left Group: Wordmark only (or Workspace Back/Breadcrumb on /problem/:id) */}
      <div className="flex min-w-0 items-center gap-4 md:gap-5">
        <Link
          to="/problems"
          className="inline-flex shrink-0 items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--lp-text,var(--color-text))]"
        >
          <NexcodeLogo className="h-6 w-6 shrink-0 text-[var(--lp-text,var(--color-text))]" />
          <span>Nexcode</span>
        </Link>

        {backTo && (
          <>
            <span
              aria-hidden="true"
              className="h-4 w-px shrink-0 bg-[var(--lp-border,var(--color-border))]"
            />
            <Link
              to={backTo}
              aria-label="Back to all problems"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] px-2 py-1.5 font-sans text-[13px] font-medium text-[var(--lp-text-muted,var(--color-text-muted))] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))] hover:text-[var(--lp-text,var(--color-text))] sm:px-2.5"
            >
              <ArrowLeft size={14} weight="duotone" aria-hidden="true" />
              <span className="hidden sm:inline">{backLabel}</span>
            </Link>
            {breadcrumb && (
              <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
                <span
                  aria-hidden="true"
                  className="text-[var(--lp-border-hover,var(--color-border-hover))]"
                >
                  /
                </span>
                <span className="max-w-[260px] truncate font-sans text-[13px] font-medium text-[var(--lp-text,var(--color-text))]">
                  {breadcrumb}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Group: Pricing Link + Theme Pill + Minimalist User Dropdown */}
      <div className="flex shrink-0 items-center gap-2.5">
        {!compact && !isPricingPage && !user?.isPro && (
          <Link
            to="/pricing"
            className="hidden items-center gap-1.5 rounded-[8px] border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface,var(--color-surface))] px-2.5 py-1.5 font-sans text-xs font-medium text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 hover:border-[var(--lp-border-hover,var(--color-border-hover))] hover:text-[var(--lp-text,var(--color-text))] sm:inline-flex"
          >
            <Sparkle
              size={13}
              weight="duotone"
              className="text-[var(--lp-accent,var(--color-accent))]"
              aria-hidden="true"
            />
            <span>Upgrade to Pro</span>
          </Link>
        )}

        <AppThemePill theme={theme} toggleTheme={toggleTheme} />

        {!user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex h-8.5 items-center rounded-[8px] border border-[var(--lp-border,var(--color-border))] px-3 font-sans text-xs font-medium text-[var(--lp-text,var(--color-text))] hover:border-[var(--lp-border-hover,var(--color-border-hover))]"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex h-8.5 items-center rounded-[8px] bg-[var(--lp-cta-bg,var(--color-accent))] px-3 font-sans text-xs font-semibold text-[var(--lp-cta-fg,#ffffff)] hover:opacity-90"
            >
              Sign up
            </Link>
          </div>
        ) : (
        <div ref={menuContainerRef} className="relative">
          <button
            type="button"
            id="app-user-menu-button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="app-user-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface,var(--color-surface))] px-1.5 font-sans text-sm font-medium text-[var(--lp-text,var(--color-text))] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover,var(--color-border-hover))] hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))] sm:gap-2 sm:pr-3 sm:pl-1.5 ${
              compact ? 'h-8.5' : 'h-9'
            }`}
          >
            {showAvatar ? (
              <img
                src={user.avatarUrl}
                alt=""
                onError={() => setFailedAvatarUrl(user.avatarUrl)}
                className="h-6 w-6 shrink-0 rounded-full border border-[var(--lp-border-hover,var(--color-border-hover))] object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--lp-border-hover,var(--color-border-hover))] bg-[var(--lp-surface-elevated,var(--color-surface-elevated))] text-[11px] font-semibold text-[var(--lp-text,var(--color-text))]"
              >
                {initials}
              </span>
            )}
            <span className="hidden max-w-[110px] truncate text-[13.5px] sm:inline">
              {user?.firstName || 'Account'}
            </span>
            {user?.isPro && <VerifiedBadge size={14} />}
            <CaretDown
              size={13}
              weight="duotone"
              aria-hidden="true"
              className={`text-[var(--lp-text-muted,var(--color-text-muted))] transition-transform duration-150 ease-out ${
                menuOpen ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </button>

          {menuOpen && (
            <div
              id="app-user-menu"
              role="menu"
              aria-labelledby="app-user-menu-button"
              className="absolute right-0 z-50 mt-2.5 min-w-[210px] overflow-hidden rounded-[10px] border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-menu,var(--color-surface-elevated))] font-sans shadow-xl [[data-nexcode-theme='light']_&]:shadow-[0_12px_32px_rgba(15,23,42,0.1)]"
            >
              {/* Account Header */}
              <div className="border-b border-[var(--lp-border,var(--color-border))] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-[var(--lp-text,var(--color-text))]">
                  <span className="truncate">{displayName}</span>
                  {user?.isPro && <VerifiedBadge size={14} />}
                </div>
                {user?.emailId && (
                  <p className="mt-0.5 truncate text-xs text-[var(--lp-text-muted,var(--color-text-muted))]">
                    {user.emailId}
                  </p>
                )}
              </div>

              {/* Profile & Settings Links */}
              <div className="border-b border-[var(--lp-border,var(--color-border))] p-1.5">
                {!isProfilePage && (
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    onMouseEnter={() => setHoveredItem('profile')}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="group flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13.5px] font-medium text-[var(--lp-text,var(--color-text))] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-well,var(--lp-surface-elevated,var(--color-surface-elevated)))] text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 group-hover:border-[var(--lp-border-hover,var(--color-border-hover))] group-hover:text-[var(--lp-accent,var(--color-accent))]">
                      <motion.span
                        animate={
                          !prefersReduced && hoveredItem === 'profile'
                            ? { y: -1, scale: 1.06 }
                            : { y: 0, scale: 1 }
                        }
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="flex items-center justify-center"
                      >
                        <User size={15} weight="duotone" aria-hidden="true" />
                      </motion.span>
                    </span>
                    <span>Profile</span>
                  </Link>
                )}

                {!isSettingsPage && (
                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    onMouseEnter={() => setHoveredItem('settings')}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="group mt-0.5 flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13.5px] font-medium text-[var(--lp-text,var(--color-text))] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-well,var(--lp-surface-elevated,var(--color-surface-elevated)))] text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 group-hover:border-[var(--lp-border-hover,var(--color-border-hover))] group-hover:text-[var(--lp-accent,var(--color-accent))]">
                      <motion.span
                        animate={
                          !prefersReduced && hoveredItem === 'settings'
                            ? { rotate: 45 }
                            : { rotate: 0 }
                        }
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="flex items-center justify-center"
                      >
                        <GearSix size={15} weight="duotone" aria-hidden="true" />
                      </motion.span>
                    </span>
                    <span>Settings</span>
                  </Link>
                )}

                {!isPricingPage && (
                  <Link
                    to="/pricing"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    onMouseEnter={() => setHoveredItem('pricing')}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="group mt-0.5 flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13.5px] font-medium text-[var(--lp-text,var(--color-text))] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-well,var(--lp-surface-elevated,var(--color-surface-elevated)))] text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 group-hover:border-[var(--lp-border-hover,var(--color-border-hover))] group-hover:text-[var(--lp-accent,var(--color-accent))]">
                      <motion.span
                        animate={
                          !prefersReduced && hoveredItem === 'pricing'
                            ? { scale: 1.08 }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="flex items-center justify-center"
                      >
                        <Sparkle size={15} weight="duotone" aria-hidden="true" />
                      </motion.span>
                    </span>
                    <span>{user?.isPro ? 'Nexcode Pro' : 'Upgrade to Pro'}</span>
                  </Link>
                )}
              </div>

              {/* Admin Panel Link (admin role only, hidden when already on /admin*) */}
              {isAdmin && !isAdminPage && (
                <div className="border-b border-[var(--lp-border,var(--color-border))] p-1.5">
                  <Link
                    to="/admin"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    onMouseEnter={() => setHoveredItem('admin')}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="group flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13.5px] font-medium text-[var(--lp-text,var(--color-text))] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated,var(--color-surface-elevated))]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-well,var(--lp-surface-elevated,var(--color-surface-elevated)))] text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 group-hover:border-[var(--lp-border-hover,var(--color-border-hover))] group-hover:text-[var(--lp-accent,var(--color-accent))]">
                      <motion.span
                        animate={
                          !prefersReduced && hoveredItem === 'admin'
                            ? { y: -1, scale: 1.08 }
                            : { y: 0, scale: 1 }
                        }
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="flex items-center justify-center"
                      >
                        <ShieldCheck
                          size={15}
                          weight="duotone"
                          aria-hidden="true"
                        />
                      </motion.span>
                    </span>
                    <span>Admin Panel</span>
                  </Link>
                </div>
              )}

              {/* Logout Action */}
              <div className="p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onMouseEnter={() => setHoveredItem('logout')}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={() => {
                    setMenuOpen(false);
                    toast.success('Logged out successfully');
                    onLogout();
                  }}
                  className="group flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left text-[13.5px] font-medium text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 ease-out hover:bg-[color-mix(in_srgb,var(--lp-danger,var(--color-danger))_10%,transparent)] hover:text-[var(--lp-danger,var(--color-danger))]"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--lp-border,var(--color-border))] bg-[var(--lp-surface-well,var(--lp-surface-elevated,var(--color-surface-elevated)))] text-[var(--lp-text-secondary,var(--color-text-muted))] transition-colors duration-150 group-hover:border-[color-mix(in_srgb,var(--lp-danger,var(--color-danger))_35%,transparent)] group-hover:bg-[color-mix(in_srgb,var(--lp-danger,var(--color-danger))_14%,transparent)] group-hover:text-[var(--lp-danger,var(--color-danger))]">
                    <motion.span
                      animate={
                        !prefersReduced && hoveredItem === 'logout'
                          ? { x: 2.5 }
                          : { x: 0 }
                      }
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="flex items-center justify-center"
                    >
                      <SignOut size={15} weight="duotone" aria-hidden="true" />
                    </motion.span>
                  </span>
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--lp-border,var(--color-border))] backdrop-blur-md transition-[border-color,background-color] duration-200"
      style={{
        backgroundColor:
          'var(--lp-nav-bg, color-mix(in srgb, var(--lp-bg, var(--color-bg)) 88%, transparent))',
      }}
    >
      {fullWidth ? (
        <div className="w-full px-5 md:px-8">{innerContent}</div>
      ) : (
        <Container>{innerContent}</Container>
      )}
    </header>
  );
}

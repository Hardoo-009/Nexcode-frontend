import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { ArrowLeft, ChevronDown, LogOut, Moon, Shield, Sun } from 'lucide-react';
import useTheme from '../../hooks/useTheme';
import Badge from '../landing/Badge';
import Container from '../landing/Container';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);

  const isAdmin = user?.role === 'admin';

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

  const menuNavItems = [
    ...(isAdmin
      ? [
          {
            label: 'Admin',
            to: '/admin',
            icon: Shield,
          },
        ]
      : []),
  ];

  const innerContent = (
    <div
      className={`flex items-center justify-between gap-4 ${
        compact ? 'h-[52px]' : 'h-16'
      }`}
    >
      {/* Left Group: Wordmark + Primary Nav or Workspace Back/Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3 md:gap-4">
        <Link
          to="/problems"
          className="inline-flex shrink-0 items-center gap-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-text"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-[2px] bg-accent"
          />
          <span>Nexcode</span>
        </Link>

        {backTo ? (
          <>
            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
            <Link
              to={backTo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
            {breadcrumb && (
              <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
                <span aria-hidden="true" className="text-border-hover">
                  /
                </span>
                <span className="max-w-[260px] truncate text-[13px] font-medium text-text">
                  {breadcrumb}
                </span>
              </div>
            )}
          </>
        ) : (
          <nav
            aria-label="Workspace navigation"
            className="ml-2 flex items-center gap-1"
          >
            <NavLink
              to="/problems"
              className={({ isActive }) =>
                `relative rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors duration-150 ease-out ${
                  isActive
                    ? 'bg-surface-elevated text-text'
                    : 'text-text-muted hover:bg-surface hover:text-text'
                }`
              }
            >
              {({ isActive }) => (
                <span className="inline-flex items-center gap-2">
                  <span>Problems</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                    />
                  )}
                </span>
              )}
            </NavLink>
          </nav>
        )}
      </div>

      {/* Right Group: Theme Toggle + User Dropdown */}
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          className={`inline-flex cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-text-muted transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated hover:text-text ${
            compact ? 'h-9 w-9' : 'h-10 w-10'
          }`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div ref={menuContainerRef} className="relative">
          <button
            type="button"
            id="app-user-menu-button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="app-user-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-medium text-text transition-colors duration-150 ease-out hover:border-border-hover hover:bg-surface-elevated ${
              compact ? 'h-9' : 'h-10'
            }`}
          >
            <span className="max-w-[120px] truncate">
              {user?.firstName || 'Account'}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-text-muted transition-transform duration-150 ease-out ${
                menuOpen ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </button>

          {menuOpen && (
            <div
              id="app-user-menu"
              role="menu"
              aria-labelledby="app-user-menu-button"
              className="absolute right-0 mt-2 min-w-[200px] overflow-hidden rounded-[8px] border border-border bg-surface-elevated shadow-[0_12px_32px_rgba(0,0,0,0.35)] [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
            >
              {/* Account Header */}
              <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
                <span className="truncate text-sm font-medium text-text">
                  {user?.firstName || 'Account'}
                </span>
                {isAdmin && (
                  <Badge variant="accent" uppercase={false}>
                    Admin
                  </Badge>
                )}
              </div>

              {/* Extensible Navigation Group */}
              {menuNavItems.length > 0 && (
                <div className="border-b border-border p-1.5">
                  {menuNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-sm font-medium text-text transition-colors duration-150 ease-out hover:bg-surface"
                      >
                        <Icon
                          className="h-[15px] w-[15px] text-accent"
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Logout Action */}
              <div className="p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-sm font-medium text-text-muted transition-colors duration-150 ease-out hover:bg-danger/12 hover:text-danger"
                >
                  <LogOut className="h-[15px] w-[15px]" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 [[data-nexcode-theme='light']_&]:bg-[#ffffff]/95">
      {fullWidth ? (
        <div className="w-full px-5 md:px-8">{innerContent}</div>
      ) : (
        <Container>{innerContent}</Container>
      )}
    </header>
  );
}

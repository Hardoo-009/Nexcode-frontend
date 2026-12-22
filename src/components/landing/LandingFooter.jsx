import { Link } from 'react-router';
import NexcodeLogo from '../brand/NexcodeLogo';
import Container from './Container';

const PRODUCT_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Workspace', href: '#workspace' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
];

const ACCOUNT_LINKS = [
  { label: 'Log in', to: '/login' },
  { label: 'Sign up', to: '/signup' },
  { label: 'Problems', to: '/problems' },
];

export default function LandingFooter() {
  return (
    <footer
      id="footer"
      className="border-t border-[var(--lp-border)] bg-[var(--lp-bg)] py-12"
    >
      <Container>
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-[340px]">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]"
            >
              <NexcodeLogo className="h-6 w-6 shrink-0 text-[var(--lp-text)]" />
              <span>Nexcode</span>
            </Link>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--lp-text-muted)]">
              Focused DSA practice with Judge0 CE execution and a context-aware
              Groq AI tutor.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--lp-text)]">
                Product
              </p>
              <ul className="mt-3 space-y-2.5">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-sm text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--lp-text)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--lp-text)]">
                Account
              </p>
              <ul className="mt-3 space-y-2.5">
                {ACCOUNT_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-sm text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--lp-text)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--lp-border)] pt-6 text-xs text-[var(--lp-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2026 Nexcode. Built for CS students and self-taught
            developers.
          </p>
          <p className="inline-flex items-center gap-2 font-mono text-[11px]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--lp-success)]"
            />
            <span>Execution: Judge0 CE</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}

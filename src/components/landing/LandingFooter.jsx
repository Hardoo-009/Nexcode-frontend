import { Link } from 'react-router';
import Container from './Container';

const PRODUCT_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Demo', href: '#demo' },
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
    <footer id="footer" className="border-t border-border bg-bg py-10">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-[340px]">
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
            <p className="mt-3 text-[14px] leading-[1.6] text-text-muted">
              Focused DSA practice with Judge0 CE execution and a context-aware
              AI tutor.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-text">
                Product
              </p>
              <ul className="mt-3 space-y-2.5">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-sm text-text-muted transition-colors duration-150 ease-out hover:text-text"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-text">
                Account
              </p>
              <ul className="mt-3 space-y-2.5">
                {ACCOUNT_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-sm text-text-muted transition-colors duration-150 ease-out hover:text-text"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Nexcode. Built for CS students and self-taught developers.</p>
          <p className="font-mono text-[11px]">Execution powered by Judge0 CE.</p>
        </div>
      </Container>
    </footer>
  );
}

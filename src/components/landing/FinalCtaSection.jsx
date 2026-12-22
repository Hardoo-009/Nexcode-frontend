import { ArrowRight } from 'lucide-react';
import Button from './Button';
import Container from './Container';

export default function FinalCtaSection({ isAuthenticated }) {
  return (
    <section
      id="final-cta"
      className="border-t border-[var(--lp-border)] py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <div className="lp-card relative overflow-hidden rounded-[18px] px-6 py-14 text-center sm:px-12 sm:py-16">
          {/* Soft cyan-sky horizon radial glow inside top edge */}
          <div
            aria-hidden="true"
            className="lp-hero-aura pointer-events-none absolute inset-0"
          />
          {/* Subtle edge-masked dot grid */}
          <div
            aria-hidden="true"
            className="lp-cta-dots pointer-events-none absolute inset-0"
          />
          {/* Sharp 1px top specular hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.45) 35%, rgba(255,255,255,0.6) 50%, rgba(56,189,248,0.45) 65%, transparent 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[640px]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--lp-accent)]">
              FREE PRACTICE WORKSPACE
            </p>

            <h2 className="mt-3 font-display text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--lp-text)] sm:text-[40px]">
              Ready to write and test real code?
            </h2>

            <p className="mx-auto mt-4 max-w-[520px] text-[15.5px] leading-[1.6] text-[var(--lp-text-secondary)] sm:text-[16.5px]">
              Create a free account with email and password, pick a problem,
              and run your first submission on Judge0 CE.
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              {isAuthenticated ? (
                <Button
                  to="/problems"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <span>Open problem list</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <>
                  <Button
                    to="/signup"
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <span>Start practicing</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    to="/login"
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Log in
                  </Button>
                </>
              )}
            </div>

            <p className="mt-6 font-mono text-[11.5px] text-[var(--lp-text-muted)]">
              C++17, Java &amp; JS &nbsp;&middot;&nbsp; Isolated Judge0 CE runs
              &nbsp;&middot;&nbsp; Groq AI Tutor
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

import Button from './Button';
import Container from './Container';
import HeroCodePreview from './HeroCodePreview';

export default function HeroSection({ isAuthenticated }) {
  const primaryTo = isAuthenticated ? '/problems' : '/signup';
  const primaryLabel = isAuthenticated ? 'Open problems' : 'Start practicing';

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24"
    >
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="text-left lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-border bg-surface px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <span>JUDGE0 CE READY</span>
            </div>

            <h1 className="mt-5 font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-text md:text-[48px] xl:text-[56px]">
              Practice with a real judge and an AI that teaches.
            </h1>

            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.6] text-text-muted md:text-[18px]">
              Nexcode runs your code against visible and hidden test cases,
              tracks every submission, and gives you a context-aware AI tutor
              that helps you debug instead of writing the answer for you.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Button
                to={primaryTo}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                {primaryLabel}
              </Button>
              <Button
                href="#demo"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Try the interactive demo
              </Button>
            </div>

            <p className="mt-5 font-mono text-xs leading-[1.6] text-text-muted">
              Powered by Judge0 CE &nbsp;&middot;&nbsp; JavaScript, Java, and
              C++ &nbsp;&middot;&nbsp; No credit card required
            </p>
          </div>

          {/* Right Column */}
          <div className="relative min-w-0 lg:col-span-6">
            <div
              aria-hidden="true"
              className="nexcode-code-backlight pointer-events-none absolute -inset-6 -z-10"
            />
            <HeroCodePreview />
          </div>
        </div>
      </Container>
    </section>
  );
}

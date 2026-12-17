import Button from './Button';
import Container from './Container';
import Reveal from './Reveal';

export default function FinalCtaSection({ isAuthenticated }) {
  return (
    <section
      id="final-cta"
      className="relative overflow-hidden border-t border-border/60 py-12 md:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0"
      />
      <Container className="relative z-10">
        <Reveal>
          <div className="nexcode-card-highlight mx-auto max-w-[720px] rounded-[8px] border border-border bg-surface px-6 py-12 text-center md:px-10">
            <h2 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-text md:text-[36px]">
              Ready to write and test real code?
            </h2>

            <p className="mx-auto mt-3 max-w-[560px] text-[15px] leading-[1.6] text-text-muted md:text-[16px]">
              Create an account with your email and password, pick a problem,
              and run your first submission on Judge0 CE.
            </p>

            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              {isAuthenticated ? (
                <Button
                  to="/problems"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Go to problem list
                </Button>
              ) : (
                <>
                  <Button
                    to="/signup"
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Create free account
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
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

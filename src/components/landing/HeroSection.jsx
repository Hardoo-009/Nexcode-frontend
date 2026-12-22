import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import Button from './Button';
import Container from './Container';
import HeroWorkspaceStage from './HeroWorkspaceStage';

const EASE = [0.22, 1, 0.36, 1];

export default function HeroSection({ isAuthenticated }) {
  const primaryTo = isAuthenticated ? '/problems' : '/signup';
  const primaryLabel = isAuthenticated ? 'Open problems' : 'Start practicing';

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      {/* Atmospheric Luminous Depth Aura + Architectural Grid */}
      <div
        aria-hidden="true"
        className="lp-hero-aura pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="lp-grid-backdrop pointer-events-none absolute inset-0"
      />

      <Container className="relative z-10">
        <div className="mx-auto max-w-[760px] text-center">
          <motion.h1
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.45, ease: EASE }}
            className="font-display text-[36px] font-bold leading-[1.06] tracking-[-0.035em] text-[var(--lp-text)] sm:text-[52px] lg:text-[62px]"
          >
            Real code execution.
            <br />
            An AI tutor that teaches.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
            className="mx-auto mt-5 max-w-[580px] text-[16px] leading-[1.6] text-[var(--lp-text-secondary)] sm:text-[18px]"
          >
            Run C++, Java, and JavaScript in isolated Judge0 CE sandboxes,
            track every submission, and debug with Socratic hints on your exact
            code.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16, ease: EASE }}
            className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
            <Button
              to={primaryTo}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              href="#workspace"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Try interactive workspace
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.24, ease: EASE }}
            className="mt-5 font-mono text-[12px] tracking-[0.01em] text-[var(--lp-text-muted)]"
          >
            Judge0 CE &nbsp;&middot;&nbsp; C++, Java, JavaScript
            &nbsp;&middot;&nbsp; Groq AI Tutor &nbsp;&middot;&nbsp; Video
            Editorials
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
          className="mt-10 sm:mt-14"
        >
          <HeroWorkspaceStage />
        </motion.div>
      </Container>
    </section>
  );
}

import { motion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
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
            className="font-display text-[36px] font-bold leading-[1.06] tracking-[-0.035em] sm:text-[52px] lg:text-[62px]"
          >
            <span className="text-[#faf7f2] [[data-nexcode-theme='light']_&]:text-[#0f172a]">
              Real code execution.
            </span>
            <br />
            <span className="text-[var(--lp-accent)] [[data-nexcode-theme='light']_&]:text-[#334155]">
              An AI tutor that teaches.
            </span>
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
              <ArrowRight size={16} weight="duotone" aria-hidden="true" />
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

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.24, ease: EASE }}
            className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 font-mono text-[12px] tracking-[0.01em] text-[var(--lp-text-secondary)]"
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--lp-success)]"
              />
              <span>Judge0 CE</span>
            </span>
            <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
              &middot;
            </span>
            <span className="whitespace-nowrap">C++, Java, JavaScript</span>
            <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
              &middot;
            </span>
            <span className="whitespace-nowrap">Groq AI Tutor</span>
            <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
              &middot;
            </span>
            <span className="whitespace-nowrap">Video Editorials</span>
          </motion.div>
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

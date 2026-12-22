import { MotionConfig } from 'motion/react';
import { useSelector } from 'react-redux';
import FaqSection from '../components/landing/FaqSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import FinalCtaSection from '../components/landing/FinalCtaSection';
import HeroSection from '../components/landing/HeroSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import LandingFooter from '../components/landing/LandingFooter';
import LandingNavbar from '../components/landing/LandingNavbar';
import ProjectStatusSection from '../components/landing/ProjectStatusSection';
import '../components/landing/landing.css';

export default function LandingPage() {
  const { isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-landing min-h-screen overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[var(--lp-cta-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--lp-cta-fg)]"
        >
          Skip to main content
        </a>

        <LandingNavbar
          isAuthenticated={isAuthenticated}
          isCheckingAuth={isCheckingAuth}
        />

        <main id="main-content">
          <HeroSection isAuthenticated={isAuthenticated} />
          <FeaturesSection />
          <HowItWorksSection />
          <ProjectStatusSection />
          <FaqSection />
          <FinalCtaSection isAuthenticated={isAuthenticated} />
        </main>

        <LandingFooter />
      </div>
    </MotionConfig>
  );
}

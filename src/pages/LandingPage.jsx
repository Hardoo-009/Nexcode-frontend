import { useSelector } from 'react-redux';
import FaqSection from '../components/landing/FaqSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import FinalCtaSection from '../components/landing/FinalCtaSection';
import HeroSection from '../components/landing/HeroSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import InteractiveDemoSection from '../components/landing/InteractiveDemoSection';
import LandingFooter from '../components/landing/LandingFooter';
import LandingNavbar from '../components/landing/LandingNavbar';
import ProjectStatusSection from '../components/landing/ProjectStatusSection';

export default function LandingPage() {
  const { isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  return (
    <div className="nexcode-landing min-h-screen overflow-x-clip bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[6px] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-fg"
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
        <InteractiveDemoSection />
        <HowItWorksSection />
        <ProjectStatusSection />
        <FaqSection />
        <FinalCtaSection isAuthenticated={isAuthenticated} />
      </main>

      <LandingFooter />
    </div>
  );
}

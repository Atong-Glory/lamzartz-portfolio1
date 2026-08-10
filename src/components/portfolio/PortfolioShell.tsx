'use client';

import PortfolioLoader from '@/components/portfolio/PortfolioLoader';
import Navigation from '@/components/portfolio/Navigation';
import Footer from '@/components/portfolio/Footer';
import ScrollProgress from '@/components/portfolio/ScrollProgress';
import CustomCursor from '@/components/portfolio/CustomCursor';
import BackToTop from '@/components/portfolio/BackToTop';
import { PerformanceModeProvider } from '@/lib/PerformanceModeContext';
import PerformanceToggle from '@/components/portfolio/PerformanceToggle';
import RecruiterPanel from '@/components/portfolio/RecruiterPanel';

export default function PortfolioShell({ children }: { children: React.ReactNode }) {
  return (
    <PortfolioLoader>
      <PerformanceModeProvider>
        <div className="grain-overlay min-h-screen flex flex-col bg-background">
          <ScrollProgress />
          <CustomCursor />
          <Navigation />
          <div className="absolute top-4 right-4 z-50 flex gap-3 items-center">
            <PerformanceToggle />
            <div className="hidden md:block">
              <RecruiterPanel />
            </div>
          </div>

          <main id="main-content" className="flex-1">
            {children}
          </main>

          <Footer />
          <BackToTop />
        </div>
      </PerformanceModeProvider>
    </PortfolioLoader>
  );
}

import React, { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from './config/site';
import { AppProvider, useApp } from './lib/store';
import { useGlobalScrollEngine } from './lib/scroll';
import { Header } from './components/Header';
import { ChapterRail } from './components/ChapterRail';
import { StickyBar } from './components/StickyBar';
import { WhatsAppButton } from './components/WhatsAppButton';
import { EnquiryDrawer } from './components/EnquiryDrawer';
import { Footer } from './components/Footer';
import { SolarCanvas } from './scene/SolarCanvas';

import { HeroChapter } from './chapters/HeroChapter';
import { EcosystemChapter } from './chapters/EcosystemChapter';
import { FarmChapter } from './chapters/FarmChapter';
import { IndustryChapter } from './chapters/IndustryChapter';
import { HomeChapter } from './chapters/HomeChapter';
import { CalculatorChapter } from './chapters/CalculatorChapter';
import { ConfigurationsChapter } from './chapters/ConfigurationsChapter';
import { JourneyChapter } from './chapters/JourneyChapter';
import { ProofChapter } from './chapters/ProofChapter';
import { SubsidyChapter } from './chapters/SubsidyChapter';
import { FaqChapter } from './chapters/FaqChapter';
import { FinalCtaChapter } from './chapters/FinalCtaChapter';

import { SegmentLandingPage } from './pages/SegmentLandingPage';
import { ThankYouPage } from './pages/ThankYouPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';

const AppShell: React.FC = () => {
  const { route, deviceTier, scrollToSection } = useApp();
  const [canvasMounted, setCanvasMounted] = useState(false);

  useGlobalScrollEngine();

  // Mount 3D scene after first paint using requestIdleCallback on desktop-cinematic tier
  useEffect(() => {
    if (route !== '/' || deviceTier !== 'desktop-cinematic') {
      setCanvasMounted(false);
      return;
    }

    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setCanvasMounted(true), { timeout: 600 });
      return () => w.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(() => setCanvasMounted(true), 120);
    return () => window.clearTimeout(timer);
  }, [route, deviceTier]);

  useEffect(() => {
    if (route === '/') {
      document.title = `${siteConfig.companyName} | Solar for Homes, Farms & Industry in Tamil Nadu`;
    }
  }, [route]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteConfig.companyName,
    logo: '/assets/aistudio/05_app_icon_full_color_a520b797.png',
    telephone: siteConfig.contact.phoneDisplay,
    email: siteConfig.contact.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: siteConfig.contact.address,
      addressRegion: 'TN',
      addressCountry: 'IN',
    },
    areaServed: siteConfig.serviceDistricts,
  };

  return (
    <div className="relative min-h-screen bg-white text-[#0B1912]">
      {/* Skip links for keyboard & screen reader users */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <a
        href="#final-cta"
        onClick={(e) => {
          if (route === '/') {
            e.preventDefault();
            scrollToSection('final-cta');
          }
        }}
        className="skip-link"
      >
        Skip to enquiry form
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Header />
      <ChapterRail />

      {route === '/' && canvasMounted && (
        <SolarCanvas variant="desktop" onReady={() => ScrollTrigger.refresh()} />
      )}

      <main id="main-content" className="relative">
        {route === '/' && (
          <>
            <HeroChapter />
            <EcosystemChapter />
            <div className="relative z-20">
              <FarmChapter />
              <IndustryChapter />
              <HomeChapter />
              <CalculatorChapter />
              <ConfigurationsChapter />
              <JourneyChapter />
              <ProofChapter />
              <SubsidyChapter />
              <FaqChapter />
              <FinalCtaChapter />
            </div>
          </>
        )}

        {route !== '/' && (
          <div className="relative z-20">
            {route === '/solar-for-homes' && <SegmentLandingPage segment="home" />}
            {route === '/solar-for-farms' && <SegmentLandingPage segment="farm" />}
            {route === '/solar-for-industry' && <SegmentLandingPage segment="industry" />}
            {route === '/thank-you' && <ThankYouPage />}
            {route === '/privacy-policy' && <PrivacyPolicyPage />}
          </div>
        )}
      </main>

      <Footer />
      <StickyBar />
      <WhatsAppButton />
      <EnquiryDrawer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

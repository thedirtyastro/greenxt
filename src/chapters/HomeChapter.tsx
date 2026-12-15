import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Calculator } from 'lucide-react';
import { schemesConfig } from '../config/schemes';
import { trackEvent } from '../lib/analytics';
import { useApp, useLanguage } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';
import { SegmentMiniForm } from '../components/SegmentMiniForm';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const HomeChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollToSection, updateProgress } = useApp();
  const { t } = useLanguage();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const sync = () =>
        updateProgress({
          activeChapterId: 'home',
          activeChapterIndex: 4,
          canvasVisible: false,
          isLightSurface: true,
        });
      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: sync,
        onEnterBack: sync,
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="home-heading"
      className="bg-white py-16 sm:py-24 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#10B981]">· 03 Independent Homes</p>
              <h2 id="home-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
                {t.chapters.homeTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4F6358]">
                Cut domestic electricity bills with central subsidy support and optional hybrid battery backup for evening outages.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#0B1912]/10 py-3 text-xs sm:text-sm text-[#4F6358]">
              <span className="font-semibold text-[#0B1912]">
                Up to ₹{schemesConfig.pmSuryaGhar.slabs.maxSubsidy.toLocaleString('en-IN')} subsidy
              </span>
              <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
              <button
                type="button"
                onClick={() => scrollToSection('subsidy')}
                className="underline underline-offset-4 hover:text-[#10B981] cursor-pointer"
              >
                Eligibility
              </button>
              <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { location: 'home_chapter', label: 'calculate_savings' });
                  scrollToSection('calculator');
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#10B981] underline underline-offset-4 hover:text-[#0B1912] cursor-pointer"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Calculate savings</span>
              </button>
            </div>

            <SegmentMiniForm segment="home" ctaLabel="Get home quote" />
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src="/src/assets/images/home_villa_solar_1797326597248.jpg"
              alt="Independent South Indian villa with rooftop solar in golden hour sunlight"
              caption="Representative image"
              className="h-72 sm:h-96 lg:h-[450px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

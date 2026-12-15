import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { siteConfig } from '../config/site';
import { useApp, useLanguage } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';
import { SegmentMiniForm } from '../components/SegmentMiniForm';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const IndustryChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { updateProgress } = useApp();
  const { t } = useLanguage();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const sync = () =>
        updateProgress({
          activeChapterId: 'industry',
          activeChapterIndex: 3,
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
      id="industry"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="industry-heading"
      className="bg-[#F4F7F4] py-16 sm:py-24 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <MediaFrame
              src="/src/assets/images/industry_rooftop_solar_1797326594958.jpg"
              alt="Commercial factory and warehouse rooftop solar installation"
              caption="Representative image"
              className="h-72 sm:h-96 lg:h-[450px]"
            />
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#10B981]">· 02 Industry &amp; Commercial</p>
              <h2 id="industry-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
                {t.chapters.industryTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4F6358]">
                Non-penetrating clamps, string inverters, and DG-PV synchronization built for factory and warehouse roofs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#0B1912]/10 py-3 text-xs sm:text-sm text-[#4F6358]">
              <span>Sheet-metal &amp; RCC roofs</span>
              <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
              <span>DG-PV synchronization</span>
              {siteConfig.industrial.verified && siteConfig.industrial.largestRooftopKw && (
                <>
                  <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
                  <span className="font-mono-tech font-semibold text-[#0B1912]">
                    {siteConfig.industrial.largestRooftopKw} kW max site
                  </span>
                </>
              )}
            </div>

            <SegmentMiniForm segment="industry" ctaLabel="Request feasibility" />
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { siteConfig } from '../config/site';
import { useApp, useLanguage } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';
import { SegmentMiniForm } from '../components/SegmentMiniForm';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const FarmChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollToSection, updateProgress } = useApp();
  const { t } = useLanguage();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const sync = () =>
        updateProgress({
          activeChapterId: 'farm',
          activeChapterIndex: 2,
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
      id="farm"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="farm-heading"
      className="bg-white py-16 sm:py-24 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#10B981]">· 01 Agriculture</p>
              <h2 id="farm-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
                {t.chapters.farmTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4F6358]">
                Daytime borewell and open-well irrigation with soft-start VFD protection and zero diesel costs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#0B1912]/10 py-3 text-xs sm:text-sm text-[#4F6358]">
              <span>
                <strong className="font-mono-tech text-[#0B1912]">
                  {siteConfig.pumpRange.minHp}–{siteConfig.pumpRange.maxHp} HP
                </strong>{' '}
                DC &amp; AC pumps
              </span>
              <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
              <span>Borewell &amp; open well</span>
              <span aria-hidden="true" className="text-[#0B1912]/25">·</span>
              <button
                type="button"
                onClick={() => scrollToSection('subsidy')}
                className="underline underline-offset-4 font-semibold text-[#0B1912] hover:text-[#10B981] cursor-pointer"
              >
                Subsidy guidance
              </button>
            </div>

            <SegmentMiniForm segment="farm" ctaLabel="Check pump options" />
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src="/src/assets/images/farm_paddy_solar_1797326593327.jpg"
              alt="Solar irrigation array next to green paddy fields in Tamil Nadu"
              caption="Representative image"
              className="h-72 sm:h-96 lg:h-[450px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

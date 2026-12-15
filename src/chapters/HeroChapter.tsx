import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { useApp, useLanguage, useSegment } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SpotlightCard {
  id: SegmentType;
  label: string;
  headline: string;
  body: string;
  target: string;
}

const SPOTLIGHT_CARDS: SpotlightCard[] = [
  {
    id: 'home',
    label: 'Home Rooftop',
    headline: 'Up to ₹78,000 subsidy',
    body: 'On-grid & hybrid systems backed by Tamil Nadu net-metering and 25-yr warranties.',
    target: 'home',
  },
  {
    id: 'farm',
    label: 'Farm Irrigation',
    headline: '3–10 HP solar pumps',
    body: 'Reliable daylight water pumping for borewells and open wells with soft-start VFD.',
    target: 'farm',
  },
  {
    id: 'industry',
    label: 'Industrial Rooftop',
    headline: 'Cut daytime tariffs',
    body: 'Non-penetrating sheet-metal & RCC solar engineered for factories and cold storage.',
    target: 'industry',
  },
];

export const HeroChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { openDrawer, scrollToSection, setHeroOutOfView } = useApp();
  const { setSegment } = useSegment();
  const { t } = useLanguage();
  const [cardIdx, setCardIdx] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'bottom 25%',
        onEnter: () => setHeroOutOfView(true),
        onLeaveBack: () => setHeroOutOfView(false),
      });
    },
    { scope: sectionRef }
  );

  const currentCard = SPOTLIGHT_CARDS[cardIdx];

  const handleSegmentExplore = (seg: SegmentType, targetId: string) => {
    setSegment(seg, 'hero_glass_card');
    scrollToSection(targetId);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-surface="dark"
      aria-labelledby="hero-h1"
      className="relative z-20 bg-white p-2 sm:p-3 lg:p-4"
    >
      {/* Framed Full-Bleed Rounded Photographic Showcase (Reference Hero Pattern) */}
      <div className="relative min-h-[calc(100svh-16px)] lg:min-h-[92vh] flex flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[30px] bg-[#0A1510] text-[#F5FAF7] px-4 pt-20 pb-6 sm:px-8 sm:pt-24 sm:pb-10 lg:px-14 lg:pt-28 lg:pb-14">
        {/* Daylight-Dawn Solar Photography Backdrop */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <img
            src="/src/assets/images/hero_solar_poster_1797326592651.jpg"
            alt="Solar photovoltaic array overlooking Tamil Nadu landscape at dawn"
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,21,16,0.48) 0%, rgba(10,21,16,0.2) 38%, rgba(10,21,16,0.74) 76%, rgba(10,21,16,0.92) 100%)',
            }}
          />
        </div>

        {/* Navbar Clearance Spacer */}
        <div aria-hidden="true" className="h-4 sm:h-8 shrink-0" />

        {/* Bottom Split: Headline + CTA Left | Interactive Liquid-Glass Card Right */}
        <div className="relative z-20 mx-auto w-full max-w-[1220px] flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 lg:gap-12">
          <div className="max-w-2xl space-y-4 sm:space-y-5">
            <div className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 sm:px-4 py-1.5 backdrop-blur-md">
              <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[#F5FAF7]">
                {t.hero.kicker}
              </span>
            </div>

            <h1
              id="hero-h1"
              className="font-display font-semibold tracking-tight text-white headline-balance"
              style={{ fontSize: 'clamp(1.95rem, 4.2vw + 0.45rem, 4.1rem)', lineHeight: 1.07 }}
            >
              {t.hero.h1}
            </h1>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#E3EFE8]">
              {t.hero.subhead}
            </p>

            {/* Primary CTA Pill with Dark Arrow Circle + Quiet Calculator Link */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => openDrawer({ source: 'hero_primary' })}
                className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-6 pr-2 py-1.5 text-sm font-bold text-[#0B1912] shadow-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1912] text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { location: 'hero_secondary', label: 'calculate_savings' });
                  scrollToSection('calculator');
                }}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.secondaryCta}</span>
              </button>
            </div>
          </div>

          {/* Right Floating Liquid-Glass Showcase Card (Reference Pattern) */}
          <div className="w-full lg:w-[340px] shrink-0 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between lg:justify-end gap-2">
              <p className="lg:hidden text-[11px] text-white/75">
                {siteConfig.serviceDistricts.length}+ Districts · Free site assessment
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous solar segment"
                  onClick={() =>
                    setCardIdx((i) => (i - 1 + SPOTLIGHT_CARDS.length) % SPOTLIGHT_CARDS.length)
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next solar segment"
                  onClick={() => setCardIdx((i) => (i + 1) % SPOTLIGHT_CARDS.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="liquid-glass rounded-[22px] p-4 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#C3F238]">
                  · {currentCard.label}
                </span>
                <div className="flex gap-1.5">
                  {SPOTLIGHT_CARDS.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Select ${c.label}`}
                      onClick={() => setCardIdx(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === cardIdx ? 'w-5 bg-[#C3F238]' : 'w-1.5 bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                {currentCard.headline}
              </h2>
              <p className="text-xs leading-relaxed text-[#D2E2D9]">
                {currentCard.body}
              </p>

              <button
                type="button"
                onClick={() => handleSegmentExplore(currentCard.id, currentCard.target)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#C3F238] transition-colors cursor-pointer"
              >
                <span>Explore {currentCard.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <p className="hidden lg:block text-[11px] text-white/75 text-right">
              {siteConfig.serviceDistricts.length}+ Districts · Free site assessment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

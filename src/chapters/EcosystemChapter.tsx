import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, RotateCw } from 'lucide-react';
import { schemesConfig } from '../config/schemes';
import { motionTokens } from '../lib/motion';
import { useApp, useLanguage, useSegment } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';
import { SolarCanvas } from '../scene/SolarCanvas';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface EcosystemStage {
  step: number;
  label: string;
  title: string;
  benefit: string;
}

const STAGES: EcosystemStage[] = [
  {
    step: 1,
    label: 'Architecture',
    title: 'Matched solar plant',
    benefit: 'Sized as one system for Tamil Nadu heat and monsoon gusts.',
  },
  {
    step: 2,
    label: 'PV Modules',
    title: 'Monocrystalline cells',
    benefit: 'High-efficiency glass panels harvest more units per square foot.',
  },
  {
    step: 3,
    label: 'Mounting',
    title: 'Precision aluminum rails',
    benefit: 'Corrosion-resistant tilt rails anchored without roof leaks.',
  },
  {
    step: 4,
    label: 'DC Protection',
    title: 'Low-loss armored wiring',
    benefit: 'UV cabling, surge arrestors, and isolators protect your site.',
  },
  {
    step: 5,
    label: 'Inverter',
    title: 'Smart MPPT conversion',
    benefit: 'Converts DC harvest into clean site power with app tracking.',
  },
  {
    step: 6,
    label: 'Grid & Storage',
    title: 'Net meter & battery backup',
    benefit: 'Export daytime surplus or store backup for power outages.',
  },
  {
    step: 7,
    label: 'Commissioned',
    title: 'Tested for decades',
    benefit: 'Handed over with earthing logs, OEM warranties, and local care.',
  },
];

const STAGE_PROGRESS = [0.0, 0.26, 0.42, 0.56, 0.70, 0.84, 0.99] as const;

export const EcosystemChapter: React.FC = () => {
  const stageSectionRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);

  const { deviceTier, openDrawer, scrollToSection, updateProgress } = useApp();
  const { setSegment } = useSegment();
  const { t } = useLanguage();
  const [activeStage, setActiveStage] = useState(0);
  const [bentoTab, setBentoTab] = useState<'overview' | 'home' | 'farm' | 'industry'>('overview');

  const isDesktopPin = deviceTier === 'desktop-cinematic';

  useGSAP(
    () => {
      const stageEl = stageSectionRef.current;
      const pinEl = pinRef.current;
      if (!stageEl || !pinEl) return;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (deviceTier !== 'desktop-cinematic') return;

        ScrollTrigger.create({
          trigger: stageEl,
          start: 'top top',
          end: '+=190%',
          pin: pinEl,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: motionTokens.scrub.story,
          onLeaveBack: () => {
            updateProgress({
              ecosystemProgress: 0,
            });
          },
          onUpdate: (self) => {
            const p = self.progress;
            const stageIdx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
            setActiveStage(stageIdx);
            updateProgress({
              ecosystemProgress: p,
            });
          },
        });
      });

      return () => mm.revert();
    },
    { scope: stageSectionRef, dependencies: [deviceTier] }
  );

  const jumpToStage = (idx: number) => {
    setActiveStage(idx);
    if (isDesktopPin && stageSectionRef.current) {
      const st = ScrollTrigger.getAll().find((tr) => tr.trigger === stageSectionRef.current);
      if (st) {
        const targetScroll = st.start + ((idx + 0.3) / STAGES.length) * (st.end - st.start);
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        return;
      }
    }
    updateProgress({
      ecosystemProgress: STAGE_PROGRESS[idx] ?? 0,
    });
  };

  const current = STAGES[activeStage];

  return (
    <section id="ecosystem" aria-labelledby="ecosystem-heading">
      {/* PART 1: Clean White Editorial Overview + 4-Column Bento Grid (Farmora Pattern) */}
      <div
        data-surface="light"
        className="relative z-20 bg-white py-16 sm:py-24 text-[#0B1912]"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Pill Tab Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'overview', label: 'About GreenXT', target: null },
                { id: 'home', label: 'Home Solar', target: 'home' },
                { id: 'farm', label: 'Farm Pumps', target: 'farm' },
                { id: 'industry', label: 'Industry', target: 'industry' },
              ] as const
            ).map((tab) => {
              const active = bentoTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setBentoTab(tab.id);
                    if (tab.id !== 'overview') setSegment(tab.id, 'bento_tab');
                    if (tab.target) scrollToSection(tab.target);
                  }}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C3F238] text-[#0B1912]'
                      : 'border border-[#0B1912]/12 bg-white text-[#4F6358] hover:border-[#0B1912]/30 hover:text-[#0B1912]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 2-Column Editorial Statement */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium text-[#4F6358]">· Tamil Nadu Solar Specialists</p>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <h2
                id="ecosystem-heading"
                className="font-display text-2xl sm:text-4xl font-normal tracking-tight text-[#0B1912] headline-balance leading-[1.2]"
              >
                {t.chapters.ecosystemTitle} Built with high-efficiency panels, corrosion-proof rails, and transparent net-metering across Tamil Nadu.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#4F6358]">
                Every home, farm, and industrial roof is sized on-site using real electricity bills and water-head surveys—never guesswork.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('calculator')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#0B1912]/15 bg-white px-5 text-xs font-semibold text-[#0B1912] hover:bg-[#F4F7F4] transition-colors cursor-pointer"
              >
                <span>Estimate your savings</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 4-Column Rounded Bento Row (Photo + Light Card + Photo + Lime Card) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <MediaFrame
              src="/src/assets/images/farm_paddy_solar_1797326593327.jpg"
              alt="Solar water pumping array in Tamil Nadu farm fields"
              caption="3–10 HP Farm Solar"
              className="h-64 sm:h-80"
            />

            <article className="flex min-h-[220px] sm:h-80 flex-col justify-between rounded-[24px] bg-[#F4F7F4] p-6 border border-[#0B1912]/[0.06] gap-6">
              <div className="flex items-start justify-between gap-3">
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1912]">
                  ₹{(schemesConfig.pmSuryaGhar.slabs.maxSubsidy / 1000).toFixed(0)}k
                </div>
                <button
                  type="button"
                  aria-label="Jump to subsidy details"
                  onClick={() => scrollToSection('subsidy')}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B1912] text-white hover:scale-105 transition-transform cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-[#0B1912]">
                  PM Surya Ghar Subsidy
                </h3>
                <p className="text-xs leading-relaxed text-[#4F6358]">
                  Direct central benefit transfer up to ₹78,000 for eligible residential homeowners on grid-connected systems.
                </p>
              </div>
            </article>

            <MediaFrame
              src="/src/assets/images/home_villa_solar_1797326597248.jpg"
              alt="Rooftop solar system on an independent South Indian home"
              caption="Home & Hybrid Backup"
              className="h-64 sm:h-80"
            />

            <article className="flex min-h-[220px] sm:h-80 flex-col justify-between rounded-[24px] bg-[#C3F238] p-6 text-[#0B1912] gap-6">
              <div className="flex items-start justify-between gap-3">
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  25 yrs
                </div>
                <button
                  type="button"
                  aria-label="Jump to warranty details"
                  onClick={() => scrollToSection('proof')}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B1912] text-white hover:scale-105 transition-transform cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-sm font-bold">
                  Linear Output Warranty
                </h3>
                <p className="text-xs leading-relaxed text-[#0B1912]/80">
                  Engineered for 48-hour regional dispatch across 8+ Tamil Nadu districts with app generation tracking.
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* PART 2: Interactive 3D System Anatomy Band (Dark Obsidian Showcase Frame) */}
      <div
        id="ecosystem-3d"
        ref={stageSectionRef}
        data-surface="dark"
        className="relative bg-[#07110C] text-[#F5FAF7]"
      >
        <div
          ref={pinRef}
          className={`relative z-20 mx-auto flex max-w-[1220px] flex-col justify-between px-4 pt-24 pb-14 sm:px-6 sm:pt-24 sm:pb-16 lg:px-8 lg:py-24 ${
            isDesktopPin ? 'lg:min-h-screen' : ''
          }`}
        >
          <div className="max-w-xl space-y-2">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C3F238]">
              Interactive 3D System Anatomy
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Every component, matched end to end.
            </h3>
          </div>

          {isDesktopPin ? (
            /* Desktop Pinned Stage Card + Frosted Glass Tab Container */
            <div className="my-auto grid grid-cols-12 items-center gap-6 py-6">
              <div className="col-span-4 liquid-glass rounded-[24px] p-6 space-y-4">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#C3F238]">
                  0{current.step} · {current.label}
                </p>
                <h4 className="font-display text-2xl font-bold leading-snug text-white">
                  {current.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#D2E2D9]">{current.benefit}</p>

                <button
                  type="button"
                  onClick={() => openDrawer({ source: 'ecosystem_chapter' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-5 pr-2 py-1 text-xs font-bold text-[#0B1912] transition-all cursor-pointer"
                >
                  <span>Design my system</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1912] text-white">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </div>

              <div className="col-span-5" aria-hidden="true" />

              <div
                className="col-span-3 liquid-glass rounded-[22px] p-2.5 flex flex-col gap-1"
                role="tablist"
                aria-label="Solar system components"
              >
                {STAGES.map((st, idx) => {
                  const active = idx === activeStage;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => jumpToStage(idx)}
                      className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-left text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#C3F238] text-[#0B1912] font-bold shadow-sm'
                          : 'text-[#E3EFE8] hover:bg-white/10'
                      }`}
                    >
                      <span className={`font-mono-tech mr-2 ${active ? 'text-[#0B1912]' : 'text-[#C3F238]'}`}>
                        0{st.step}
                      </span>
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Mobile & Tablet Inline Interactive 3D Viewport + Stage Selector */
            <div className="mt-6 space-y-5">
              <div className="relative h-[270px] sm:h-[340px] md:h-[400px] w-full overflow-hidden rounded-[22px] border border-white/12 bg-[#050C08]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(65% 65% at 50% 42%, rgba(94, 234, 212, 0.12) 0%, rgba(195, 242, 56, 0.05) 45%, rgba(5, 12, 8, 0) 78%)',
                  }}
                />
                <SolarCanvas variant="inline" />

                {/* Corner status & drag cues (solid dark pill, no backdrop-blur over WebGL) */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full border border-white/12 bg-[#0B1912]/90 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#C3F238]">
                    0{current.step} · {current.label}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0B1912]/90 px-3 py-1 text-[11px] font-medium text-[#D2E2D9]">
                    <RotateCw className="h-3 w-3 text-[#C3F238]" aria-hidden="true" />
                    <span>Drag to rotate</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="System stages">
                {STAGES.map((st, idx) => {
                  const active = idx === activeStage;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => jumpToStage(idx)}
                      className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#C3F238] text-[#0B1912]'
                          : 'border border-white/15 bg-white/5 text-[#E3EFE8] hover:bg-white/10'
                      }`}
                    >
                      <span className="font-mono-tech mr-1.5">0{st.step}</span>
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>

              <article className="liquid-glass rounded-[22px] p-5 sm:p-6 space-y-4">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#C3F238]">
                  0{current.step} · {current.label}
                </p>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {current.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#D2E2D9]">{current.benefit}</p>
                <button
                  type="button"
                  onClick={() => openDrawer({ source: 'ecosystem_chapter_mobile' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-5 pr-2 py-1 text-xs font-bold text-[#0B1912] transition-all cursor-pointer"
                >
                  <span>Design my system</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1912] text-white">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </article>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

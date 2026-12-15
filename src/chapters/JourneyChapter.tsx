import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { installStepsConfig } from '../config/installSteps';
import { siteConfig } from '../config/site';
import { useApp, useLanguage } from '../lib/store';
import { MediaFrame } from '../components/MediaFrame';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const JourneyChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { openDrawer, updateProgress } = useApp();
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = installStepsConfig.steps;
  const activeStep = steps[activeIndex];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'journey',
          activeChapterIndex: 7,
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
      id="journey"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="journey-heading"
      className="bg-[#F4F7F4] text-[#0B1912] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-medium text-[#10B981]">
              · 11-Step Process · {siteConfig.typicalTotalDuration}
            </p>
            <h2 id="journey-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
              {t.chapters.journeyTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openDrawer({ source: 'journey_start_step_1' })}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-5 pr-1.5 py-1 text-xs sm:text-sm font-bold text-[#0B1912] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start with Step 1</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B1912] text-white">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Step Selector Strip / List */}
          <div className="lg:col-span-5">
            <div className="flex lg:grid lg:grid-cols-1 gap-1.5 overflow-x-auto pb-2 lg:pb-0">
              {steps.map((step, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={step.number}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex shrink-0 items-center justify-between gap-3 rounded-full lg:rounded-xl px-4 py-2.5 text-left transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#C3F238] text-[#0B1912] font-bold shadow-sm'
                        : 'bg-white/70 border border-[#0B1912]/[0.06] text-[#4F6358] hover:bg-white hover:text-[#0B1912]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`font-mono-tech text-xs font-bold shrink-0 ${isCurrent ? 'text-[#0B1912]' : 'text-[#10B981]'}`}>
                        {String(step.number).padStart(2, '0')}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold whitespace-nowrap lg:truncate">
                        {step.title}
                      </span>
                    </div>
                    <span className={`hidden lg:inline font-mono-tech text-[11px] shrink-0 ${isCurrent ? 'text-[#0B1912]/70' : 'text-[#4F6358]'}`}>
                      {step.duration}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Step Spotlight Card */}
          <div className="lg:col-span-7 editorial-card-white rounded-[24px] p-4 sm:p-5 space-y-5">
            <MediaFrame
              src={activeStep.image}
              alt={activeStep.title}
              caption={`Step ${String(activeStep.number).padStart(2, '0')} · ${activeStep.duration}`}
              className="h-64 sm:h-80 w-full"
            />
            <div className="px-1 sm:px-2 pb-2 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-[#10B981]">
                  <span>STEP {String(activeStep.number).padStart(2, '0')} OF 11</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStep.duration}</span>
                  {activeStep.isSubsidyOrApproval && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0B1912] font-bold">Approvals &amp; subsidy</span>
                    </>
                  )}
                </div>

                <div className="flex lg:hidden items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous step"
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    disabled={activeIndex === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0B1912]/15 bg-[#F4F7F4] text-[#0B1912] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next step"
                    onClick={() => setActiveIndex((i) => Math.min(steps.length - 1, i + 1))}
                    disabled={activeIndex === steps.length - 1}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0B1912]/15 bg-[#F4F7F4] text-[#0B1912] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1912]">{activeStep.title}</h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#4F6358]">{activeStep.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

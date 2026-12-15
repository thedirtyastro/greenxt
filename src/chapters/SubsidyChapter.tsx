import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Check, Factory, Landmark, Sprout } from 'lucide-react';
import { schemesConfig } from '../config/schemes';
import { useApp, useLanguage } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const SubsidyChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { openDrawer, updateProgress } = useApp();
  const { t } = useLanguage();
  const { pmSuryaGhar, pmKusum, industryRules, disclaimer } = schemesConfig;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'subsidy',
          activeChapterIndex: 9,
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
      id="subsidy"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="subsidy-heading"
      className="bg-[#F4F7F4] py-24 lg:py-32 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[#10B981]">
            · Schemes &amp; Financing
          </p>
          <h2
            id="subsidy-heading"
            className="font-display text-3xl sm:text-5xl font-semibold tracking-tight headline-balance leading-[1.12]"
          >
            {t.chapters.subsidyTitle}
          </h2>
        </div>

        {/* Multi-Card Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bento Card 1: PM Surya Ghar Slabs (7 cols) */}
          <article className="lg:col-span-7 editorial-card-white rounded-[28px] p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 sm:gap-8">
            <div className="space-y-2.5">
              <p className="text-xs font-mono-tech text-[#4F6358]">
                Home Subsidy · {pmSuryaGhar.source} · {pmSuryaGhar.asOf}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {pmSuryaGhar.name}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#4F6358]">
                {pmSuryaGhar.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                { kw: '1 kW', amt: `₹${pmSuryaGhar.slabs.kw1.toLocaleString('en-IN')}`, lime: false },
                { kw: '2 kW', amt: `₹${pmSuryaGhar.slabs.kw2.toLocaleString('en-IN')}`, lime: false },
                { kw: '3+ kW', amt: `₹${pmSuryaGhar.slabs.kw3AndAbove.toLocaleString('en-IN')}`, lime: true },
              ].map((slab) => (
                <div
                  key={slab.kw}
                  className={`rounded-2xl px-4 py-5 text-center border ${
                    slab.lime
                      ? 'bg-[#C3F238] border-[#B3E524] text-[#0B1912]'
                      : 'bg-[#F4F7F4] border-[#0B1912]/[0.06] text-[#0B1912]'
                  }`}
                >
                  <div className="font-mono-tech text-xs font-semibold opacity-75">{slab.kw}</div>
                  <div className="mt-1.5 font-mono-tech text-lg sm:text-2xl font-bold tabular-nums">
                    {slab.amt}
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Bento Card 2: Solar Loan Highlight Card (5 cols - Solar Lime) */}
          <article className="lg:col-span-5 rounded-[28px] bg-[#C3F238] p-5 sm:p-8 lg:p-10 text-[#0B1912] flex flex-col justify-between gap-6 sm:gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1912]/80">
                <Landmark className="h-5 w-5" aria-hidden="true" />
                <span>Financing Option</span>
              </div>
              <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                ~{pmSuryaGhar.loan.interestRatePercent}% p.a.
              </div>
              <h3 className="font-display text-2xl font-bold">Residential Solar Loan</h3>
              <p className="text-base leading-relaxed text-[#0B1912]/85">
                {pmSuryaGhar.loan.note}
              </p>
            </div>

            <button
              type="button"
              onClick={() => openDrawer({ source: 'subsidy_loan_card', segment: 'home' })}
              className="inline-flex min-h-[48px] w-fit items-center gap-2.5 rounded-full bg-[#0B1912] hover:bg-[#163023] pl-6 pr-2 py-1.5 text-sm font-bold text-white transition-colors cursor-pointer"
            >
              <span>Check subsidy &amp; loan</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0B1912]">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </article>

          {/* Bento Card 3: Homeowner Eligibility Card (5 cols) */}
          <article className="lg:col-span-5 editorial-card-white rounded-[28px] p-5 sm:p-8 lg:p-9 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#10B981]">· Eligibility</p>
              <h3 className="font-display text-xl sm:text-2xl font-bold">Who qualifies for PM Surya Ghar</h3>
            </div>
            <ul className="space-y-3.5 text-sm sm:text-base text-[#4F6358]">
              {pmSuryaGhar.eligibility.map((rule) => (
                <li key={rule} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Bento Card 4: Direct Bank Transfer 5-Step Flow Card (7 cols) */}
          <article className="lg:col-span-7 editorial-card-white rounded-[28px] p-5 sm:p-8 lg:p-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#10B981]">· Portal Workflow</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold">
                  5 steps to direct bank credit
                </h3>
              </div>
              <span className="text-xs font-medium text-[#4F6358]">
                Steps 01–04 handled by GreenXT
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {pmSuryaGhar.portalSteps.map((st) => (
                <div
                  key={st.step}
                  className="rounded-2xl border border-[#0B1912]/[0.07] bg-[#F4F7F4] p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between text-xs font-mono-tech">
                    <span className="font-bold text-[#10B981]">0{st.step}</span>
                    {st.greenxtHandles && (
                      <span className="font-semibold text-[#0B1912]">Managed</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="font-display text-sm font-bold leading-snug">{st.title}</div>
                    <p className="text-xs leading-relaxed text-[#4F6358]">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Bento Card 5: Farm Solar PM-KUSUM (6 cols) */}
          <article className="lg:col-span-6 editorial-card-white rounded-[28px] p-5 sm:p-8 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#4F6358]">
                <Sprout className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                Farm · {pmKusum.source}
              </span>
              {!pmKusum.verified && (
                <span className="text-xs font-semibold text-[#B45309]">Check current rules</span>
              )}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold">{pmKusum.name}</h3>
            <p className="text-sm sm:text-base text-[#4F6358] leading-relaxed">
              {pmKusum.guidanceNote} — {pmKusum.unverifiedNote}
            </p>
          </article>

          {/* Bento Card 6: Industry & Commercial Tariff Rules (6 cols) */}
          <article className="lg:col-span-6 editorial-card-white rounded-[28px] p-5 sm:p-8 space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#4F6358]">
              <Factory className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
              Industry · {industryRules.source}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold">{industryRules.name}</h3>
            <p className="text-sm sm:text-base text-[#4F6358] leading-relaxed">
              {industryRules.note}
            </p>
          </article>
        </div>

        <p className="text-xs sm:text-sm text-[#4F6358]">{disclaimer}</p>
      </div>
    </section>
  );
};

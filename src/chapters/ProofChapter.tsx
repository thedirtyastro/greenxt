import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { proofConfig, type SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { useApp, useLanguage, useSegment } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const ProofChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { openDrawer, updateProgress } = useApp();
  const { segment } = useSegment();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<'all' | SegmentType>('all');

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'proof',
          activeChapterIndex: 8,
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

  // Content-integrity gate: customer photos, testimonials, partner credentials, and bill proofs
  // render strictly when verified: true in src/config/proof.ts (showGallery requires >= 3 verified projects).
  const verifiedProjects = proofConfig.projects.filter((p) => p.verified);
  const verifiedTestimonials = proofConfig.testimonials.filter((item) => item.verified);
  const verifiedCredentials = proofConfig.credentials.filter((c) => c.verified);
  const verifiedBills = proofConfig.billExamples.filter((b) => b.verified);

  const visibleProjects =
    filter === 'all' ? verifiedProjects : verifiedProjects.filter((p) => p.segment === filter);

  const showGallery = verifiedProjects.length >= 3;

  return (
    <section
      id="proof"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="proof-heading"
      className="bg-white py-24 lg:py-32 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#10B981]">
              · Assurance &amp; Coverage
            </p>
            <h2
              id="proof-heading"
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight headline-balance leading-[1.12]"
            >
              {t.chapters.proofTitle}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {showGallery && (
              <button
                type="button"
                onClick={() => setFilter(segment !== 'none' ? segment : 'all')}
                className="min-h-[48px] rounded-full border border-[#0B1912]/15 px-6 text-sm font-semibold text-[#0B1912] hover:bg-[#F4F7F4] transition-colors cursor-pointer"
              >
                See a project like yours
              </button>
            )}
            <button
              type="button"
              onClick={() => openDrawer({ source: 'proof_section' })}
              className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-6 pr-2 py-1.5 text-sm font-bold text-[#0B1912] transition-all cursor-pointer"
            >
              <span>Get a quote</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1912] text-white">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>

        {/* Large, High-Legibility Assurance Bento Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card 1: Large Warranties Card */}
          <article className="lg:col-span-7 rounded-[28px] bg-[#F4F7F4] border border-[#0B1912]/[0.07] p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <span>OEM &amp; Workmanship Assurance</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1912]">
                  Warranties built for multi-decade output
                </h3>
              </div>
              <div className="hidden sm:block text-right shrink-0">
                <div className="font-display text-4xl font-bold tracking-tight text-[#0B1912] tabular-nums">
                  25 yrs
                </div>
                <p className="text-xs font-medium text-[#4F6358]">Module performance</p>
              </div>
            </div>

            <dl className="divide-y divide-[#0B1912]/10 text-sm sm:text-base">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6 py-4">
                <dt className="font-medium text-[#4F6358] shrink-0">PV Modules</dt>
                <dd className="font-semibold text-[#0B1912] sm:text-right">
                  {siteConfig.warranty.modulePerformance}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6 py-4">
                <dt className="font-medium text-[#4F6358] shrink-0">Inverters</dt>
                <dd className="font-semibold text-[#0B1912] sm:text-right">
                  {siteConfig.warranty.inverter}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6 pt-4">
                <dt className="font-medium text-[#4F6358] shrink-0">Workmanship</dt>
                <dd className="font-semibold text-[#0B1912] sm:text-right">
                  {siteConfig.warranty.workmanship}
                </dd>
              </div>
            </dl>
          </article>

          {/* Card 2: Large After-Sales Dispatch & Care Card */}
          <article className="lg:col-span-5 editorial-card-white rounded-[28px] p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                <Wrench className="h-5 w-5" aria-hidden="true" />
                <span>Local After-Sales Support</span>
              </div>
              <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0B1912] tabular-nums">
                48 hrs
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1912]">
                On-site regional service dispatch
              </h3>
              <p className="text-base leading-relaxed text-[#4F6358]">
                {siteConfig.warranty.serviceResponseTime}. {siteConfig.warranty.monitoring}.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F4F7F4] p-5 border border-[#0B1912]/[0.06]">
              <p className="text-sm leading-relaxed text-[#0B1912]">
                <strong className="font-semibold">Simple upkeep:</strong> {siteConfig.maintenanceNote}
              </p>
            </div>
          </article>

          {/* Card 3: Full-Width Large Service Coverage & Districts Showcase */}
          <article className="lg:col-span-12 rounded-[28px] bg-[#C3F238] p-5 sm:p-8 lg:p-10 text-[#0B1912] space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1912]/80">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                  <span>Tamil Nadu Regional Coverage</span>
                </div>
                <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                  Active engineering &amp; service across {siteConfig.serviceDistricts.length}+ districts
                </h3>
                <p className="text-base text-[#0B1912]/85 leading-relaxed">
                  Select your region to request a local roof inspection, borewell water-head survey, or net-metering consultation.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openDrawer({ source: 'coverage_card' })}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0B1912] hover:bg-[#163023] px-6 text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Check your area</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {siteConfig.serviceDistricts.map((district) => (
                <button
                  key={district}
                  type="button"
                  onClick={() => openDrawer({ source: `coverage_${district.toLowerCase()}` })}
                  className="group flex items-center justify-between gap-2 rounded-2xl bg-white/85 hover:bg-white px-4 sm:px-5 py-4 text-left transition-all cursor-pointer border border-[#0B1912]/10 min-w-0"
                >
                  <div className="min-w-0">
                    <div className="font-display text-base sm:text-lg font-bold text-[#0B1912] truncate">
                      {district}
                    </div>
                    <div className="text-xs font-medium text-[#0B1912]/70">
                      Site visit &amp; service
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B1912]/10 text-[#0B1912] group-hover:bg-[#0B1912] group-hover:text-white transition-colors">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </article>
        </div>

        {/* Verified Installations Gallery */}
        {showGallery && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-bold">Verified Installations</h3>
              <div className="flex gap-2">
                {(['all', 'home', 'farm', 'industry'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`min-h-[40px] rounded-full px-4 text-sm font-semibold capitalize cursor-pointer ${
                      filter === f
                        ? 'bg-[#0B1912] text-white'
                        : 'bg-[#F4F7F4] text-[#4F6358] border border-[#0B1912]/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProjects.map((proj) => (
                <article key={proj.id} className="editorial-card-white overflow-hidden rounded-[24px]">
                  <img
                    src={proj.image}
                    alt={`${proj.capacityKw} kW ${proj.segment} solar installation in ${proj.district}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-52 w-full object-cover"
                  />
                  <div className="p-6 space-y-1.5">
                    <h4 className="font-display text-lg font-bold">{proj.title}</h4>
                    <p className="text-sm text-[#4F6358]">
                      {proj.district} · {proj.capacityKw} kW · {proj.year}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {verifiedTestimonials.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {verifiedTestimonials.map((item) => (
              <blockquote key={item.id} className="rounded-[24px] bg-[#F4F7F4] p-7 space-y-3">
                <p className="text-base text-[#0B1912]">“{item.quote}”</p>
                <footer className="text-sm text-[#4F6358]">
                  {item.name} · {item.location} · {item.segment}
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        {verifiedCredentials.length > 0 && (
          <div className="border-t border-[#0B1912]/10 pt-5 flex flex-wrap gap-6 text-sm text-[#4F6358]">
            {verifiedCredentials.map((cred) => (
              <span key={cred.id}>
                <strong className="text-[#0B1912]">{cred.title}</strong> ({cred.issuer})
              </span>
            ))}
          </div>
        )}

        {verifiedBills.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {verifiedBills.map((bill) => (
              <div key={bill.id} className="rounded-[24px] bg-[#F4F7F4] p-6 space-y-1">
                <p className="text-sm text-[#4F6358]">{bill.district} · {bill.systemKw} kW ({bill.period})</p>
                <p className="font-mono-tech text-xl font-bold text-[#10B981]">
                  {bill.beforeAmount} → {bill.afterAmount}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

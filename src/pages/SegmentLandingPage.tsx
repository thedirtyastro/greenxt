import React, { useEffect } from 'react';
import type { SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { useApp } from '../lib/store';
import { LeadForm } from '../components/LeadForm';
import { MediaFrame } from '../components/MediaFrame';
import { SegmentBrandBadge } from '../components/BrandMark';
import { CalculatorChapter } from '../chapters/CalculatorChapter';
import { ProofChapter } from '../chapters/ProofChapter';
import { SubsidyChapter } from '../chapters/SubsidyChapter';
import { FaqChapter } from '../chapters/FaqChapter';
import { FinalCtaChapter } from '../chapters/FinalCtaChapter';

interface SegmentLandingPageProps {
  segment: SegmentType;
}

const LANDING_COPY: Record<
  SegmentType,
  {
    kicker: string;
    h1: string;
    subhead: string;
    image: string;
    alt: string;
    title: string;
    description: string;
  }
> = {
  home: {
    kicker: 'Residential Solar · Tamil Nadu',
    h1: 'Rooftop solar for independent homes in Tamil Nadu.',
    subhead:
      'Lower your electricity bills with PM Surya Ghar central subsidy guidance up to ₹78,000 and hybrid battery backup options for power cuts.',
    image: '/src/assets/images/home_villa_solar_1797326597248.jpg',
    alt: 'Independent house in Tamil Nadu with rooftop solar installation',
    title: 'Solar for Homes in Tamil Nadu | GreenXT Solution',
    description:
      'Residential rooftop solar installation, PM Surya Ghar subsidy support up to ₹78,000, and free site assessment in Tamil Nadu.',
  },
  farm: {
    kicker: 'Agricultural Solar · Tamil Nadu',
    h1: 'Solar irrigation pumps built for Tamil Nadu farms.',
    subhead: `Run ${siteConfig.pumpRange.minHp} to ${siteConfig.pumpRange.maxHp} HP borewell or open-well pumps reliably during daylight without diesel costs.`,
    image: '/src/assets/images/farm_paddy_solar_1797326593327.jpg',
    alt: 'Solar pumping system beside Tamil Nadu paddy fields',
    title: 'Solar Water Pumps for Farms in Tamil Nadu | GreenXT Solution',
    description:
      '3 to 10 HP solar water pump sizing and installation for borewells and open wells across Tamil Nadu.',
  },
  industry: {
    kicker: 'Commercial & Industrial Solar · Tamil Nadu',
    h1: 'Cut daytime power costs for your factory or warehouse.',
    subhead:
      'Engineered rooftop PV systems with non-penetrating mounting, string inverters, and a detailed engineering feasibility study.',
    image: '/src/assets/images/industry_rooftop_solar_1797326594958.jpg',
    alt: 'Factory and warehouse rooftop solar installation',
    title: 'Solar for Industry & Factories in Tamil Nadu | GreenXT Solution',
    description:
      'Commercial and industrial rooftop solar EPC and feasibility studies across Tamil Nadu.',
  },
};

export const SegmentLandingPage: React.FC<SegmentLandingPageProps> = ({ segment }) => {
  const { setSegment, navigate } = useApp();
  const copy = LANDING_COPY[segment];

  useEffect(() => {
    setSegment(segment, 'landing_route');
    document.title = copy.title;
  }, [segment, copy.title, setSegment]);

  return (
    <div>
      {/* Above-the-fold Hero + Form */}
      <section className="relative bg-[#030806] pt-28 sm:pt-32 pb-16 text-[#F3FAF6]">
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full opacity-35 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(94,234,212,0.22) 0%, rgba(16,185,129,0.06) 55%, transparent 75%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="text-xs font-medium text-[#5EEAD4] hover:underline"
            >
              ← Back to overview
            </a>
            <SegmentBrandBadge segment={segment} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#5EEAD4]">
                {copy.kicker}
              </p>
              <h1
                className="font-display font-bold tracking-tight headline-balance"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw + 0.5rem, 3.4rem)', lineHeight: 1.08 }}
              >
                {copy.h1}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#C2D6CB]">
                {copy.subhead}
              </p>

              <MediaFrame
                src={copy.image}
                alt={copy.alt}
                caption="Representative image"
                priority
                className="h-64 sm:h-72"
              />
            </div>

            <div className="lg:col-span-6 liquid-glass rounded-[22px] p-6 sm:p-8">
              <h2 className="font-display text-xl sm:text-2xl font-bold mb-4">
                Request your free {segment} assessment
              </h2>
              <LeadForm
                sourceLabel={`landing_${segment}`}
                initialSegment={segment}
                theme="dark"
                compactHeader
              />
            </div>
          </div>
        </div>
      </section>

      <CalculatorChapter />
      <ProofChapter />
      <SubsidyChapter />
      <FaqChapter />
      <FinalCtaChapter />
    </div>
  );
};

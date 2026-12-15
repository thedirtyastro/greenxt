import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { motionTokens } from '../lib/motion';
import { useApp, useLanguage, useSegment } from '../lib/store';
import { LeadForm } from '../components/LeadForm';
import { BrandMark } from '../components/BrandMark';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const FinalCtaChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLImageElement | null>(null);
  const { deviceTier, updateProgress } = useApp();
  const { segment } = useSegment();
  const { t } = useLanguage();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'final-cta',
          activeChapterIndex: 11,
          canvasVisible: false,
          isLightSurface: false,
        });

      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom bottom',
        onEnter: sync,
        onEnterBack: sync,
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (deviceTier !== 'desktop-cinematic') return;

        ScrollTrigger.create({
          trigger: section,
          start: 'top 80%',
          end: 'bottom bottom',
          scrub: motionTokens.scrub.story,
          onUpdate: (self) => {
            if (bgRef.current) {
              gsap.set(bgRef.current, { scale: 1.08 - self.progress * 0.08 });
            }
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [deviceTier] }
  );

  return (
    <section
      id="final-cta"
      ref={sectionRef}
      data-surface="dark"
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden bg-[#030806] py-20 lg:py-28 text-[#F3FAF6]"
    >
      <div className="pointer-events-none absolute inset-0">
        <img
          ref={bgRef}
          src="/src/assets/images/closing_solar_horizon_1797326597336.jpg"
          alt="Solar installation overlooking Tamil Nadu hills at dusk"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,8,6,0.88) 0%, rgba(3,8,6,0.68) 50%, rgba(3,8,6,0.98) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3.5">
          <BrandMark variant="dark" size="sm" />
          <h2 id="final-cta-heading" className="font-display text-3xl sm:text-5xl font-semibold tracking-tight headline-balance">
            {t.chapters.finalHeadline}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Concise Contact */}
          <div className="lg:col-span-5 liquid-glass rounded-[24px] p-6 sm:p-7 space-y-5">
            <h3 className="font-display text-lg font-bold">Tamil Nadu Engineering Desk</h3>

            <dl className="space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#C3F238] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] text-[#A4BDB0]">Phone</dt>
                  <dd>
                    <a
                      href={`tel:${siteConfig.contact.phoneHref}`}
                      onClick={() => trackEvent('call_click', { location: 'final_cta' })}
                      className="font-mono-tech font-semibold hover:text-[#C3F238]"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="h-4 w-4 text-[#C3F238] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] text-[#A4BDB0]">WhatsApp</dt>
                  <dd>
                    <a
                      href={buildWhatsAppUrl({ segment })}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('whatsapp_click', { location: 'final_cta', segment })}
                      className="font-semibold text-[#C3F238] hover:underline"
                    >
                      Message on WhatsApp
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#C3F238] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] text-[#A4BDB0]">Email</dt>
                  <dd>
                    <a href={`mailto:${siteConfig.contact.email}`} className="hover:underline">
                      {siteConfig.contact.email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C3F238] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] text-[#A4BDB0]">Office</dt>
                  <dd>{siteConfig.contact.address}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-[#C3F238] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] text-[#A4BDB0]">Hours</dt>
                  <dd>{siteConfig.contact.openingHours}</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right: 3-Step Lead Form */}
          <div className="lg:col-span-7 liquid-glass rounded-[24px] p-6 sm:p-8">
            <LeadForm sourceLabel="final_cta" theme="dark" />
          </div>
        </div>
      </div>
    </section>
  );
};

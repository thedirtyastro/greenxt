import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Minus, Phone, Plus } from 'lucide-react';
import { pricingConfig } from '../config/pricing';
import { schemesConfig } from '../config/schemes';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { useApp, useLanguage, useSegment } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FaqItem {
  id: number;
  q: string;
  a: string;
}

export const FaqChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollToSection, updateProgress } = useApp();
  const { segment } = useSegment();
  const { t } = useLanguage();
  const [openIds, setOpenIds] = useState<number[]>([1]);
  const [showAll, setShowAll] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'faq',
          activeChapterIndex: 10,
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

  const faqs: FaqItem[] = [
    {
      id: 1,
      q: 'How much does a solar system cost?',
      a: `Indicative residential on-grid prices run ₹${(pricingConfig.homeOnGridPerKw[0].minPerKw / 1000).toFixed(0)}k–₹${(pricingConfig.homeOnGridPerKw[0].maxPerKw / 1000).toFixed(0)}k per kW (1–2 kW) and ₹${(pricingConfig.homeOnGridPerKw[1].minPerKw / 1000).toFixed(0)}k–₹${(pricingConfig.homeOnGridPerKw[1].maxPerKw / 1000).toFixed(0)}k per kW (2–3 kW) before subsidy. Eligible homes reduce net cost by up to ₹78,000.`,
    },
    {
      id: 2,
      q: 'How much can I save?',
      a: 'Savings depend on roof yield, sanctioned load, and Tamil Nadu tariff slab (including 100 free bi-monthly domestic units). Use the savings calculator above for an instant range.',
    },
    {
      id: 3,
      q: 'Do I get a subsidy, and how?',
      a: `${schemesConfig.pmSuryaGhar.summary} GreenXT handles portal registration, DISCOM feasibility, and inspection documentation.`,
    },
    {
      id: 4,
      q: 'How long does installation take?',
      a: `On-site mounting takes 2–4 days; end-to-end commissioning completes in ${siteConfig.typicalTotalDuration}.`,
    },
    {
      id: 5,
      q: 'What happens during a power cut?',
      a: 'Standard on-grid inverters shut down during grid outages for technician safety. Off-grid and hybrid systems switch to battery backup.',
    },
    {
      id: 6,
      q: 'Can solar run my farm pump?',
      a: `Yes. GreenXT supplies ${siteConfig.pumpRange.minHp}–${siteConfig.pumpRange.maxHp} HP DC and AC solar pumping systems sized to your water depth.`,
    },
    {
      id: 7,
      q: 'What happens on cloudy days and at night?',
      a: 'Generation drops under heavy clouds and pauses at night; on-grid systems draw from the DISCOM grid, while hybrid/off-grid systems use batteries.',
    },
    {
      id: 8,
      q: 'What maintenance does it need?',
      a: siteConfig.maintenanceNote,
    },
    {
      id: 9,
      q: 'What warranty do I get?',
      a: `${siteConfig.warranty.modulePerformance}, ${siteConfig.warranty.inverter}, and ${siteConfig.warranty.workmanship}.`,
    },
    {
      id: 10,
      q: 'Is my roof suitable?',
      a: 'During our free assessment, engineers verify shadow-free space (~100 sq ft/kW), structural strength, and earthing.',
    },
    {
      id: 11,
      q: 'How is the system monitored?',
      a: siteConfig.warranty.monitoring,
    },
    {
      id: 12,
      q: 'How do I pay, and is financing available?',
      a: `${siteConfig.paymentOptions} ${schemesConfig.pmSuryaGhar.loan.note}`,
    },
  ];

  const visibleFaqs = showAll ? faqs : faqs.slice(0, 6);

  const toggleItem = (id: number) => {
    setOpenIds((prev) => {
      const opening = !prev.includes(id);
      if (opening) trackEvent('faq_open', { questionId: id });
      return opening ? [...prev, id] : prev.filter((x) => x !== id);
    });
  };

  return (
    <section
      id="faq"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="faq-heading"
      className="bg-white border-t border-[#0B1912]/10 py-20 lg:py-28 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        {/* Clean 2-Column Editorial Split matching Sunvolt FAQ UI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#10B981]">· FAQ</p>
              <h2 id="faq-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
                {t.chapters.faqTitle}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#4F6358]">
                Speak with a Tamil Nadu engineer in English or Tamil about your roof, borewell, or plant load.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl({ segment })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'faq_aside', segment })}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] px-5 text-xs font-bold text-[#0B1912] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${siteConfig.contact.phoneHref}`}
                onClick={() => trackEvent('call_click', { location: 'faq_aside' })}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#0B1912]/15 bg-white px-5 text-xs font-semibold text-[#0B1912] hover:bg-[#F4F7F4] transition-colors"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{siteConfig.contact.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="divide-y divide-[#0B1912]/12 border-t border-b border-[#0B1912]/12">
              {visibleFaqs.map((item) => {
                const isOpen = openIds.includes(item.id);
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left font-display text-sm sm:text-base font-semibold text-[#0B1912] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 shrink-0 text-[#0B1912]" aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-[#4F6358]" aria-hidden="true" />
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-xs sm:text-sm leading-relaxed text-[#4F6358] space-y-2">
                            <p>{item.a}</p>
                            {item.id === 2 && (
                              <button
                                type="button"
                                onClick={() => scrollToSection('calculator')}
                                className="text-xs font-bold text-[#10B981] underline underline-offset-4 cursor-pointer"
                              >
                                Open savings calculator
                              </button>
                            )}
                            {item.id === 3 && (
                              <button
                                type="button"
                                onClick={() => scrollToSection('subsidy')}
                                className="text-xs font-bold text-[#10B981] underline underline-offset-4 cursor-pointer"
                              >
                                View subsidy slabs
                              </button>
                            )}
                            {item.id === 5 && (
                              <button
                                type="button"
                                onClick={() => scrollToSection('configurations')}
                                className="text-xs font-bold text-[#10B981] underline underline-offset-4 cursor-pointer"
                              >
                                Compare architectures
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="text-xs font-semibold text-[#0B1912]/70 hover:text-[#10B981] underline underline-offset-4 cursor-pointer"
            >
              {showAll ? 'Show fewer questions' : `Show all ${faqs.length} questions`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

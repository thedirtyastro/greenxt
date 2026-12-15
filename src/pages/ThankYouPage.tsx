import React, { useEffect } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { useApp } from '../lib/store';
import { BrandMark } from '../components/BrandMark';

export const ThankYouPage: React.FC = () => {
  const { thankYouData, navigate } = useApp();

  useEffect(() => {
    document.title = `Enquiry Received | ${siteConfig.companyName}`;
  }, []);

  const name = thankYouData?.name || 'there';
  const ref = thankYouData?.referenceCode || 'GXT-ENQUIRY';
  const seg = thankYouData?.segment || 'home';

  return (
    <section className="min-h-[85vh] bg-[#F4F7F5] pt-32 pb-20 text-[#0B1912]">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-8">
        <div className="liquid-glass-light rounded-[22px] p-7 sm:p-10 space-y-6">
          <BrandMark variant="light" size="sm" />
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-8 w-8 text-[#10B981] shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Thanks, {name}. We will call you {siteConfig.responsePromise}.
              </h1>
              <p className="mt-2 text-sm text-[#4A6054]">
                Reference code:{' '}
                <span className="font-mono-tech font-bold text-[#10B981]">{ref}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#E8F0EB] p-5 space-y-2.5 text-sm">
            <p className="font-bold">What happens next:</p>
            <ol className="list-decimal pl-5 space-y-1.5 text-[#4A6054]">
              <li>Our local solar engineer reviews your {seg} requirement.</li>
              <li>We call to confirm a convenient time for a free site visit.</li>
              <li>You receive a clear kW proposal, cost range, and subsidy eligibility check.</li>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsAppUrl({ segment: seg, referenceCode: ref })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'thank_you_page', segment: seg })}
              className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFE08A] to-[#F5B73B] hover:brightness-105 px-6 text-sm font-bold text-[#181102] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Share on WhatsApp ({ref})</span>
            </a>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-[#0B1912]/15 bg-white px-6 text-sm font-semibold text-[#0B1912] hover:bg-[#E8F0EB]/50 cursor-pointer"
            >
              Return home
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

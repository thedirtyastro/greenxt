import React from 'react';
import { MessageCircle } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { useApp, useSegment } from '../lib/store';

export const WhatsAppButton: React.FC = () => {
  const { segment } = useSegment();
  const { route } = useApp();

  if (route === '/thank-you') return null;

  const url = buildWhatsAppUrl({ segment });

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with GreenXT Solution on WhatsApp"
      onClick={() => trackEvent('whatsapp_click', { location: 'desktop_floating', segment })}
      className="hidden lg:inline-flex fixed bottom-6 right-6 z-40 min-h-[48px] items-center gap-2.5 rounded-full bg-[#0B1912] hover:bg-[#13291E] border border-white/20 px-4 py-2 text-xs font-bold text-white shadow-[0_14px_34px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 whitespace-nowrap"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C3F238] text-[#0B1912]">
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>WhatsApp</span>
    </a>
  );
};

import React, { useEffect, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { useApp, useLanguage, useSegment } from '../lib/store';

export const StickyBar: React.FC = () => {
  const { heroOutOfView, drawerOpen, openDrawer, route } = useApp();
  const { segment } = useSegment();
  const { t } = useLanguage();
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setInputFocused(true);
      }
    };
    const onFocusOut = () => {
      setInputFocused(false);
    };
    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  if (route === '/thank-you' || route === '/privacy-policy') return null;

  const visible = (heroOutOfView || route !== '/') && !drawerOpen && !inputFocused;
  const whatsappUrl = buildWhatsAppUrl({ segment });

  return (
    <div
      aria-label="Quick contact actions"
      className={`lg:hidden fixed bottom-3 left-3 right-3 z-40 transition-all duration-200 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0 pointer-events-none'
      }`}
    >
      <div className="liquid-glass-nav mx-auto flex max-w-md items-center gap-2 rounded-full p-1.5">
        <a
          href={`tel:${siteConfig.contact.phoneHref}`}
          onClick={() => trackEvent('call_click', { location: 'mobile_sticky_bar' })}
          className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-semibold text-[#F3FAF6] whitespace-nowrap"
        >
          <Phone className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
          <span>{t.sticky.call}</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { location: 'mobile_sticky_bar', segment })}
          className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-semibold text-[#5EEAD4] whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sticky.whatsapp}</span>
        </a>

        <button
          type="button"
          onClick={() => openDrawer({ source: 'mobile_sticky_bar' })}
          className="flex min-h-[42px] flex-[1.2] items-center justify-center rounded-full bg-[#C3F238] px-3.5 text-xs font-bold text-[#0B1912] whitespace-nowrap cursor-pointer"
        >
          {t.sticky.quote}
        </button>
      </div>
    </div>
  );
};

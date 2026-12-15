import React from 'react';
import {
  ArrowRight,
  ArrowUp,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl } from '../lib/leads';
import { useApp, type AppRoute } from '../lib/store';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { route, navigate, openDrawer, scrollToSection } = useApp();

  const handleSectionLink = (sectionId: string) => {
    if (route !== '/') {
      navigate('/');
      setTimeout(() => scrollToSection(sectionId), 120);
    } else {
      scrollToSection(sectionId);
    }
  };

  const handleRouteLink = (to: AppRoute) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      data-surface="dark"
      className="relative z-20 bg-[#050C08] border-t border-white/10 pt-20 pb-28 lg:pt-28 lg:pb-16 text-[#D2E2D9]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-20">
        {/* Top Spacious Architectural Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Brand Column + Primary Action + Social Icons */}
          <div className="lg:col-span-5 space-y-7">
            <a
              href="/"
              onClick={handleRouteLink('/')}
              aria-label="GreenXT Solution home"
              className="inline-flex items-center"
            >
              <BrandMark variant="dark" size="lg" />
            </a>

            <p className="max-w-md text-base leading-relaxed text-[#A4BDB0]">
              Turnkey rooftop solar, off-grid agricultural pumping, and commercial power plants engineered for Tamil Nadu heat and monsoons.
            </p>

            <div>
              <button
                type="button"
                onClick={() => openDrawer({ source: 'footer_cta' })}
                className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-6 pr-2 py-1.5 text-sm font-bold text-[#0B1912] transition-all cursor-pointer"
              >
                <span>Schedule Free Site Survey</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1912] text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>

            {/* Spacious Social Media Row */}
            <div className="pt-2 space-y-3">
              <p className="text-xs font-medium text-[#A4BDB0]">Connect with {siteConfig.companyName}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GreenXT Solution on Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#C3F238] hover:text-[#0B1912] hover:border-[#C3F238] transition-colors"
                >
                  <Instagram className="h-4.5 w-4.5" aria-hidden="true" />
                </a>
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GreenXT Solution on LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#C3F238] hover:text-[#0B1912] hover:border-[#C3F238] transition-colors"
                >
                  <Linkedin className="h-4.5 w-4.5" aria-hidden="true" />
                </a>
                <a
                  href={siteConfig.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GreenXT Solution on YouTube"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#C3F238] hover:text-[#0B1912] hover:border-[#C3F238] transition-colors"
                >
                  <Youtube className="h-4.5 w-4.5" aria-hidden="true" />
                </a>
                <a
                  href={siteConfig.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GreenXT Solution on Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-[#C3F238] hover:text-[#0B1912] hover:border-[#C3F238] transition-colors"
                >
                  <Facebook className="h-4.5 w-4.5" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl({ segment: 'home' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { location: 'footer_social' })}
                  aria-label="Chat with GreenXT Solution on WhatsApp"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#C3F238] hover:bg-[#C3F238] hover:text-[#0B1912] hover:border-[#C3F238] transition-colors"
                >
                  <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Navigation & Dedicated Contact Columns (Generous Spacing) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr] gap-8 sm:gap-10">
            {/* Solutions */}
            <nav aria-label="Solutions navigation" className="space-y-5">
              <h3 className="font-display text-sm font-bold text-white tracking-wide">
                Solar Solutions
              </h3>
              <ul className="space-y-3.5 text-sm sm:text-base text-[#A4BDB0]">
                <li>
                  <a
                    href="/solar-for-homes"
                    onClick={handleRouteLink('/solar-for-homes')}
                    className="hover:text-[#C3F238] transition-colors"
                  >
                    Solar for Homes
                  </a>
                </li>
                <li>
                  <a
                    href="/solar-for-farms"
                    onClick={handleRouteLink('/solar-for-farms')}
                    className="hover:text-[#C3F238] transition-colors"
                  >
                    Solar for Farms
                  </a>
                </li>
                <li>
                  <a
                    href="/solar-for-industry"
                    onClick={handleRouteLink('/solar-for-industry')}
                    className="hover:text-[#C3F238] transition-colors"
                  >
                    Solar for Industry
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('calculator')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    Savings Calculator
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('subsidy')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    Subsidies &amp; Loans
                  </button>
                </li>
              </ul>
            </nav>

            {/* Explore */}
            <nav aria-label="Explore website navigation" className="space-y-5">
              <h3 className="font-display text-sm font-bold text-white tracking-wide">
                Explore
              </h3>
              <ul className="space-y-3.5 text-sm sm:text-base text-[#A4BDB0]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('ecosystem-3d')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    3D System Anatomy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('configurations')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    System Types
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('journey')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    11-Step Process
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('proof')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    Warranty &amp; Coverage
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('faq')}
                    className="hover:text-[#C3F238] transition-colors text-left cursor-pointer"
                  >
                    Common Questions
                  </button>
                </li>
              </ul>
            </nav>

            {/* Contact Desk (Airy, readable layout) */}
            <div className="space-y-5">
              <h3 className="font-display text-sm font-bold text-white tracking-wide">
                Contact Us
              </h3>
              <ul className="space-y-4 text-sm sm:text-base text-[#A4BDB0]">
                <li className="flex items-start gap-3">
                  <Phone className="h-4.5 w-4.5 text-[#C3F238] shrink-0 mt-1" aria-hidden="true" />
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    onClick={() => trackEvent('call_click', { location: 'footer' })}
                    className="font-mono-tech text-white hover:text-[#C3F238] transition-colors"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="h-4.5 w-4.5 text-[#C3F238] shrink-0 mt-1" aria-hidden="true" />
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="break-all sm:break-normal hover:text-[#C3F238] transition-colors"
                  >
                    {siteConfig.contact.email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="h-4.5 w-4.5 text-[#C3F238] shrink-0 mt-1" aria-hidden="true" />
                  <span>{siteConfig.contact.address}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="h-4.5 w-4.5 text-[#C3F238] shrink-0 mt-1" aria-hidden="true" />
                  <span>{siteConfig.contact.openingHours}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Regional Service Strip */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#A4BDB0]">
          <p className="leading-relaxed">
            <span className="text-white font-semibold">Tamil Nadu Service Hubs:</span>{' '}
            {siteConfig.serviceDistricts.join(' · ')}
          </p>
          <p className="shrink-0 font-medium text-[#C3F238]">
            {siteConfig.responsePromise} response
          </p>
        </div>

        {/* Bottom Legal & Back to Top Row */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#A4BDB0]">
          <p>
            © {new Date().getFullYear()} {siteConfig.companyName}. Engineered for Tamil Nadu.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href="/privacy-policy"
              onClick={handleRouteLink('/privacy-policy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-white hover:text-[#C3F238] transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

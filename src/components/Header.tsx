import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useApp, useLanguage, type AppRoute } from '../lib/store';
import { BrandMark } from './BrandMark';

export const Header: React.FC = () => {
  const { route, navigate, openDrawer, scrollToSection, subscribeProgress } = useApp();
  const { language, setLanguage, t } = useLanguage();
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const syncScroll = () => {
      setScrolled(window.scrollY > 40 || route !== '/');
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [route]);

  useEffect(() => {
    if (route === '/privacy-policy' || route === '/thank-you') {
      setIsLightSurface(true);
      return;
    }
    return subscribeProgress((st) => {
      setIsLightSurface(st.isLightSurface);
    });
  }, [route, subscribeProgress]);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const handleNavClick = (sectionId: string) => {
    setMenuOpen(false);
    if (route !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToSection(sectionId), 180);
    } else {
      scrollToSection(sectionId);
    }
  };

  const handleRouteNavigate = (to: AppRoute) => {
    setMenuOpen(false);
    navigate(to);
  };

  const isTransparentInitial = route === '/' && !scrolled && !menuOpen;
  const brandVariant = isTransparentInitial || !isLightSurface ? 'dark' : 'light';
  const useLightSheet = !isTransparentInitial && isLightSurface;

  const navItems = [
    { id: 'farm', label: t.nav.solutions },
    { id: 'calculator', label: t.nav.calculator },
    { id: 'journey', label: t.nav.howItWorks },
    { id: 'faq', label: t.nav.faq },
  ];

  const mobileSections = [
    { id: 'farm', label: t.nav.solutions },
    { id: 'calculator', label: t.nav.calculator },
    { id: 'configurations', label: 'System Types' },
    { id: 'journey', label: t.nav.howItWorks },
    { id: 'proof', label: 'Warranty & Districts' },
    { id: 'subsidy', label: 'Subsidies & Loans' },
    { id: 'faq', label: t.nav.faq },
    { id: 'final-cta', label: 'Contact & Survey' },
  ];

  return (
    <header
      ref={headerRef}
      className="fixed top-3 sm:top-5 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div
        className={`pointer-events-auto mx-auto flex h-[54px] sm:h-[60px] max-w-[1160px] items-center justify-between gap-2 sm:gap-4 rounded-full transition-all duration-300 ${
          isTransparentInitial
            ? 'px-3.5 sm:px-6 lg:px-8 bg-transparent text-white shadow-none border-none'
            : useLightSheet
            ? 'px-3.5 sm:px-5 liquid-glass-nav-light text-[#0B1912]'
            : 'px-3.5 sm:px-5 liquid-glass-nav text-[#F5FAF7]'
        }`}
      >
        {/* Zone 1: Adaptive Brand Logo Lockup */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleRouteNavigate('/');
          }}
          aria-label="GreenXT Solution home"
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <BrandMark variant={brandVariant} size="sm" compactMobile />
        </a>

        {/* Zone 2: Desktop Horizontal Navigation (>= lg so tablets never crowd) */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-1 rounded-full transition-all duration-300 ${
            isTransparentInitial
              ? 'p-0 bg-transparent'
              : useLightSheet
              ? 'p-1 bg-[#0B1912]/[0.04]'
              : 'p-1 bg-white/10'
          }`}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`min-h-[36px] rounded-full px-3.5 xl:px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isTransparentInitial
                  ? 'text-white/90 hover:text-[#C3F238]'
                  : useLightSheet
                  ? 'text-[#0B1912]/80 hover:bg-white hover:text-[#0B1912]'
                  : 'text-[#F5FAF7]/90 hover:bg-white/15 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Toggle, CTA Pill & Responsive Menu Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            aria-label={language === 'en' ? 'Switch language to Tamil' : 'Switch language to English'}
            className={`inline-flex min-h-[34px] sm:min-h-[36px] items-center justify-center px-2.5 sm:px-3 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isTransparentInitial
                ? 'border border-white/20 sm:border-transparent bg-white/10 sm:bg-transparent text-white/95 hover:text-[#C3F238]'
                : useLightSheet
                ? 'border border-[#0B1912]/15 bg-white text-[#0B1912] hover:bg-[#F4F7F4]'
                : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {language === 'en' ? 'தமிழ்' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              openDrawer({ source: 'header' });
            }}
            className="inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] px-3 sm:pl-4 sm:pr-1.5 py-1 text-[11px] sm:text-xs font-bold text-[#0B1912] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.nav.freeConsultation}</span>
            <span className="hidden min-[390px]:flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#0B1912] text-white">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`lg:hidden inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-colors shrink-0 cursor-pointer ${
              isTransparentInitial
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : useLightSheet
                ? 'border-[#0B1912]/15 bg-white text-[#0B1912] hover:bg-[#F4F7F4]'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Sheet (< 1024px) */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          role="region"
          aria-label="Mobile and tablet navigation"
          className={`pointer-events-auto lg:hidden mx-auto mt-2.5 max-w-[1160px] rounded-[24px] p-4 sm:p-5 space-y-4 transition-all ${
            useLightSheet
              ? 'liquid-glass-nav-light text-[#0B1912]'
              : 'liquid-glass-nav text-[#F5FAF7]'
          }`}
        >
          <div className="space-y-2">
            <p
              className={`text-[11px] font-semibold uppercase tracking-wider px-1 ${
                useLightSheet ? 'text-[#4F6358]' : 'text-[#A4BDB0]'
              }`}
            >
              Jump to section
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {mobileSections.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`min-h-[42px] rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    useLightSheet
                      ? 'bg-[#0B1912]/[0.04] hover:bg-[#C3F238] text-[#0B1912]'
                      : 'bg-white/10 hover:bg-[#C3F238] hover:text-[#0B1912] text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`pt-3 border-t space-y-2 ${
              useLightSheet ? 'border-[#0B1912]/10' : 'border-white/12'
            }`}
          >
            <p
              className={`text-[11px] font-semibold uppercase tracking-wider px-1 ${
                useLightSheet ? 'text-[#4F6358]' : 'text-[#A4BDB0]'
              }`}
            >
              Dedicated Solar Pages
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { to: '/solar-for-homes', label: 'Homes' },
                  { to: '/solar-for-farms', label: 'Farms' },
                  { to: '/solar-for-industry', label: 'Industry' },
                ] as const
              ).map((pg) => (
                <button
                  key={pg.to}
                  type="button"
                  onClick={() => handleRouteNavigate(pg.to)}
                  className={`min-h-[40px] rounded-full px-3 text-center text-xs font-semibold transition-colors cursor-pointer ${
                    route === pg.to
                      ? 'bg-[#C3F238] text-[#0B1912] font-bold'
                      : useLightSheet
                      ? 'bg-white border border-[#0B1912]/12 text-[#0B1912] hover:bg-[#F4F7F4]'
                      : 'bg-white/10 border border-white/15 text-white hover:bg-white/20'
                  }`}
                >
                  {pg.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

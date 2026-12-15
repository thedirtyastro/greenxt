import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type Lenis from 'lenis';
import type { SegmentType } from '../config/proof';
import { captureUtmParams, trackEvent } from './analytics';
import { detectDeviceTier, type DeviceTier } from './motion';
import enDict from '../i18n/en.json';
import taDict from '../i18n/ta.json';

export type SegmentStoreValue = SegmentType | 'none';
export type AppLanguage = 'en' | 'ta';
export type AppRoute =
  | '/'
  | '/solar-for-homes'
  | '/solar-for-farms'
  | '/solar-for-industry'
  | '/thank-you'
  | '/privacy-policy';

export interface ThankYouData {
  name: string;
  referenceCode: string;
  segment: SegmentType;
  qualifierSummary: string;
}

export interface CalculatorSnapshot {
  segment: SegmentType;
  qualifier: Record<string, string | number | boolean>;
  summaryText: string;
}

interface ChapterProgressState {
  activeChapterId: string;
  activeChapterIndex: number;
  heroScrollProgress: number; // 0..1
  ecosystemProgress: number; // 0..1
  canvasVisible: boolean;
  isLightSurface: boolean;
}

type ProgressListener = (state: ChapterProgressState) => void;

const SEGMENT_KEY = 'greenxt_segment_v1';
const CALC_KEY = 'greenxt_calc_snapshot_v1';
const THANKYOU_KEY = 'greenxt_last_thankyou_v1';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/solar-for-homes',
  '/solar-for-farms',
  '/solar-for-industry',
  '/thank-you',
  '/privacy-policy',
];

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as AppRoute) ? clean : '/') as AppRoute;
}

interface AppContextValue {
  segment: SegmentStoreValue;
  setSegment: (seg: SegmentStoreValue, source?: string) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: typeof enDict;
  route: AppRoute;
  navigate: (to: AppRoute) => void;
  deviceTier: DeviceTier;
  drawerOpen: boolean;
  drawerSource: string;
  drawerConfigPref: string;
  openDrawer: (opts?: { source?: string; configPref?: string; segment?: SegmentStoreValue }) => void;
  closeDrawer: () => void;
  thankYouData: ThankYouData | null;
  setThankYouData: (data: ThankYouData | null) => void;
  calculatorSnapshot: CalculatorSnapshot | null;
  setCalculatorSnapshot: (snap: CalculatorSnapshot) => void;
  utmParams: Record<string, string>;
  scrollToSection: (elementId: string) => void;
  registerLenis: (instance: Lenis | null) => void;
  progressRef: React.MutableRefObject<ChapterProgressState>;
  updateProgress: (patch: Partial<ChapterProgressState>) => void;
  subscribeProgress: (listener: ProgressListener) => () => void;
  heroOutOfView: boolean;
  setHeroOutOfView: (out: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : '/'
  );

  const [segment, setSegmentState] = useState<SegmentStoreValue>(() => {
    if (typeof window === 'undefined') return 'none';
    const currentRoute = parseRoute(window.location.pathname);
    if (currentRoute === '/solar-for-homes') return 'home';
    if (currentRoute === '/solar-for-farms') return 'farm';
    if (currentRoute === '/solar-for-industry') return 'industry';
    try {
      const saved = sessionStorage.getItem(SEGMENT_KEY);
      if (saved === 'home' || saved === 'farm' || saved === 'industry') return saved;
    } catch {
      // ignore
    }
    return 'none';
  });

  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [deviceTier, setDeviceTier] = useState<DeviceTier>(() => detectDeviceTier());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSource, setDrawerSource] = useState('header');
  const [drawerConfigPref, setDrawerConfigPref] = useState('');
  const [heroOutOfView, setHeroOutOfView] = useState(false);

  const [thankYouData, setThankYouDataState] = useState<ThankYouData | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = sessionStorage.getItem(THANKYOU_KEY);
      return raw ? (JSON.parse(raw) as ThankYouData) : null;
    } catch {
      return null;
    }
  });

  const [calculatorSnapshot, setCalculatorSnapshotState] = useState<CalculatorSnapshot | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = sessionStorage.getItem(CALC_KEY);
      return raw ? (JSON.parse(raw) as CalculatorSnapshot) : null;
    } catch {
      return null;
    }
  });

  const [utmParams] = useState<Record<string, string>>(() => captureUtmParams());

  const lenisRef = useRef<Lenis | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<ChapterProgressState>({
    activeChapterId: 'hero',
    activeChapterIndex: 0,
    heroScrollProgress: 0,
    ecosystemProgress: 0,
    canvasVisible: false,
    isLightSurface: false,
  });
  const listenersRef = useRef<Set<ProgressListener>>(new Set());

  const updateProgress = useCallback((patch: Partial<ChapterProgressState>) => {
    progressRef.current = { ...progressRef.current, ...patch };
    listenersRef.current.forEach((fn) => fn(progressRef.current));
  }, []);

  const subscribeProgress = useCallback((listener: ProgressListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const registerLenis = useCallback((instance: Lenis | null) => {
    lenisRef.current = instance;
  }, []);

  const setSegment = useCallback((seg: SegmentStoreValue, source = 'unknown') => {
    setSegmentState(seg);
    try {
      sessionStorage.setItem(SEGMENT_KEY, seg);
    } catch {
      // ignore
    }
    if (seg !== 'none') {
      trackEvent('segment_select', { segment: seg, source });
    }
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, []);

  const setThankYouData = useCallback((data: ThankYouData | null) => {
    setThankYouDataState(data);
    try {
      if (data) sessionStorage.setItem(THANKYOU_KEY, JSON.stringify(data));
      else sessionStorage.removeItem(THANKYOU_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setCalculatorSnapshot = useCallback((snap: CalculatorSnapshot) => {
    setCalculatorSnapshotState(snap);
    try {
      sessionStorage.setItem(CALC_KEY, JSON.stringify(snap));
    } catch {
      // ignore
    }
  }, []);

  const navigate = useCallback(
    (to: AppRoute) => {
      if (typeof window === 'undefined') return;
      if (window.location.pathname !== to) {
        window.history.pushState({}, '', to);
      }
      setRoute(to);
      if (to === '/solar-for-homes') setSegmentState('home');
      if (to === '/solar-for-farms') setSegmentState('farm');
      if (to === '/solar-for-industry') setSegmentState('industry');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    const onResize = () => {
      setDeviceTier(detectDeviceTier());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const scrollToSection = useCallback((elementId: string) => {
    const attemptScroll = (triesLeft: number) => {
      const el = document.getElementById(elementId);
      if (!el) {
        if (triesLeft > 0) {
          window.setTimeout(() => attemptScroll(triesLeft - 1), 60);
        }
        return;
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { duration: 1.1, offset: -88 });
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    };
    attemptScroll(6);
  }, []);

  const openDrawer = useCallback(
    (opts?: { source?: string; configPref?: string; segment?: SegmentStoreValue }) => {
      if (typeof document !== 'undefined') {
        lastFocusedRef.current = document.activeElement as HTMLElement | null;
      }
      if (opts?.segment && opts.segment !== 'none') {
        setSegment(opts.segment, opts.source || 'drawer');
      }
      setDrawerSource(opts?.source || 'cta');
      setDrawerConfigPref(opts?.configPref || '');
      setDrawerOpen(true);
      trackEvent('cta_click', { location: opts?.source || 'drawer', label: 'open_enquiry_drawer' });
    },
    [setSegment]
  );

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setTimeout(() => {
      lastFocusedRef.current?.focus();
    }, 50);
  }, []);

  const t = useMemo(() => (language === 'ta' ? taDict : enDict), [language]);

  const value: AppContextValue = {
    segment,
    setSegment,
    language,
    setLanguage,
    t,
    route,
    navigate,
    deviceTier,
    drawerOpen,
    drawerSource,
    drawerConfigPref,
    openDrawer,
    closeDrawer,
    thankYouData,
    setThankYouData,
    calculatorSnapshot,
    setCalculatorSnapshot,
    utmParams,
    scrollToSection,
    registerLenis,
    progressRef,
    updateProgress,
    subscribeProgress,
    heroOutOfView,
    setHeroOutOfView,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useSegment() {
  const { segment, setSegment } = useApp();
  return { segment, setSegment };
}

export function useLanguage() {
  const { language, setLanguage, t } = useApp();
  return { language, setLanguage, t };
}

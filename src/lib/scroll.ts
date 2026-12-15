import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { trackEvent } from './analytics';
import { useApp } from './store';
import { CHAPTER_LIST } from '../components/ChapterRail';

gsap.registerPlugin(ScrollTrigger);

export function useGlobalScrollEngine() {
  const { route, deviceTier, registerLenis, updateProgress, setHeroOutOfView } = useApp();

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (route !== '/') {
      registerLenis(null);
      setHeroOutOfView(true);
      updateProgress({
        canvasVisible: false,
        isLightSurface: route === '/privacy-policy' || route === '/thank-you',
      });
      return;
    }

    setHeroOutOfView(false);

    // One Lenis clock only on desktop cinematic tier
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (deviceTier === 'desktop-cinematic') {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
        touchMultiplier: 1.0,
      });

      lenis.on('scroll', ScrollTrigger.update);
      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
      registerLenis(lenis);
    } else {
      registerLenis(null);
    }

    // Deterministic surface detection at the floating header centerline (y = 48px)
    const syncSurfaceAtHeader = () => {
      const probeY = 48;
      const surfaces = Array.from(document.querySelectorAll<HTMLElement>('[data-surface]'));
      let matchedLight = false;
      for (const node of surfaces) {
        const rect = node.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          matchedLight = node.getAttribute('data-surface') === 'light';
        }
      }

      const eco3d = document.getElementById('ecosystem-3d');
      let showCanvas = false;
      if (eco3d && deviceTier === 'desktop-cinematic') {
        const r = eco3d.getBoundingClientRect();
        showCanvas = r.top <= 12 && r.bottom >= window.innerHeight * 0.35;
      }

      updateProgress({
        isLightSurface: matchedLight,
        canvasVisible: showCanvas,
      });
    };

    const viewedChapters = new Set<string>();
    const chapterTriggers: ScrollTrigger[] = CHAPTER_LIST.map((ch, idx) => {
      const el = document.getElementById(ch.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onEnter: () => {
          updateProgress({
            activeChapterId: ch.id,
            activeChapterIndex: idx,
          });
          if (!viewedChapters.has(ch.id)) {
            viewedChapters.add(ch.id);
            trackEvent('chapter_view', { chapter: ch.id });
          }
        },
        onEnterBack: () => {
          updateProgress({
            activeChapterId: ch.id,
            activeChapterIndex: idx,
          });
        },
      });
    }).filter((t): t is ScrollTrigger => t !== null);

    const firedDepths = new Set<number>();
    const depthTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        syncSurfaceAtHeader();
        const pct = Math.round(self.progress * 100);
        for (const milestone of [25, 50, 75, 100]) {
          if (pct >= milestone && !firedDepths.has(milestone)) {
            firedDepths.add(milestone);
            trackEvent('scroll_depth', { percent: milestone });
          }
        }
      },
    });

    syncSurfaceAtHeader();
    window.addEventListener('scroll', syncSurfaceAtHeader, { passive: true });
    const onOrientationOrFonts = () => {
      ScrollTrigger.refresh();
      syncSurfaceAtHeader();
    };
    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
      syncSurfaceAtHeader();
    });
    window.addEventListener('orientationchange', onOrientationOrFonts);

    return () => {
      window.removeEventListener('scroll', syncSurfaceAtHeader);
      window.removeEventListener('orientationchange', onOrientationOrFonts);
      chapterTriggers.forEach((t) => t.kill());
      depthTrigger.kill();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      registerLenis(null);
    };
  }, [route, deviceTier, registerLenis, updateProgress, setHeroOutOfView]);
}

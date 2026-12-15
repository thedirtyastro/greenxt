export const motionTokens = {
  duration: {
    fast: 0.25,
    base: 0.6,
    slow: 1.0,
  },
  ease: {
    reveal: 'power3.out',
    camera: 'power2.inOut',
    ui: [0.16, 1, 0.3, 1] as const,
  },
  scrub: {
    story: 0.8,
    diagram: true as const,
  },
  stagger: 0.06,
} as const;

export type DeviceTier = 'desktop-cinematic' | 'tablet-reduced' | 'mobile-static';

export function detectDeviceTier(): DeviceTier {
  if (typeof window === 'undefined') return 'mobile-static';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData =
    typeof navigator !== 'undefined' &&
    'connection' in navigator &&
    Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);
  const lowMemory =
    typeof navigator !== 'undefined' &&
    'deviceMemory' in navigator &&
    Number((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 2;

  if (reducedMotion || saveData || lowMemory) {
    return 'mobile-static';
  }

  const width = window.innerWidth;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? 4 : 4;

  if (width >= 1024 && finePointer && cores >= 4) {
    return 'desktop-cinematic';
  }
  if (width >= 768) {
    return 'tablet-reduced';
  }
  return 'mobile-static';
}

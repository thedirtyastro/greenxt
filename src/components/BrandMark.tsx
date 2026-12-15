import React from 'react';
import type { SegmentType } from '../config/proof';

export const BRAND_ASSETS = {
  iconDark: '/assets/aistudio/05_app_icon_full_color_a520b797.png',
  iconLight: '/assets/aistudio/06_app_icon_light_7c175590.png',
  iconGreen: '/assets/aistudio/07_app_icon_green_4984bb9d.png',
  segmentHome: '/assets/aistudio/12_alternate_home_solar_f863f8eb.png',
  segmentFarm: '/assets/aistudio/13_alternate_panel_solar_2a9921a9.png',
  segmentIndustry: '/assets/aistudio/15_alternate_industrial_solar_0da987c1.png',
} as const;

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  compactMobile?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  size = 'sm',
  compactMobile = false,
  className = '',
}) => {
  const iconSrc = variant === 'dark' ? BRAND_ASSETS.iconDark : BRAND_ASSETS.iconLight;
  const isLg = size === 'lg';
  const isMd = size === 'md';

  const boxSize = isLg
    ? 'h-12 w-12 rounded-2xl'
    : isMd
    ? 'h-9 w-9 rounded-xl'
    : 'h-8 w-8 sm:h-9 sm:w-9 rounded-xl';

  const boxFrame =
    variant === 'dark'
      ? 'bg-[#06241B] ring-1 ring-white/15 shadow-sm'
      : 'bg-white ring-1 ring-[#0B1912]/10 shadow-xs';

  const primaryText = variant === 'dark' ? 'text-white' : 'text-[#08241B]';
  const xtAccent = variant === 'dark' ? 'text-[#A8F03A]' : 'text-[#2EB834]';
  const subText = variant === 'dark' ? 'text-[#D2E2D9]' : 'text-[#355244]';

  if (isLg) {
    return (
      <span className={`inline-flex items-center gap-3.5 whitespace-nowrap shrink-0 ${className}`}>
        <span className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${boxSize} ${boxFrame}`}>
          <img
            src={iconSrc}
            alt="GreenXT Solution mark"
            className="h-full w-full object-cover scale-[1.16]"
          />
        </span>
        <span className="flex flex-col leading-none">
          <span className={`font-display text-2xl sm:text-[26px] font-bold tracking-tight ${primaryText}`}>
            GREEN<span className={xtAccent}>XT</span>
          </span>
          <span className={`mt-1 text-[10px] font-semibold tracking-[0.34em] uppercase ${subText}`}>
            SOLUTION
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${boxSize} ${boxFrame}`}>
        <img
          src={iconSrc}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover scale-[1.16]"
        />
      </span>
      <span className={`font-display text-xs sm:text-base font-bold tracking-tight ${primaryText}`}>
        GREEN<span className={xtAccent}>XT</span>{' '}
        <span className={`${compactMobile ? 'hidden min-[430px]:inline' : 'inline'} font-semibold ${subText}`}>
          Solution
        </span>
      </span>
    </span>
  );
};

interface SegmentBrandBadgeProps {
  segment: SegmentType;
  className?: string;
}

export const SegmentBrandBadge: React.FC<SegmentBrandBadgeProps> = ({ segment, className = '' }) => {
  const src =
    segment === 'home'
      ? BRAND_ASSETS.segmentHome
      : segment === 'farm'
      ? BRAND_ASSETS.segmentFarm
      : BRAND_ASSETS.segmentIndustry;

  const alt =
    segment === 'home'
      ? 'GreenXT Solution Residential Solar division mark'
      : segment === 'farm'
      ? 'GreenXT Solution Agricultural Solar division mark'
      : 'GreenXT Solution Industrial Solar division mark';

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-2xl bg-white px-3.5 py-2 shadow-sm ring-1 ring-[#0B1912]/10 ${className}`}
    >
      <img src={src} alt={alt} className="h-11 w-auto object-contain" />
    </span>
  );
};

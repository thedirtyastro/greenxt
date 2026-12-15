import React, { useEffect, useState } from 'react';
import { useApp } from '../lib/store';

export const CHAPTER_LIST = [
  { id: 'hero', label: 'Overview' },
  { id: 'ecosystem', label: 'Architecture' },
  { id: 'farm', label: 'Farms' },
  { id: 'industry', label: 'Industry' },
  { id: 'home', label: 'Homes' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'configurations', label: 'Systems' },
  { id: 'journey', label: 'Process' },
  { id: 'proof', label: 'Warranty' },
  { id: 'subsidy', label: 'Subsidy' },
  { id: 'faq', label: 'FAQ' },
  { id: 'final-cta', label: 'Enquire' },
];

export const ChapterRail: React.FC = () => {
  const { route, scrollToSection, subscribeProgress } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    return subscribeProgress((st) => {
      setActiveIndex(st.activeChapterIndex);
    });
  }, [subscribeProgress]);

  if (route !== '/') return null;

  return (
    <nav
      aria-label="Chapter progress navigation"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2 opacity-75 hover:opacity-100 transition-opacity"
    >
      {CHAPTER_LIST.map((ch, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollToSection(ch.id)}
            aria-label={`Jump to ${ch.label}`}
            aria-current={active ? 'location' : undefined}
            className="group flex items-center gap-2 py-0.5 cursor-pointer"
          >
            <span
              className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#0A1510]/85 text-white border border-white/15 backdrop-blur-md transition-opacity whitespace-nowrap ${
                active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
              }`}
            >
              {ch.label}
            </span>
            <span
              className={`block rounded-full transition-all ${
                active
                  ? 'w-2.5 h-2.5 bg-[#C3F238] ring-2 ring-[#0B1912]/40'
                  : 'w-1.5 h-1.5 bg-[#0B1912]/25 ring-1 ring-white/40 group-hover:bg-[#10B981]'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};

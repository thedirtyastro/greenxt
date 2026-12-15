import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { recommendSystemConfiguration, type SystemConfiguration } from '../lib/calc';
import { useApp, useLanguage } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SystemDiagramCard {
  id: SystemConfiguration;
  title: string;
  bestFor: string;
  outageSupport: string;
  batteryNeeded: string;
}

const SYSTEMS: SystemDiagramCard[] = [
  {
    id: 'on-grid',
    title: 'On-Grid',
    bestFor: 'Stable grid areas focused on maximum bill savings.',
    outageSupport: 'Grid-safety shutoff during cuts',
    batteryNeeded: 'No battery',
  },
  {
    id: 'off-grid',
    title: 'Off-Grid',
    bestFor: 'Farms and remote sites with independent power.',
    outageSupport: 'Runs off-grid during power cuts',
    batteryNeeded: 'Battery bank included',
  },
  {
    id: 'hybrid',
    title: 'Hybrid',
    bestFor: 'Homes wanting net-metering plus instant backup.',
    outageSupport: 'Automatic switch to battery backup',
    batteryNeeded: 'Compact storage',
  },
];

const SystemSvg: React.FC<{ type: SystemConfiguration }> = ({ type }) => {
  return (
    <svg viewBox="0 0 320 112" className="w-full h-24" aria-label={`${type} solar diagram`}>
      <rect x="14" y="16" width="64" height="36" rx="8" fill="#FFFFFF" stroke="#0B1912" strokeWidth="1.2" />
      <text x="46" y="38" textAnchor="middle" fill="#0B1912" fontSize="9.5" fontFamily="JetBrains Mono">
        PANELS
      </text>

      <rect x="128" y="16" width="64" height="36" rx="8" fill="#0B1912" stroke="#0B1912" strokeWidth="1.2" />
      <text x="160" y="38" textAnchor="middle" fill="#C3F238" fontSize="9.5" fontFamily="JetBrains Mono">
        INVERTER
      </text>

      <rect x="242" y="16" width="64" height="36" rx="8" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.2" />
      <text x="274" y="38" textAnchor="middle" fill="#0B1912" fontSize="9.5" fontFamily="JetBrains Mono">
        LOAD
      </text>

      <line x1="78" y1="34" x2="128" y2="34" stroke="#10B981" strokeWidth="1.6" className="energy-flow-line" />
      <line x1="192" y1="34" x2="242" y2="34" stroke="#10B981" strokeWidth="1.6" className="energy-flow-line" />

      {(type === 'off-grid' || type === 'hybrid') && (
        <>
          <rect x="128" y="72" width="64" height="30" rx="8" fill="#ECF2ED" stroke="#10B981" strokeWidth="1.2" />
          <text x="160" y="90" textAnchor="middle" fill="#0B1912" fontSize="9" fontFamily="JetBrains Mono">
            BATTERY
          </text>
          <line x1="160" y1="52" x2="160" y2="72" stroke="#10B981" strokeWidth="1.6" className="energy-flow-line" />
        </>
      )}

      {(type === 'on-grid' || type === 'hybrid') && (
        <>
          <rect x="242" y="72" width="64" height="30" rx="8" fill="#FFFFFF" stroke="#93ADA0" strokeWidth="1.2" />
          <text x="274" y="90" textAnchor="middle" fill="#4F6358" fontSize="9" fontFamily="JetBrains Mono">
            GRID
          </text>
          <line x1="192" y1="45" x2="242" y2="85" stroke="#0B1912" strokeWidth="1.4" className="energy-flow-line" />
        </>
      )}
    </svg>
  );
};

export const ConfigurationsChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { openDrawer, updateProgress } = useApp();
  const { t } = useLanguage();

  const [mobileTab, setMobileTab] = useState<SystemConfiguration>('on-grid');
  const [reliableGrid, setReliableGrid] = useState<boolean>(true);
  const [needsOutageBackup, setNeedsOutageBackup] = useState<boolean>(false);
  const [priority, setPriority] = useState<'lower_bills' | 'backup' | 'both'>('lower_bills');

  const recommended = recommendSystemConfiguration({
    reliableGrid,
    needsOutageBackup,
    priority,
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'configurations',
          activeChapterIndex: 6,
          canvasVisible: false,
          isLightSurface: true,
        });

      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: sync,
        onEnterBack: sync,
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="configurations"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="config-heading"
      className="bg-white py-20 lg:py-28 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-xl space-y-2.5">
          <p className="text-xs font-medium text-[#10B981]">
            · System Architectures
          </p>
          <h2 id="config-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
            {t.chapters.configTitle}
          </h2>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden space-y-4">
          <div role="tablist" aria-label="Solar configuration types" className="grid grid-cols-3 gap-1.5 rounded-full bg-[#F4F7F4] p-1 border border-[#0B1912]/10">
            {SYSTEMS.map((sys) => (
              <button
                key={sys.id}
                type="button"
                role="tab"
                aria-selected={mobileTab === sys.id}
                onClick={() => setMobileTab(sys.id)}
                className={`min-h-[40px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  mobileTab === sys.id ? 'bg-[#C3F238] text-[#0B1912]' : 'text-[#4F6358]'
                }`}
              >
                {sys.title}
              </button>
            ))}
          </div>
          {SYSTEMS.filter((s) => s.id === mobileTab).map((sys) => (
            <article key={sys.id} className="rounded-[24px] bg-[#F4F7F4] border border-[#0B1912]/[0.06] p-5 space-y-4">
              <SystemSvg type={sys.id} />
              <h3 className="font-display text-xl font-bold">{sys.title} Solar</h3>
              <p className="text-sm text-[#4F6358]">{sys.bestFor}</p>
              <p className="text-xs font-mono-tech text-[#4F6358]">
                {sys.outageSupport} · {sys.batteryNeeded}
              </p>
            </article>
          ))}
        </div>

        {/* Desktop 3-column Light Editorial Cards */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6">
          {SYSTEMS.map((sys) => {
            const isMatch = recommended === sys.id;
            return (
              <article
                key={sys.id}
                className={`rounded-[24px] p-6 space-y-4 transition-all duration-300 border ${
                  isMatch
                    ? 'bg-[#ECF2ED] border-[#10B981]/50 shadow-sm'
                    : 'bg-[#F4F7F4] border-[#0B1912]/[0.06]'
                }`}
              >
                <SystemSvg type={sys.id} />
                <h3 className="font-display text-xl font-bold">{sys.title} Solar</h3>
                <p className="text-sm leading-relaxed text-[#4F6358]">{sys.bestFor}</p>
                <p className="border-t border-[#0B1912]/10 pt-3 text-xs font-mono-tech text-[#4F6358]">
                  {sys.outageSupport} · {sys.batteryNeeded}
                </p>
              </article>
            );
          })}
        </div>

        <p className="text-xs text-[#4F6358]">
          PM Surya Ghar residential subsidy applies to grid-connected rooftop systems.
        </p>

        {/* Compact Interactive Picker Bar */}
        <div className="rounded-[24px] bg-[#F4F7F4] border border-[#0B1912]/[0.08] p-6 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-[#4F6358]">1. Grid power?</legend>
                <div className="flex gap-2">
                  {[
                    { val: true, label: 'Stable' },
                    { val: false, label: 'Cuts often' },
                  ].map((opt) => (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => setReliableGrid(opt.val)}
                      className={`min-h-[40px] flex-1 rounded-full border px-3 text-xs font-semibold cursor-pointer transition-colors ${
                        reliableGrid === opt.val
                          ? 'border-[#0B1912] bg-[#0B1912] text-white'
                          : 'border-[#0B1912]/12 bg-white text-[#4F6358]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-[#4F6358]">2. Outage backup?</legend>
                <div className="flex gap-2">
                  {[
                    { val: true, label: 'Needed' },
                    { val: false, label: 'Not needed' },
                  ].map((opt) => (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => setNeedsOutageBackup(opt.val)}
                      className={`min-h-[40px] flex-1 rounded-full border px-3 text-xs font-semibold cursor-pointer transition-colors ${
                        needsOutageBackup === opt.val
                          ? 'border-[#0B1912] bg-[#0B1912] text-white'
                          : 'border-[#0B1912]/12 bg-white text-[#4F6358]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-[#4F6358]">3. Main goal</legend>
                <select
                  aria-label="Main solar goal"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as 'lower_bills' | 'backup' | 'both')
                  }
                  className="w-full min-h-[40px] rounded-full border border-[#0B1912]/12 bg-white px-3.5 text-xs font-semibold text-[#0B1912]"
                >
                  <option value="lower_bills">Lower bills</option>
                  <option value="backup">Backup power</option>
                  <option value="both">Bills &amp; backup</option>
                </select>
              </fieldset>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[#0B1912]/10 pt-4 lg:pt-0 lg:pl-6">
              <div className="flex items-baseline justify-between">
                <span className="font-mono-tech text-[11px] uppercase text-[#10B981]">Recommended</span>
                <span className="font-display text-lg font-bold capitalize text-[#0B1912]">
                  {recommended}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openDrawer({ source: 'config_picker', configPref: recommended })
                }
                className="flex min-h-[46px] items-center justify-between gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-5 pr-1.5 py-1 text-xs sm:text-sm font-bold text-[#0B1912] transition-all cursor-pointer"
              >
                <span>Quote for {recommended}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B1912] text-white">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import type { SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import {
  calculateFarmSolar,
  calculateHomeSolar,
  calculateIndustrySolar,
  type IndustryBillBand,
} from '../lib/calc';
import { buildWhatsAppUrl, isValidIndianMobile, normalizeIndianMobile, submitLead } from '../lib/leads';
import { useApp, useLanguage, useSegment } from '../lib/store';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function formatRs(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export const CalculatorChapter: React.FC = () => {
  const uid = useId();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { segment, setSegment } = useSegment();
  const { language, t } = useLanguage();
  const { openDrawer, setCalculatorSnapshot, utmParams, setThankYouData, updateProgress } = useApp();

  const [tab, setTab] = useState<SegmentType>(segment !== 'none' ? segment : 'home');
  const [hasInteracted, setHasInteracted] = useState(false);

  // Home inputs
  const [homeInputMode, setHomeInputMode] = useState<'bill' | 'units'>('bill');
  const [monthlyBillRs, setMonthlyBillRs] = useState<string>('4500');
  const [monthlyUnits, setMonthlyUnits] = useState<string>('350');
  const [ownsHouse, setOwnsHouse] = useState<boolean>(true);

  // Farm inputs
  const [farmHp, setFarmHp] = useState<number>(5);
  const [farmHours, setFarmHours] = useState<number>(6);

  // Industry inputs
  const [indBillBand, setIndBillBand] = useState<IndustryBillBand>('1_to_5_lakh');
  const [roofAreaSqFt, setRoofAreaSqFt] = useState<string>('5000');

  // WhatsApp estimate capture
  const [leadName, setLeadName] = useState('');
  const [leadMobile, setLeadMobile] = useState('');
  const [leadError, setLeadError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);

  useEffect(() => {
    if (segment !== 'none') {
      setTab(segment);
    }
  }, [segment]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const sync = () =>
        updateProgress({
          activeChapterId: 'calculator',
          activeChapterIndex: 5,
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

  const markCalcEdited = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      trackEvent('calculator_start', { segment: tab });
    }
  };

  const homeResult = useMemo(() => {
    const billNum = Number(monthlyBillRs) || 0;
    const unitsNum = Number(monthlyUnits) || 0;
    return calculateHomeSolar(
      homeInputMode === 'bill'
        ? { monthlyBillRs: billNum, ownsHouse }
        : { monthlyUnits: unitsNum, ownsHouse }
    );
  }, [homeInputMode, monthlyBillRs, monthlyUnits, ownsHouse]);

  const farmResult = useMemo(
    () => calculateFarmSolar({ hp: farmHp, dailyHours: farmHours }),
    [farmHp, farmHours]
  );

  const industryResult = useMemo(
    () =>
      calculateIndustrySolar({
        monthlyBillBand: indBillBand,
        roofAreaSqFt: Number(roofAreaSqFt) || 0,
      }),
    [indBillBand, roofAreaSqFt]
  );

  useEffect(() => {
    if (tab === 'home') {
      setCalculatorSnapshot({
        segment: 'home',
        qualifier: {
          monthlyBillRs: homeResult.estimatedBillBefore,
          monthlyUnits: homeResult.inputUnitsPerMonth,
          ownsHouse,
        },
        summaryText: `${homeResult.recommendedKwMin}–${homeResult.recommendedKwMax} kW home system, est. subsidy ${formatRs(homeResult.subsidyAmount)}`,
      });
    } else if (tab === 'farm') {
      setCalculatorSnapshot({
        segment: 'farm',
        qualifier: { hp: farmHp, dailyHours: farmHours },
        summaryText: `${farmHp} HP pump, suggested ${farmResult.suggestedArrayKwRange[0]}–${farmResult.suggestedArrayKwRange[1]} kW array`,
      });
    } else {
      setCalculatorSnapshot({
        segment: 'industry',
        qualifier: { monthlyBillBand: indBillBand, roofAreaSqFt: Number(roofAreaSqFt) || 0 },
        summaryText: `${industryResult.indicativeCapacityRangeKw[0]}–${industryResult.indicativeCapacityRangeKw[1]} kW industrial array`,
      });
    }
  }, [tab, homeResult, farmResult, industryResult, ownsHouse, farmHp, farmHours, indBillBand, roofAreaSqFt, setCalculatorSnapshot]);

  const handleSendEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (leadName.trim().length < 2) {
      setLeadError('Please enter your name.');
      return;
    }
    if (!isValidIndianMobile(leadMobile)) {
      setLeadError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }

    setLeadError(null);
    setSending(true);
    trackEvent('calculator_result', { segment: tab });
    trackEvent('form_submit', { segment: tab, location: 'calculator_capture' });

    const qualifier: Record<string, string | number | boolean> =
      tab === 'home'
        ? { monthlyBillRs: homeResult.estimatedBillBefore, ownsHouse }
        : tab === 'farm'
        ? { pumpHp: farmHp, dailyHours: farmHours }
        : { monthlyBillBand: indBillBand, roofAreaSqFt: Number(roofAreaSqFt) || 0 };

    const calcPayload = tab === 'home' ? homeResult : tab === 'farm' ? farmResult : industryResult;

    const res = await submitLead({
      segment: tab,
      qualifier,
      name: leadName.trim(),
      mobile: normalizeIndianMobile(leadMobile),
      townOrPincode: '',
      preferredCallTime: '',
      configurationPreference: '',
      calculatorSummary: { tab, result: calcPayload },
      sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      utm: utmParams,
      language,
      website: '',
    });

    setSending(false);
    if (!res.ok || !res.referenceCode) {
      setLeadError(res.error || 'Unable to send estimate right now. Please retry.');
      return;
    }

    trackEvent('lead_success', { segment: tab, priority: res.priority, location: 'calculator_capture' });
    setThankYouData({
      name: leadName.trim(),
      referenceCode: res.referenceCode,
      segment: tab,
      qualifierSummary: `${tab} calculator estimate`,
    });
    setSentRef(res.referenceCode);
  };

  const inputCls =
    'w-full min-h-[50px] rounded-xl border border-[#0B1912]/12 bg-[#F4F7F4] px-4 font-mono-tech text-base font-semibold text-[#0B1912] focus:border-[#10B981] focus:outline-none';

  return (
    <section
      id="calculator"
      ref={sectionRef}
      data-surface="light"
      aria-labelledby="calculator-heading"
      className="bg-[#F4F7F4] py-20 lg:py-28 text-[#0B1912]"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-medium text-[#10B981]">
              · Solar Estimator
            </p>
            <h2
              id="calculator-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance"
            >
              {t.chapters.calcTitle}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Calculator segment"
            className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-full bg-white p-1 border border-[#0B1912]/10 shadow-sm"
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'farm', label: 'Farm' },
                { id: 'industry', label: 'Industry' },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(item.id);
                    setSegment(item.id, 'calculator_tab');
                    setSentRef(null);
                  }}
                  className={`min-h-[40px] rounded-full px-3 sm:px-5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#C3F238] text-[#0B1912] shadow-sm'
                      : 'text-[#4F6358] hover:text-[#0B1912]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-5 editorial-card-white rounded-[24px] p-5 sm:p-7 space-y-5">
            {tab === 'home' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0B1912]">Usage</span>
                  <button
                    type="button"
                    onClick={() =>
                      setHomeInputMode((m) => (m === 'bill' ? 'units' : 'bill'))
                    }
                    className="text-xs font-semibold text-[#0B1912]/70 hover:text-[#10B981] underline underline-offset-4 cursor-pointer"
                  >
                    {homeInputMode === 'bill' ? 'Use units (kWh)' : 'Use bill (₹)'}
                  </button>
                </div>

                {homeInputMode === 'bill' ? (
                  <div>
                    <label htmlFor={`${uid}-bill`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                      Monthly electricity bill (₹)
                    </label>
                    <input
                      id={`${uid}-bill`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100000}
                      value={monthlyBillRs}
                      onChange={(e) => {
                        markCalcEdited();
                        setMonthlyBillRs(e.target.value);
                      }}
                      className={inputCls}
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor={`${uid}-units`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                      Monthly consumption (units / kWh)
                    </label>
                    <input
                      id={`${uid}-units`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={10000}
                      value={monthlyUnits}
                      onChange={(e) => {
                        markCalcEdited();
                        setMonthlyUnits(e.target.value);
                      }}
                      className={inputCls}
                    />
                  </div>
                )}

                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-[#4A6054]">Property ownership</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { val: true, label: 'Own house' },
                      { val: false, label: 'Rented' },
                    ].map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => {
                          markCalcEdited();
                          setOwnsHouse(opt.val);
                        }}
                        className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          ownsHouse === opt.val
                            ? 'border-[#10B981] bg-[#E8F0EB] text-[#0B1912]'
                            : 'border-[#0B1912]/10 bg-white/70 text-[#4A6054]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {tab === 'farm' && (
              <>
                <div>
                  <label htmlFor={`${uid}-hp`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                    Pump rating (HP)
                  </label>
                  <select
                    id={`${uid}-hp`}
                    value={farmHp}
                    onChange={(e) => {
                      markCalcEdited();
                      setFarmHp(Number(e.target.value));
                    }}
                    className={inputCls}
                  >
                    <option value={3}>3 HP</option>
                    <option value={5}>5 HP</option>
                    <option value={7.5}>7.5 HP</option>
                    <option value={10}>10 HP</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`${uid}-hours`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                    Daily hours needed
                  </label>
                  <input
                    id={`${uid}-hours`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={10}
                    value={farmHours}
                    onChange={(e) => {
                      markCalcEdited();
                      setFarmHours(Number(e.target.value) || 4);
                    }}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {tab === 'industry' && (
              <>
                <div>
                  <label htmlFor={`${uid}-ind-band`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                    Monthly electricity bill
                  </label>
                  <select
                    id={`${uid}-ind-band`}
                    value={indBillBand}
                    onChange={(e) => {
                      markCalcEdited();
                      setIndBillBand(e.target.value as IndustryBillBand);
                    }}
                    className={inputCls}
                  >
                    <option value="under_1_lakh">Under ₹1 lakh / mo</option>
                    <option value="1_to_5_lakh">₹1L – ₹5L / mo</option>
                    <option value="above_5_lakh">Above ₹5 lakh / mo</option>
                    <option value="not_sure">Not sure</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`${uid}-roof-area`} className="block text-xs font-medium text-[#4A6054] mb-1.5">
                    Shadow-free roof area (sq ft)
                  </label>
                  <input
                    id={`${uid}-roof-area`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={500000}
                    value={roofAreaSqFt}
                    onChange={(e) => {
                      markCalcEdited();
                      setRoofAreaSqFt(e.target.value);
                    }}
                    className={inputCls}
                  />
                </div>
              </>
            )}
          </div>

          {/* Right Result Card */}
          <div
            aria-live="polite"
            className="lg:col-span-7 editorial-card-white rounded-[24px] p-5 sm:p-8 space-y-6"
          >
            {tab === 'home' && (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#0B1912]/10 pb-4">
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4F6358]">
                      Recommended System
                    </p>
                    <div className="mt-1 font-mono-tech text-3xl sm:text-4xl font-bold text-[#0B1912] tabular-nums">
                      {homeResult.recommendedKwMin} – {homeResult.recommendedKwMax} kW
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#10B981]">
                      PM Surya Ghar Subsidy
                    </p>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-bold text-[#10B981] tabular-nums">
                      {ownsHouse ? `Up to ${formatRs(homeResult.subsidyAmount)}` : '₹0 (Owner only)'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-[#F4F7F4] p-4">
                    <p className="text-xs text-[#4F6358]">Est. generation</p>
                    <p className="mt-1 font-mono-tech text-lg sm:text-xl font-bold tabular-nums">
                      {homeResult.estimatedMonthlyGenerationRange[0]}–{homeResult.estimatedMonthlyGenerationRange[1]} u/mo
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F4F7F4] p-4">
                    <p className="text-xs text-[#4F6358]">Est. monthly saving</p>
                    <p className="mt-1 font-mono-tech text-lg sm:text-xl font-bold text-[#10B981] tabular-nums">
                      {formatRs(homeResult.estimatedMonthlySavingRange[0])}–{formatRs(homeResult.estimatedMonthlySavingRange[1])}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F4F7F4] p-4">
                    <p className="text-xs text-[#4F6358]">Before subsidy</p>
                    <p className="mt-1 font-mono-tech text-base sm:text-lg font-semibold tabular-nums">
                      {formatRs(homeResult.costBeforeSubsidyRange[0])}–{formatRs(homeResult.costBeforeSubsidyRange[1])}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#C3F238] text-[#0B1912] p-4">
                    <p className="text-xs font-medium text-[#0B1912]/80">Net after subsidy</p>
                    <p className="mt-1 font-mono-tech text-lg sm:text-xl font-bold tabular-nums">
                      {formatRs(homeResult.costAfterSubsidyRange[0])}–{formatRs(homeResult.costAfterSubsidyRange[1])}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#4F6358] border-t border-[#0B1912]/10 pt-3">
                  120 units/kW/month assumed · Tamil Nadu slab &amp; 100 free units modeled; fixed charges still apply (does not guarantee a zero bill); final quote confirmed at site visit.
                </p>
              </>
            )}

            {tab === 'farm' && (
              <>
                <div className="border-b border-[#0B1912]/10 pb-4">
                  <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4F6358]">
                    Suggested Array for {farmResult.hp} HP Pump
                  </p>
                  <div className="mt-1 font-mono-tech text-3xl sm:text-4xl font-bold text-[#0B1912] tabular-nums">
                    {farmResult.suggestedArrayKwRange[0]} – {farmResult.suggestedArrayKwRange[1]} kW
                  </div>
                  <p className="mt-1 text-xs text-[#4F6358]">
                    {farmResult.matchedRow.pumpOptions} · Head {farmResult.matchedRow.typicalHeadMetres}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-[#F4F7F4] p-4">
                    <p className="text-xs text-[#4F6358]">Daily energy yield</p>
                    <p className="mt-1 font-mono-tech text-xl font-bold tabular-nums">
                      {farmResult.estimatedDailyGenerationKwh[0]}–{farmResult.estimatedDailyGenerationKwh[1]} kWh/day
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#C3F238] p-4 text-[#0B1912]">
                    <p className="text-xs text-[#0B1912]/75">Agricultural subsidy</p>
                    <p className="mt-1 text-xs font-semibold">
                      {farmResult.subsidyGuidanceNote}
                    </p>
                  </div>
                </div>
              </>
            )}

            {tab === 'industry' && (
              <>
                <div className="border-b border-[#0B1912]/10 pb-4">
                  <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4F6358]">
                    Indicative Rooftop Capacity
                  </p>
                  <div className="mt-1 font-mono-tech text-3xl sm:text-4xl font-bold text-[#0B1912] tabular-nums">
                    {industryResult.indicativeCapacityRangeKw[1] > 0
                      ? `${industryResult.indicativeCapacityRangeKw[0]} – ${industryResult.indicativeCapacityRangeKw[1]} kW`
                      : 'Site feasibility needed'}
                  </div>
                  <p className="mt-1 text-xs text-[#4F6358]">
                    Roof limit: up to {industryResult.maxRoofCapacityKw} kW (100 sq ft / kW)
                  </p>
                </div>

                {industryResult.indicativeCostRangeRs[1] > 0 && (
                  <div className="rounded-2xl bg-[#F4F7F4] p-4">
                    <p className="text-xs text-[#4F6358]">Turnkey EPC budget</p>
                    <p className="mt-1 font-mono-tech text-xl font-bold tabular-nums">
                      {formatRs(industryResult.indicativeCostRangeRs[0])} – {formatRs(industryResult.indicativeCostRangeRs[1])}
                    </p>
                  </div>
                )}

                <p className="text-xs text-[#4F6358]">{industryResult.feasibilityNote}</p>
              </>
            )}

            {/* Capture under result */}
            <div className="border-t border-[#0B1912]/10 pt-5">
              {sentRef ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#ECF2ED] p-4">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1912]">
                    <CheckCircle2 className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
                    <span>Saved ({sentRef}). Call {siteConfig.responsePromise}.</span>
                  </div>
                  <a
                    href={buildWhatsAppUrl({ segment: tab, referenceCode: sentRef })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#C3F238] px-5 text-xs font-bold text-[#0B1912]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSendEstimate} noValidate className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B1912]">
                      Send estimate to WhatsApp
                    </span>
                    <button
                      type="button"
                      onClick={() => openDrawer({ source: 'calculator_talk_engineer', segment: tab })}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1912]/75 hover:text-[#10B981] cursor-pointer"
                    >
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>Talk to engineer</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      aria-label="Your name"
                      placeholder="Your name"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#0B1912]/15 bg-[#F4F7F4] px-3.5 text-xs sm:text-sm text-[#0B1912]"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      aria-label="10-digit mobile number"
                      placeholder="10-digit mobile"
                      value={leadMobile}
                      onChange={(e) => setLeadMobile(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#0B1912]/15 bg-[#F4F7F4] px-3.5 text-xs sm:text-sm text-[#0B1912]"
                    />
                    <button
                      type="submit"
                      disabled={sending}
                      className="min-h-[44px] rounded-full bg-[#C3F238] hover:bg-[#B3E524] px-5 text-xs sm:text-sm font-bold text-[#0B1912] transition-all whitespace-nowrap cursor-pointer"
                    >
                      {sending ? 'Sending...' : 'Send to WhatsApp'}
                    </button>
                  </div>
                  {leadError && <p className="text-xs font-medium text-[#DC2626]">{leadError}</p>}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

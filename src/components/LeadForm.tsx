import React, { useEffect, useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Home, MessageCircle, Phone, RotateCcw, Tractor } from 'lucide-react';
import type { SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl, isValidIndianMobile, normalizeIndianMobile, submitLead } from '../lib/leads';
import { useApp, useLanguage } from '../lib/store';

interface LeadFormProps {
  sourceLabel?: string;
  initialSegment?: SegmentType;
  initialConfigPref?: string;
  theme?: 'light' | 'dark';
  compactHeader?: boolean;
  onSuccess?: (refCode: string) => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({
  sourceLabel = 'main_form',
  initialSegment,
  initialConfigPref = '',
  theme = 'light',
  compactHeader = false,
  onSuccess,
}) => {
  const { segment, setSegment, language, t, calculatorSnapshot, utmParams, setThankYouData } = useApp();
  const uid = useId();

  const resolvedDefaultSeg: SegmentType =
    initialSegment ?? (segment !== 'none' ? segment : 'home');

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSegment, setSelectedSegment] = useState<SegmentType>(resolvedDefaultSeg);
  const [hasStarted, setHasStarted] = useState(false);

  // Home qualifiers
  const [homeBillBand, setHomeBillBand] = useState<string>('3000_to_6000');
  const [ownsHouse, setOwnsHouse] = useState<boolean>(true);

  // Farm qualifiers
  const [pumpHp, setPumpHp] = useState<string>('5');
  const [waterSource, setWaterSource] = useState<string>('borewell');

  // Industry qualifiers
  const [industryBillBand, setIndustryBillBand] = useState<string>('1_to_5_lakh');
  const [roofArea, setRoofArea] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');

  // Step 3 fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [townOrPincode, setTownOrPincode] = useState('');
  const [preferredCallTime, setPreferredCallTime] = useState('');
  const [honeypot, setHoneypot] = useState('');

  // Errors & Submission state
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (initialSegment) {
      setSelectedSegment(initialSegment);
    } else if (segment !== 'none') {
      setSelectedSegment(segment);
    }
  }, [initialSegment, segment]);

  useEffect(() => {
    if (!calculatorSnapshot) return;
    const q = calculatorSnapshot.qualifier;
    if (calculatorSnapshot.segment === 'home') {
      if (typeof q.ownsHouse === 'boolean') setOwnsHouse(q.ownsHouse);
      const bill = Number(q.monthlyBillRs ?? 0);
      if (bill > 6000) setHomeBillBand('above_6000');
      else if (bill >= 3000) setHomeBillBand('3000_to_6000');
      else if (bill >= 2000) setHomeBillBand('2000_to_3000');
      else if (bill > 0) setHomeBillBand('under_2000');
    } else if (calculatorSnapshot.segment === 'farm' && q.hp) {
      setPumpHp(String(q.hp));
    } else if (calculatorSnapshot.segment === 'industry') {
      if (q.monthlyBillBand) setIndustryBillBand(String(q.monthlyBillBand));
      if (q.roofAreaSqFt) setRoofArea(String(q.roofAreaSqFt));
    }
  }, [calculatorSnapshot]);

  const markFormStarted = () => {
    if (!hasStarted) {
      setHasStarted(true);
      trackEvent('form_start', { location: sourceLabel, segment: selectedSegment });
    }
  };

  const buildQualifier = (): { obj: Record<string, string | number | boolean>; summary: string } => {
    if (selectedSegment === 'farm') {
      const hpLabel = pumpHp === 'not_sure' ? 'HP not sure' : `${pumpHp} HP`;
      return {
        obj: { pumpHp: pumpHp === 'not_sure' ? 'not_sure' : Number(pumpHp), waterSource },
        summary: `${hpLabel}, ${waterSource}`,
      };
    }
    if (selectedSegment === 'industry') {
      return {
        obj: {
          monthlyBillBand: industryBillBand,
          roofAreaSqFt: roofArea.trim() || 'not_sure',
          companyName: companyName.trim() || 'Not specified',
        },
        summary: `Bill ${industryBillBand.replace(/_/g, ' ')}, Roof ${roofArea.trim() || 'not sure'} sq ft`,
      };
    }
    return {
      obj: { monthlyBillBand: homeBillBand, ownsHouse },
      summary: `Bill ${homeBillBand.replace(/_/g, ' ')}, ${ownsHouse ? 'Homeowner' : 'Non-owner'}`,
    };
  };

  const handleNextStep = () => {
    markFormStarted();
    trackEvent('form_step', { step, segment: selectedSegment, location: sourceLabel });
    if (step === 1) {
      setSegment(selectedSegment, sourceLabel);
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNextStep();
      return;
    }

    markFormStarted();
    const nextErrors: { name?: string; mobile?: string } = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!isValidIndianMobile(mobile)) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setApiError(null);
    trackEvent('form_submit', { segment: selectedSegment, location: sourceLabel });

    const qualifier = buildQualifier();
    const res = await submitLead({
      segment: selectedSegment,
      qualifier: qualifier.obj,
      name: name.trim(),
      mobile: normalizeIndianMobile(mobile),
      townOrPincode: townOrPincode.trim(),
      preferredCallTime: preferredCallTime.trim(),
      configurationPreference: initialConfigPref,
      calculatorSummary: calculatorSnapshot ? { ...calculatorSnapshot } : undefined,
      sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      utm: utmParams,
      language,
      website: honeypot,
    });

    setSubmitting(false);

    if (!res.ok || !res.referenceCode) {
      setApiError(res.error || 'Unable to submit right now. Please retry.');
      return;
    }

    trackEvent('lead_success', {
      segment: selectedSegment,
      priority: res.priority,
      location: sourceLabel,
    });

    setThankYouData({
      name: name.trim(),
      referenceCode: res.referenceCode,
      segment: selectedSegment,
      qualifierSummary: qualifier.summary,
    });
    setSubmittedRef(res.referenceCode);
    onSuccess?.(res.referenceCode);
  };

  const isDark = theme === 'dark';
  const labelText = isDark ? 'text-[#F3FAF6]' : 'text-[#0B1912]';
  const mutedText = isDark ? 'text-[#93ADA0]' : 'text-[#4A6054]';
  const inputCls = isDark
    ? 'w-full min-h-[48px] rounded-xl border border-white/15 bg-[#030806]/75 px-4 py-2.5 text-sm sm:text-base text-[#F3FAF6] placeholder:text-[#93ADA0]/55 focus:border-[#5EEAD4]/60 focus:outline-none'
    : 'w-full min-h-[48px] rounded-xl border border-[#0B1912]/15 bg-white px-4 py-2.5 text-sm sm:text-base text-[#0B1912] placeholder:text-[#4A6054]/55 focus:border-[#10B981] focus:outline-none';
  const cardBase = isDark
    ? 'border-white/12 bg-white/5 text-[#F3FAF6] hover:border-[#5EEAD4]/50'
    : 'border-[#0B1912]/12 bg-white/80 text-[#0B1912] hover:border-[#10B981]';
  const cardActive = isDark
    ? 'border-[#F5B73B] bg-[#5EEAD4]/12 text-[#F3FAF6] ring-1 ring-[#F5B73B]/50'
    : 'border-[#10B981] bg-[#E8F0EB] text-[#0B1912] ring-1 ring-[#10B981]/50';

  if (submittedRef) {
    const qualifier = buildQualifier();
    const waHref = buildWhatsAppUrl({
      segment: selectedSegment,
      qualifierSummary: qualifier.summary,
      referenceCode: submittedRef,
    });
    return (
      <div className={`space-y-5 ${labelText}`} role="status" aria-live="polite">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 shrink-0 text-[#10B981]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-bold">
              Thanks, {name.trim()}. We will call you {siteConfig.responsePromise}.
            </h3>
            <p className={`mt-1 text-sm ${mutedText}`}>
              Reference code:{' '}
              <span className="font-mono-tech font-semibold text-[#10B981]">{submittedRef}</span>
            </p>
          </div>
        </div>

        <div className={`rounded-xl border p-4 space-y-2.5 text-sm ${isDark ? 'border-white/15 bg-[#040B08]/60' : 'border-[#0D1B14]/10 bg-[#EBF3EE]'}`}>
          <p className="font-semibold">What happens next:</p>
          <ol className={`list-decimal pl-5 space-y-1.5 ${mutedText}`}>
            <li>A GreenXT solar engineer reviews your {selectedSegment} site details.</li>
            <li>We schedule a free shadow &amp; roof/pump assessment in your district.</li>
            <li>You receive a written kW sizing, cost &amp; subsidy breakdown.</li>
          </ol>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { location: 'form_thank_you', segment: selectedSegment })}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#FFB020] px-6 py-3 text-sm font-bold text-[#1A1200] hover:bg-[#FFD479] transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Send details on WhatsApp ({submittedRef})</span>
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`space-y-5 ${labelText}`}>
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-between gap-4">
        <span className={`font-mono-tech text-xs uppercase tracking-wider ${mutedText}`}>
          Step {step} of 3
        </span>
        {initialConfigPref && (
          <span className="text-xs font-medium text-[#10B981]">
            Selected: {initialConfigPref.toUpperCase()}
          </span>
        )}
      </div>

      {/* Step 1: Segment */}
      {step === 1 && (
        <fieldset className="space-y-3">
          <legend className={`font-display font-semibold ${compactHeader ? 'text-lg' : 'text-xl'}`}>
            {t.form.step1Title}
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'home' as SegmentType, title: 'Home', desc: 'Independent house or villa', Icon: Home },
              { id: 'farm' as SegmentType, title: 'Farm', desc: 'Solar irrigation pump', Icon: Tractor },
              { id: 'industry' as SegmentType, title: 'Business', desc: 'Factory or warehouse roof', Icon: Building2 },
            ].map(({ id, title, desc, Icon }) => {
              const active = selectedSegment === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    markFormStarted();
                    setSelectedSegment(id);
                    setSegment(id, `${sourceLabel}_step1`);
                  }}
                  className={`flex min-h-[76px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    active ? cardActive : cardBase
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
                  <div className="mt-2">
                    <div className="text-sm font-bold">{title}</div>
                    <div className={`text-xs ${mutedText}`}>{desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Step 2: Segment Qualifier */}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className={`font-display font-semibold ${compactHeader ? 'text-lg' : 'text-xl'}`}>
            {t.form.step2Title}
          </h3>

          {selectedSegment === 'home' && (
            <>
              <div>
                <label htmlFor={`${uid}-home-bill`} className="block text-sm font-medium mb-1.5">
                  Monthly electricity bill range
                </label>
                <select
                  id={`${uid}-home-bill`}
                  value={homeBillBand}
                  onChange={(e) => setHomeBillBand(e.target.value)}
                  className={inputCls}
                >
                  <option value="under_2000">Under ₹2,000 / month</option>
                  <option value="2000_to_3000">₹2,000 – ₹3,000 / month</option>
                  <option value="3000_to_6000">₹3,000 – ₹6,000 / month</option>
                  <option value="above_6000">Above ₹6,000 / month</option>
                </select>
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Do you own the house?</legend>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { val: true, label: 'Yes, I own it' },
                    { val: false, label: 'No / Rented' },
                  ].map((opt) => (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => setOwnsHouse(opt.val)}
                      className={`min-h-[48px] rounded-xl border px-4 text-sm font-semibold cursor-pointer ${
                        ownsHouse === opt.val ? cardActive : cardBase
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className={`text-xs ${mutedText}`}>
                  PM Surya Ghar central subsidy applies to eligible residential homeowners.
                </p>
              </fieldset>
            </>
          )}

          {selectedSegment === 'farm' && (
            <>
              <div>
                <label htmlFor={`${uid}-farm-hp`} className="block text-sm font-medium mb-1.5">
                  Pump size (HP)
                </label>
                <select
                  id={`${uid}-farm-hp`}
                  value={pumpHp}
                  onChange={(e) => setPumpHp(e.target.value)}
                  className={inputCls}
                >
                  <option value="3">3 HP</option>
                  <option value="5">5 HP</option>
                  <option value="7.5">7.5 HP</option>
                  <option value="10">10 HP</option>
                  <option value="not_sure">Not sure yet</option>
                </select>
              </div>
              <div>
                <label htmlFor={`${uid}-farm-water`} className="block text-sm font-medium mb-1.5">
                  Water source
                </label>
                <select
                  id={`${uid}-farm-water`}
                  value={waterSource}
                  onChange={(e) => setWaterSource(e.target.value)}
                  className={inputCls}
                >
                  <option value="borewell">Borewell</option>
                  <option value="open_well">Open well</option>
                  <option value="other">River / Farm pond / Other</option>
                </select>
              </div>
            </>
          )}

          {selectedSegment === 'industry' && (
            <>
              <div>
                <label htmlFor={`${uid}-ind-bill`} className="block text-sm font-medium mb-1.5">
                  Monthly electricity bill
                </label>
                <select
                  id={`${uid}-ind-bill`}
                  value={industryBillBand}
                  onChange={(e) => setIndustryBillBand(e.target.value)}
                  className={inputCls}
                >
                  <option value="under_1_lakh">Under ₹1 lakh / month</option>
                  <option value="1_to_5_lakh">₹1 lakh – ₹5 lakh / month</option>
                  <option value="above_5_lakh">Above ₹5 lakh / month</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${uid}-ind-roof`} className="block text-sm font-medium mb-1.5">
                    Approx. roof area (sq ft)
                  </label>
                  <input
                    id={`${uid}-ind-roof`}
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 5000 or not sure"
                    value={roofArea}
                    onChange={(e) => setRoofArea(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor={`${uid}-ind-company`} className="block text-sm font-medium mb-1.5">
                    Company name
                  </label>
                  <input
                    id={`${uid}-ind-company`}
                    type="text"
                    placeholder="Factory or business name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 3: Contact Details */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className={`font-display font-semibold ${compactHeader ? 'text-lg' : 'text-xl'}`}>
            {t.form.step3Title}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${uid}-name`} className="block text-sm font-medium mb-1.5">
                {t.form.nameLabel} <span className="text-[#FFB020]">*</span>
              </label>
              <input
                id={`${uid}-name`}
                type="text"
                autoComplete="name"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Enter your full name"
                className={inputCls}
              />
              {errors.name && (
                <p id={`${uid}-name-err`} className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${uid}-mobile`} className="block text-sm font-medium mb-1.5">
                {t.form.mobileLabel} <span className="text-[#FFB020]">*</span>
              </label>
              <input
                id={`${uid}-mobile`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                required
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={errors.mobile ? `${uid}-mobile-err` : undefined}
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
                }}
                placeholder="98400 00000"
                className={inputCls}
              />
              {errors.mobile && (
                <p id={`${uid}-mobile-err`} className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.mobile}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${uid}-town`} className="block text-sm font-medium mb-1.5">
                {t.form.townLabel}
              </label>
              <input
                id={`${uid}-town`}
                type="text"
                placeholder="e.g. Coimbatore / 641001"
                value={townOrPincode}
                onChange={(e) => setTownOrPincode(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor={`${uid}-time`} className="block text-sm font-medium mb-1.5">
                {t.form.callTimeLabel}
              </label>
              <select
                id={`${uid}-time`}
                value={preferredCallTime}
                onChange={(e) => setPreferredCallTime(e.target.value)}
                className={inputCls}
              >
                <option value="">Anytime (9 AM – 6:30 PM)</option>
                <option value="morning">Morning (9 AM – 12 PM)</option>
                <option value="afternoon">Afternoon (12 PM – 4 PM)</option>
                <option value="evening">Evening (4 PM – 6:30 PM)</option>
              </select>
            </div>
          </div>

          <p className={`text-xs ${mutedText}`}>
            {t.form.consent}{' '}
            <a
              href="/privacy-policy"
              className="underline underline-offset-2 hover:text-[#10B981]"
            >
              {t.form.privacyLink}
            </a>
          </p>
        </div>
      )}

      {/* Error Recovery Banner */}
      {apiError && (
        <div
          role="alert"
          className="rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-3.5 text-xs space-y-2.5"
        >
          <p className="font-semibold text-[#DC2626]">{apiError}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFB020] px-4 text-xs font-bold text-[#1A1200] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href={buildWhatsAppUrl({ segment: selectedSegment })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#10B981] px-4 text-xs font-semibold"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`tel:${siteConfig.contact.phoneHref}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-current/30 px-4 text-xs font-semibold"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Call us</span>
            </a>
          </div>
        </div>
      )}

      {/* Action Controls */}
      <div className="flex items-center gap-3 pt-1">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className={`inline-flex min-h-[52px] items-center gap-1.5 rounded-full border px-5 text-sm font-semibold cursor-pointer ${
              isDark
                ? 'border-white/25 text-[#F3FBF6] hover:bg-white/10'
                : 'border-[#0D1B14]/25 text-[#0D1B14] hover:bg-[#0D1B14]/5'
            }`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.form.back}</span>
          </button>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] px-6 py-3 text-sm font-bold text-[#0B1912] disabled:opacity-60 transition-all cursor-pointer"
        >
          <span>{step < 3 ? t.form.next : submitting ? 'Submitting...' : t.form.submit}</span>
          {step < 3 && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
};

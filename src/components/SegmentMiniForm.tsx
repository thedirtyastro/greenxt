import React, { useId, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import type { SegmentType } from '../config/proof';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppUrl, isValidIndianMobile, normalizeIndianMobile, submitLead } from '../lib/leads';
import { useApp } from '../lib/store';

interface SegmentMiniFormProps {
  segment: SegmentType;
  ctaLabel: string;
}

export const SegmentMiniForm: React.FC<SegmentMiniFormProps> = ({ segment, ctaLabel }) => {
  const uid = useId();
  const { language, utmParams, setSegment, setThankYouData } = useApp();

  const [pumpHp, setPumpHp] = useState('5');
  const [waterSource, setWaterSource] = useState('borewell');
  const [indBill, setIndBill] = useState('1_to_5_lakh');
  const [roofArea, setRoofArea] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [homeBill, setHomeBill] = useState('3000_to_6000');
  const [ownsHouse, setOwnsHouse] = useState('yes');

  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSegment(segment, `mini_form_${segment}`);

    if (!isValidIndianMobile(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }

    setError(null);
    setSubmitting(true);
    trackEvent('form_submit', { segment, location: `mini_form_${segment}` });

    let qualifier: Record<string, string | number | boolean> = {};
    let qualifierSummary = '';
    if (segment === 'farm') {
      qualifier = { pumpHp: pumpHp === 'not_sure' ? 'not_sure' : Number(pumpHp), waterSource };
      qualifierSummary = `${pumpHp === 'not_sure' ? 'HP not sure' : `${pumpHp} HP`}, ${waterSource}`;
    } else if (segment === 'industry') {
      qualifier = {
        monthlyBillBand: indBill,
        roofAreaSqFt: roofArea.trim() || 'not_sure',
        companyName: companyName.trim() || 'Business enquiry',
      };
      qualifierSummary = `Bill ${indBill.replace(/_/g, ' ')}, Roof ${roofArea.trim() || 'not sure'} sq ft`;
    } else {
      qualifier = { monthlyBillBand: homeBill, ownsHouse: ownsHouse === 'yes' };
      qualifierSummary = `Bill ${homeBill.replace(/_/g, ' ')}, ${ownsHouse === 'yes' ? 'Homeowner' : 'Tenant'}`;
    }

    const res = await submitLead({
      segment,
      qualifier,
      name: companyName.trim() || `${segment.charAt(0).toUpperCase() + segment.slice(1)} Visitor`,
      mobile: normalizeIndianMobile(mobile),
      townOrPincode: '',
      preferredCallTime: '',
      configurationPreference: '',
      sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      utm: utmParams,
      language,
      website: '',
    });

    setSubmitting(false);
    if (!res.ok || !res.referenceCode) {
      setError(res.error || 'Could not send request. Please retry or use WhatsApp.');
      return;
    }

    trackEvent('lead_success', { segment, priority: res.priority, location: `mini_form_${segment}` });
    setThankYouData({
      name: companyName.trim() || 'there',
      referenceCode: res.referenceCode,
      segment,
      qualifierSummary,
    });
    setRefCode(res.referenceCode);
  };

  if (refCode) {
    return (
      <div className="rounded-[20px] bg-[#ECF2ED] border border-[#0B1912]/10 p-5 text-[#0B1912] space-y-3">
        <div className="flex items-center gap-2.5 text-[#10B981]">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-sm text-[#0B1912]">
            Saved ({refCode}). Call {siteConfig.responsePromise}.
          </span>
        </div>
        <a
          href={buildWhatsAppUrl({ segment, referenceCode: refCode })}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C3F238] px-5 text-xs font-bold text-[#0B1912]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Continue on WhatsApp</span>
        </a>
      </div>
    );
  }

  const inputCls =
    'w-full min-h-[44px] rounded-xl border border-[#0B1912]/12 bg-white px-3 text-xs sm:text-sm text-[#0B1912] placeholder:text-[#4F6358]/60 transition-colors focus:border-[#10B981] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-[20px] bg-[#F4F7F4] border border-[#0B1912]/[0.08] p-4 sm:p-5 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {segment === 'farm' && (
          <>
            <select
              id={`${uid}-hp`}
              aria-label="Pump size (HP)"
              value={pumpHp}
              onChange={(e) => setPumpHp(e.target.value)}
              className={inputCls}
            >
              <option value="3">3 HP Pump</option>
              <option value="5">5 HP Pump</option>
              <option value="7.5">7.5 HP Pump</option>
              <option value="10">10 HP Pump</option>
              <option value="not_sure">HP not sure</option>
            </select>
            <select
              id={`${uid}-ws`}
              aria-label="Water source"
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
              className={inputCls}
            >
              <option value="borewell">Borewell</option>
              <option value="open_well">Open well</option>
              <option value="other">Other source</option>
            </select>
          </>
        )}

        {segment === 'industry' && (
          <>
            <select
              id={`${uid}-ib`}
              aria-label="Monthly electricity bill"
              value={indBill}
              onChange={(e) => setIndBill(e.target.value)}
              className={inputCls}
            >
              <option value="under_1_lakh">Under ₹1L / mo</option>
              <option value="1_to_5_lakh">₹1L – ₹5L / mo</option>
              <option value="above_5_lakh">Above ₹5L / mo</option>
              <option value="not_sure">Bill not sure</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                id={`${uid}-roof`}
                type="text"
                inputMode="numeric"
                aria-label="Roof area in sq ft"
                placeholder="Sq ft"
                value={roofArea}
                onChange={(e) => setRoofArea(e.target.value)}
                className={inputCls}
              />
              <input
                type="text"
                aria-label="Company name"
                placeholder="Company"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className={inputCls}
              />
            </div>
          </>
        )}

        {segment === 'home' && (
          <>
            <select
              id={`${uid}-hb`}
              aria-label="Monthly bill range"
              value={homeBill}
              onChange={(e) => setHomeBill(e.target.value)}
              className={inputCls}
            >
              <option value="under_2000">Under ₹2,000 / mo</option>
              <option value="2000_to_3000">₹2,000 – ₹3,000 / mo</option>
              <option value="3000_to_6000">₹3,000 – ₹6,000 / mo</option>
              <option value="above_6000">Above ₹6,000 / mo</option>
            </select>
            <select
              id={`${uid}-own`}
              aria-label="Do you own the house?"
              value={ownsHouse}
              onChange={(e) => setOwnsHouse(e.target.value)}
              className={inputCls}
            >
              <option value="yes">Own house (subsidy)</option>
              <option value="no">Rented</option>
            </select>
          </>
        )}

        <input
          id={`${uid}-mob`}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-label="10-digit mobile number"
          placeholder="10-digit mobile *"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${uid}-err` : undefined}
          value={mobile}
          onChange={(e) => {
            setMobile(e.target.value);
            if (error) setError(null);
          }}
          className={inputCls}
        />
      </div>

      {error && (
        <p id={`${uid}-err`} className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
        <span className="text-[11px] text-[#4F6358]">No spam · Estimate via WhatsApp or call</span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full bg-[#C3F238] hover:bg-[#B3E524] pl-4 pr-1.5 py-1 text-xs font-bold text-[#0B1912] transition-all whitespace-nowrap cursor-pointer"
        >
          <span>{submitting ? 'Sending...' : ctaLabel}</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1912] text-white">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </form>
  );
};

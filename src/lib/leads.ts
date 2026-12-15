import { z } from 'zod';
import { siteConfig } from '../config/site';
import type { SegmentType } from '../config/proof';

export const mobileRegex = /^[6-9]\d{9}$/;

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  return mobileRegex.test(normalizeIndianMobile(raw));
}

export const leadPayloadSchema = z.object({
  segment: z.enum(['home', 'farm', 'industry']),
  qualifier: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  mobile: z
    .string()
    .transform((v) => normalizeIndianMobile(v))
    .refine((v) => mobileRegex.test(v), 'Enter a valid 10-digit Indian mobile number starting with 6–9'),
  townOrPincode: z.string().trim().max(120).optional().default(''),
  preferredCallTime: z.string().trim().max(80).optional().default(''),
  configurationPreference: z.string().trim().max(40).optional().default(''),
  calculatorSummary: z.record(z.string(), z.unknown()).optional(),
  sourceUrl: z.string().max(500).optional().default(''),
  referrer: z.string().max(500).optional().default(''),
  utm: z.record(z.string(), z.string()).optional().default({}),
  language: z.enum(['en', 'ta']).optional().default('en'),
  website: z.string().max(200).optional().default(''), // honeypot field
});

export type LeadPayload = z.infer<typeof leadPayloadSchema>;

export type LeadPriority = 'hot' | 'warm' | 'standard';

export function scoreLeadPriority(payload: Pick<LeadPayload, 'segment' | 'qualifier'>): LeadPriority {
  const q = payload.qualifier ?? {};
  if (payload.segment === 'industry') {
    if (q.monthlyBillBand === siteConfig.leadThresholds.hotIndustryBillBand) return 'hot';
    if (q.monthlyBillBand === '1_to_5_lakh') return 'warm';
    return 'standard';
  }
  if (payload.segment === 'farm') {
    const hp = Number(q.pumpHp ?? 0);
    if (hp >= siteConfig.leadThresholds.hotPumpHp) return 'hot';
    if (hp >= 5) return 'warm';
    return 'standard';
  }
  const bill = Number(q.monthlyBillRs ?? 0);
  if (bill >= siteConfig.leadThresholds.hotBillRupees || q.monthlyBillBand === 'above_6000') return 'hot';
  if (bill >= 3000 || q.monthlyBillBand === '3000_to_6000') return 'warm';
  return 'standard';
}

export function buildWhatsAppUrl(params: {
  segment?: SegmentType | 'none';
  qualifierSummary?: string;
  referenceCode?: string;
}): string {
  const segmentLabel =
    params.segment && params.segment !== 'none'
      ? params.segment.charAt(0).toUpperCase() + params.segment.slice(1)
      : 'Solar';

  const parts = [`Hello GreenXT Solution, I would like a ${segmentLabel} solar consultation.`];
  if (params.qualifierSummary) {
    parts.push(`Details: ${params.qualifierSummary}.`);
  }
  if (params.referenceCode) {
    parts.push(`Reference: ${params.referenceCode}.`);
  }
  const encoded = encodeURIComponent(parts.join(' '));
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encoded}`;
}

export interface LeadSubmissionResult {
  ok: boolean;
  referenceCode?: string;
  priority?: LeadPriority;
  error?: string;
}

const PENDING_LEAD_KEY = 'greenxt_pending_lead_v1';

export function savePendingLeadForRetry(payload: LeadPayload): void {
  try {
    localStorage.setItem(PENDING_LEAD_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function clearPendingLead(): void {
  try {
    localStorage.removeItem(PENDING_LEAD_KEY);
  } catch {
    // ignore
  }
}

export async function submitLead(payload: LeadPayload): Promise<LeadSubmissionResult> {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      referenceCode?: string;
      priority?: LeadPriority;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      savePendingLeadForRetry(payload);
      return {
        ok: false,
        error: data.error || 'Could not submit your request right now. Please retry or message us on WhatsApp.',
      };
    }
    clearPendingLead();
    return {
      ok: true,
      referenceCode: data.referenceCode,
      priority: data.priority,
    };
  } catch {
    savePendingLeadForRetry(payload);
    return {
      ok: false,
      error: 'Network issue while sending your request. Your entries are saved — tap Retry or reach us on WhatsApp.',
    };
  }
}

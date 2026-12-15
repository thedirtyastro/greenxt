declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export type AnalyticsEventName =
  | 'cta_click'
  | 'segment_select'
  | 'calculator_start'
  | 'calculator_result'
  | 'form_start'
  | 'form_step'
  | 'form_submit'
  | 'lead_success'
  | 'whatsapp_click'
  | 'call_click'
  | 'chapter_view'
  | 'faq_open'
  | 'scroll_depth';

const UTM_STORAGE_KEY = 'greenxt_utm_30d_v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const PII_KEYS = new Set(['name', 'mobile', 'phone', 'email', 'address', 'townOrPincode']);

export function captureUtmParams(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
    const fresh: Record<string, string> = {};
    for (const k of keys) {
      const val = params.get(k);
      if (val) fresh[k] = val;
    }

    if (Object.keys(fresh).length > 0) {
      localStorage.setItem(
        UTM_STORAGE_KEY,
        JSON.stringify({ savedAt: Date.now(), data: fresh })
      );
      return fresh;
    }

    const stored = localStorage.getItem(UTM_STORAGE_KEY);
    if (!stored) return {};
    const parsed = JSON.parse(stored) as { savedAt: number; data: Record<string, string> };
    if (Date.now() - parsed.savedAt > THIRTY_DAYS_MS) {
      localStorage.removeItem(UTM_STORAGE_KEY);
      return {};
    }
    return parsed.data ?? {};
  } catch {
    return {};
  }
}

export function trackEvent(event: AnalyticsEventName, payload: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const sanitized: Record<string, unknown> = { event, timestamp: Date.now() };
  for (const [k, v] of Object.entries(payload)) {
    if (!PII_KEYS.has(k)) {
      sanitized[k] = v;
    }
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(sanitized);
}

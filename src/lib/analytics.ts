export type ConversionEventName =
  | 'page_view'
  | 'language_change'
  | 'demo_open'
  | 'demo_complete'
  | 'pricing_view'
  | 'pricing_calculator_used'
  | 'whatsapp_click'
  | 'contact_click'
  | 'contact_form_submit'
  | 'setup_guide_view'
  | 'integration_view'
  | 'winols_integration_view'
  | 'evc_reseller_view'
  | 'sign_up_start'
  | 'sign_up'
  | 'portal_created'
  | 'domain_connected'
  | 'portal_activated'
  | 'first_credit_purchase'
  | 'first_order_completed'
  | 'showcase_viewed'
  | 'showcase_filter_used'
  | 'showcase_customer_clicked'
  | 'showcase_api_clicked'
  | 'showcase_white_label_clicked'
  | 'showcase_signup_clicked'
  | 'showcase_demo_clicked'
  | 'showcase_case_study_clicked';

const PLACEHOLDER_IDS = new Set([
  '',
  'G-XXXXXXXXXX',
  'G-XXXXXXXX',
  'G-0000000000',
  'YOUR_GA_ID',
]);

const DEFAULT_GA_ID = 'G-MVSPE7P5QD';

/**
 * Validates that a GA4 measurement ID is genuine and never a placeholder.
 * Uses the configured TunerPortal GA4 property (G-MVSPE7P5QD) and prevents
 * G-XXXXXXXXXX from ever shipping in production builds.
 */
export function getValidGaId(): string | null {
  const raw = (process.env.NEXT_PUBLIC_GA_ID || DEFAULT_GA_ID).trim();
  if (!raw || PLACEHOLDER_IDS.has(raw.toUpperCase())) {
    return null;
  }
  if (!/^G-[A-Z0-9]{6,}$/i.test(raw)) {
    return null;
  }
  return raw;
}

export const CONSENT_STORAGE_KEY = 'tp_cookie_consent_v1';

export interface ConsentPreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export function readStoredConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      necessary: true,
      analytics: parsed.analytics,
      marketing: Boolean(parsed.marketing),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function callGtag(
  command: string,
  target: unknown,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  // IMPORTANT: Google's gtag.js ONLY processes `Arguments` objects pushed into
  // window.dataLayer — plain JS Arrays from `(...args)` are silently ignored.
  if (typeof w.gtag !== 'function') {
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  }
  if (params !== undefined) {
    w.gtag(command, target, params);
  } else {
    w.gtag(command, target);
  }
}

export function applyGtagConsent(
  prefs: ConsentPreferences,
  sendPageViewNow = false
): void {
  if (typeof window === 'undefined') return;
  // Lets ConsentGatedAnalytics load GA right after the visitor accepts.
  window.dispatchEvent(new Event('tp-consent-changed'));
  callGtag('consent', 'update', {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
  });

  if (prefs.analytics && sendPageViewNow) {
    const gaId = getValidGaId();
    if (gaId) {
      callGtag('event', 'page_view', {
        page_path: window.location.pathname,
        page_location: window.location.href,
        send_to: gaId,
      });
    }
  }
}

// Strict allowlist of safe non-PII event parameter keys
const SAFE_PARAM_KEYS = new Set([
  'locale',
  'source',
  'location',
  'section',
  'page_path',
  'target_locale',
  'from_locale',
  'view_mode',
  'scenario',
  'vehicle_type',
  'provider',
  'integration',
  'step',
  'value',
  'currency',
  'category',
  'integration_type',
  'country',
  'feature',
]);

/**
 * Privacy-safe GA4 event dispatcher.
 * - Never fires if analytics consent has not been granted.
 * - Strips any non-allowlisted fields so emails, domains, and ECU filenames
 *   can never leak into analytics.
 */
export function trackEvent(
  eventName: ConversionEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  const consent = readStoredConsent();
  if (!consent?.analytics) return;

  const sanitized: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (SAFE_PARAM_KEYS.has(k)) {
        sanitized[k] = v;
      }
    }
  }

  callGtag('event', eventName, sanitized);
}

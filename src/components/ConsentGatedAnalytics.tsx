'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

import { readStoredConsent } from '@/lib/analytics';

/** Fired by `applyGtagConsent` whenever the visitor saves a cookie choice. */
export const CONSENT_CHANGED_EVENT = 'tp-consent-changed';

/**
 * Google Analytics 4, loaded only after the visitor accepted analytics
 * cookies — nothing is fetched from Google before that. Ads storage stays
 * denied unless marketing was accepted too (Consent Mode v2).
 */
export function ConsentGatedAnalytics({ gaId }: { gaId: string }) {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const check = () => {
      const consent = readStoredConsent();
      if (consent && consent.analytics) setGranted(true);
    };
    check();
    window.addEventListener(CONSENT_CHANGED_EVENT, check);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, check);
  }, []);

  if (!granted) return null;

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = function gtag(){window.dataLayer.push(arguments);};
          var c = {};
          try { c = JSON.parse(localStorage.getItem('tp_cookie_consent_v1') || '{}'); } catch (e) {}
          window.gtag('consent', 'default', {
            'analytics_storage': c.analytics ? 'granted' : 'denied',
            'ad_storage': c.marketing ? 'granted' : 'denied',
            'ad_user_data': c.marketing ? 'granted' : 'denied',
            'ad_personalization': c.marketing ? 'granted' : 'denied'
          });
          window.gtag('js', new Date());
          window.gtag('config', '${gaId}', { 'anonymize_ip': true });
        `}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
    </>
  );
}

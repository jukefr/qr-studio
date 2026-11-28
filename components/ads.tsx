'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { site } from '@/site.config';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

const CONSENT_KEY = 'consent.ads.v1';

/**
 * Loads AdSense after consent, and only when ads are configured. While ads are
 * disabled this component renders nothing and ships no third-party code.
 */
export function Ads({ locale, t }: { locale: Locale; t: Messages['common'] }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const enabled = site.ads.enabled && Boolean(client);
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const load = () => {
      if (cancelled || document.querySelector('script[data-adsense]')) return;

      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.dataset.adsense = 'true';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client!)}`;
      script.addEventListener('load', () => {
        for (const ad of document.querySelectorAll('ins.adsbygoogle')) {
          try {
            (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle ??= [];
            (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle.push({});
          } catch {
            /* ad blocked */
          }
        }
      });
      document.head.append(script);
    };

    const choice = localStorage.getItem(CONSENT_KEY);
    if (choice === 'yes') load();
    else if (choice !== 'no') setAsk(true);

    return () => {
      cancelled = true;
    };
  }, [enabled, client]);

  if (!enabled || !ask) return null;

  const decide = (value: 'yes' | 'no') => {
    localStorage.setItem(CONSENT_KEY, value);
    setAsk(false);
    if (value === 'yes') window.location.reload();
  };

  return (
    <div className="consent" role="dialog" aria-label={t.consent.label}>
      <p>
        {t.consent.body} <Link href={localePath(locale, '/privacy')}>{t.nav.privacy}</Link>
      </p>
      <div className="consent__actions">
        <button type="button" className="button is-small" onClick={() => decide('no')}>
          {t.consent.decline}
        </button>
        <button type="button" className="button is-primary is-small" onClick={() => decide('yes')}>
          {t.consent.accept}
        </button>
      </div>
    </div>
  );
}

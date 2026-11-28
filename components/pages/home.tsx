import Link from 'next/link';

import { AdSlot } from '@/components/ad-slot';
import { GuideList } from '@/components/guide-list';
import { Hero } from '@/components/hero';
import { JsonLd } from '@/components/json-ld';
import { QrStudio } from '@/components/qr-studio';
import { SectionHead } from '@/components/section-head';
import { Emphasis } from '@/components/pages/text';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

export function HomePage({ locale, t }: { locale: Locale; t: Messages }) {
  const faqs = t.home.faq.items;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: site.name,
              url: site.domain,
              description: t.home.meta.description,
              inLanguage: locale,
            },
            {
              '@type': 'WebApplication',
              name: site.name,
              url: site.domain,
              description: t.home.meta.description,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: t.home.webApplication.operatingSystem,
              browserRequirements: t.home.webApplication.browserRequirements,
              isAccessibleForFree: true,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              creator: { '@type': 'Organization', name: site.author, url: site.domain },
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ],
        }}
      />

      <div className="qr-home-hero">
        <Hero
          eyebrow={t.home.hero.eyebrow}
          title={
            <Emphasis text={t.home.hero.title} emphasis={t.home.hero.emphasis} />
          }
          lede={t.home.hero.lede}
        />
      </div>

      <section className="qr-tool-section" aria-label={t.home.toolSectionLabel}>
        <div className="wrap">
          <QrStudio t={t.tool} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t.home.device.title} description={t.home.device.description} />

          <div className="grid grid--3">
            {t.home.device.cells.map((cell) => (
              <div className="cell" key={cell.label}>
                <span className="cell__label">{cell.label}</span>
                <h3>{cell.title}</h3>
                <p>{cell.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t.home.checks.title} description={t.home.checks.description} />

          <div className="grid grid--2">
            {t.home.checks.cells.map((cell) => (
              <div className="cell" key={cell.label}>
                <span className="cell__label">{cell.label}</span>
                <h3>{cell.title}</h3>
                <p>{cell.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSlot slot="inline" label={t.common.advertisement} />

      <section className="section">
        <div className="wrap">
          <SectionHead
            title={t.home.guides.title}
            description={t.home.guides.description}
            action={
              <Link href={localePath(locale, '/guides')} className="text-link">
                {t.common.allGuides}
              </Link>
            }
          />
          <GuideList limit={4} locale={locale} t={t} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t.home.faq.title} description={t.home.faq.description} />

          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <p className="wrap mono muted" style={{ fontSize: 'var(--text-xs)', paddingBottom: '2.5rem' }}>
        {t.home.styleNote}{' '}
        <Link href={localePath(locale, '/privacy')}>{t.common.nav.privacy}</Link>.
      </p>
    </>
  );
}

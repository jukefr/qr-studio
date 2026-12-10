import Link from 'next/link';

import { AdSlot } from '@/components/ad-slot';
import { GuideList } from '@/components/guide-list';
import { JsonLd } from '@/components/json-ld';
import { QrSpecimens } from '@/components/qr-specimens';
import { QrStudio } from '@/components/qr-studio';
import { SectionHead } from '@/components/section-head';
import { Emphasis } from '@/components/pages/text';
import { localePath, type Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';
import { site } from '@/site.config';

const BILL_PASS_CLASSES = ['bill-step--pass-1', 'bill-step--pass-2', 'bill-step--ink'] as const;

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

      <section className="hero hero--bench" aria-label={t.home.toolSectionLabel}>
        <div className="wrap hero__frame">
          <QrStudio
            t={t.tool}
            header={
              <>
                <h1>
                  <Emphasis text={t.home.hero.title} emphasis={t.home.hero.emphasis} />
                </h1>
                <p className="lede">{t.home.hero.lede}</p>
              </>
            }
          />
        </div>
      </section>

      <section className="section section--paper-2 grain">
        <div className="wrap">
          <SectionHead title={t.home.device.title} description={t.home.device.description} />

          <ol className="bill-steps">
            {t.home.device.cells.map((cell, index) => (
              <li
                className={`bill-step ${BILL_PASS_CLASSES[index % BILL_PASS_CLASSES.length]}`}
                key={cell.label}
              >
                <h3>{cell.title}</h3>
                <p>{cell.body}</p>
              </li>
            ))}
          </ol>

          <QrSpecimens t={t.tool} />
        </div>
      </section>

      <section className="section section--wide-gap">
        <div className="wrap">
          <SectionHead title={t.home.checks.title} description={t.home.checks.description} />

          <div className="checks-bento">
            <figure
              className="checks-capture"
              data-slot="checks-capture"
              data-kind="product"
              data-alt="Live QR Studio Overprint proof plate warning about low contrast and a one-module quiet zone"
            >
              <img
                src="/images/qr-style-checks.png"
                width={1066}
                height={1684}
                loading="lazy"
                alt="QR Studio Overprint proof plate displaying live low-contrast and quiet-zone scannability warnings beneath a rounded-module QR code"
              />
            </figure>

            <div className="inspection-sheet">
              <div className="inspection-sheet__list">
                {t.home.checks.cells.map((cell) => (
                  <article className="inspection-sheet__row" key={cell.label}>
                    <div className="inspection-sheet__term">
                      <h3 className="inspection-sheet__title">{cell.title}</h3>
                      <span className="inspection-sheet__tag">{cell.label}</span>
                    </div>
                    <p className="inspection-sheet__desc">{cell.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdSlot slot="inline" label={t.common.advertisement} />

      <section className="section section--ink grain grain--on-ink">
        <div className="wrap guides-layout">
          <div className="guides-layout__lead">
            <SectionHead
              layout="stack"
              title={t.home.guides.title}
              description={t.home.guides.description}
              action={
                <Link href={localePath(locale, '/guides')} className="text-link">
                  {t.common.allGuides}
                </Link>
              }
            />

            <figure
              className="craft-plate"
              data-slot="print-craft"
              data-alt="Hands pulling a wooden squeegee with black ink across a silkscreen frame"
            >
              <img
                src="/images/photos/screen-printing-demonstration-at-tedxutm-1920.jpg"
                width={1920}
                height={1280}
                loading="lazy"
                alt="Hands pulling a wooden squeegee across an inked silkscreen frame"
              />
            </figure>
          </div>

          <div className="guides-layout__index">
            <GuideList limit={4} locale={locale} t={t} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap faq-layout">
          <SectionHead
            layout="stack"
            title={t.home.faq.title}
            description={t.home.faq.description}
          />

          <div className="faq-col">
            <div className="faq">
              {faqs.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>

            <p className="site-foot__privacy faq-privacy-note">
              {t.home.styleNote}{' '}
              <Link href={localePath(locale, '/privacy')}>{t.common.nav.privacy}</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

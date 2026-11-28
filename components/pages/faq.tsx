import { Hero } from '@/components/hero';
import { JsonLd } from '@/components/json-ld';
import { Emphasis } from '@/components/pages/text';
import { Markdown } from '@/lib/i18n/markdown';
import type { Locale } from '@/lib/i18n/locales';
import type { Messages } from '@/lib/i18n/messages';

export function FaqPage({ locale, t }: { locale: Locale; t: Messages }) {
  const faqs = t.faq.items;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: locale,
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />

      <Hero
        eyebrow={t.faq.hero.eyebrow}
        title={<Emphasis text={t.faq.hero.title} emphasis={t.faq.hero.emphasis} />}
        lede={t.faq.hero.lede}
      />

      <section className="section">
        <div className="wrap--prose">
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>

          <div className="prose" style={{ marginTop: '2rem' }}>
            <Markdown text={t.faq.footer} locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}

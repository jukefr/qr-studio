import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';
import { SectionHead } from '@/components/section-head';
import { QrStudio } from '@/components/qr-studio';
import { GuideList } from '@/components/guide-list';
import { AdSlot } from '@/components/ad-slot';
import { JsonLd } from '@/components/json-ld';


const homeFaqs = [
  {
    q: 'Do the QR codes expire?',
    a: 'No. The data is stored in the pattern itself. There is no redirect service and no account, so the code works as long as the page, number or network behind it exists.',
  },
  {
    q: 'Is anything uploaded?',
    a: 'No. JavaScript generates the SVG and PNG on your device. The page keeps only your colour and shape preferences in local storage. Form fields are not saved.',
  },
  {
    q: 'Why does a code stop scanning?',
    a: 'Usually contrast, size or the quiet zone. Use dark modules on a light background, leave four modules of space around the code, and print it large enough for the distance. The checks list warns before you download.',
  },
  {
    q: 'What does error correction do?',
    a: 'It stores extra data so a scanner can recover from damage, glare or a logo. L recovers about 7% of the code, M 15%, Q 25% and H 30%. H makes the pattern denser.',
  },
  {
    q: 'Can I use the codes commercially?',
    a: 'Yes. Codes you make here are yours to print on menus, packaging, cards or signs. The terms cover the short version.',
  },
];

export const metadata = pageMetadata({
  title: `${site.name} · ${site.tagline}`,
  description: site.description,
  path: '/',
});

export default function HomePage() {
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
              description: site.description,
              inLanguage: site.locale,
            },
            {
              '@type': 'WebApplication',
              name: site.name,
              url: site.domain,
              description: site.description,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'Any modern browser',
              browserRequirements: 'Requires JavaScript',
              isAccessibleForFree: true,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              creator: { '@type': 'Organization', name: site.author, url: site.domain },
            },
            {
              '@type': 'FAQPage',
              mainEntity: homeFaqs.map((item) => ({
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
          eyebrow="Client-side QR codes"
          title={
            <>
              QR codes that <em>keep working</em>.
            </>
          }
          lede="Make one for a link, a Wi-Fi network, a contact card, an email, a text, a phone number, a map pin or a calendar event. Your browser builds the code, so nothing is uploaded."
        />
      </div>

      <section className="qr-tool-section" aria-label="QR code generator">
        <div className="wrap">
          <QrStudio />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead
            title="Made on your device"
            description="The tool runs in the browser. There is no queue, no account and no upload."
          />

          <div className="grid grid--3">
            <div className="cell">
              <span className="cell__label">01</span>
              <h3>Nothing leaves the page</h3>
              <p>
                JavaScript builds the matrix from what you type. Wi-Fi passwords, contact cards and
                links never reach a server.
              </p>
            </div>
            <div className="cell">
              <span className="cell__label">02</span>
              <h3>Static, not rented</h3>
              <p>
                There is no redirect service between the code and its destination. Print it once
                and it keeps working as long as the link or number behind it exists.
              </p>
            </div>
            <div className="cell">
              <span className="cell__label">03</span>
              <h3>Files for screen and print</h3>
              <p>
                Download SVG for a printer or PNG from 512 to 4096 pixels. Colours, gradients and a
                logo are included, with no watermark.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead
            title="Checks before you download"
            description="The check panel computes these from the same numbers the export uses."
          />

          <div className="grid grid--2">
            <div className="cell">
              <span className="cell__label">Contrast</span>
              <h3>Modules against background</h3>
              <p>
                Under 3:1 is an error. Between 3:1 and 4.5:1 is a warning. Both stops of a gradient
                are tested.
              </p>
            </div>
            <div className="cell">
              <span className="cell__label">Quiet zone</span>
              <h3>Space around the code</h3>
              <p>
                Four modules of empty space is the safe minimum. At two or fewer, a scanner can miss
                the code entirely.
              </p>
            </div>
            <div className="cell">
              <span className="cell__label">Logo</span>
              <h3>Error correction and coverage</h3>
              <p>
                Adding a logo switches the code to error correction H when the setting is on Auto.
                The panel also checks how much of the code the logo box covers.
              </p>
            </div>
            <div className="cell">
              <span className="cell__label">Export</span>
              <h3>Pixels per module</h3>
              <p>
                A larger PNG is not automatically a better print. The check compares the file size
                with the module count and warns when each module gets less than four pixels.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AdSlot slot="inline" />

      <section className="section">
        <div className="wrap">
          <SectionHead
            title="Before you print"
            description="Four guides on the choices that decide whether a code scans."
            action={
              <Link href="/guides" className="text-link">
                All guides
              </Link>
            }
          />
          <GuideList limit={4} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead
            title="Questions that come up"
            description="Short answers about expiry, privacy and the reasons a code fails to scan."
          />

          <div className="faq">
            {homeFaqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <p className="wrap mono muted" style={{ fontSize: 'var(--text-xs)', paddingBottom: '2.5rem' }}>
        Style preferences stay in this browser. <Link href="/privacy">Privacy</Link>.
      </p>
    </>
  );
}

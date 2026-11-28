import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';
import { JsonLd } from '@/components/json-ld';

const faqs = [
  {
    q: 'Do the QR codes expire?',
    a: 'No. The destination is stored in the pattern itself. There is no redirect service and no account, so the code works as long as the page, number or network behind it exists.',
  },
  {
    q: 'Is anything uploaded?',
    a: 'No. The matrix, SVG and PNG are built in your browser. Text you type and logo files stay in the page memory, and neither is sent to a server.',
  },
  {
    q: 'Can anyone read the Wi-Fi password in the code?',
    a: 'Yes. A Wi-Fi code contains the network password as plain text. Anyone who scans it, including a scanner app that shows the raw payload, can read the password. Use a guest network for codes you print in public.',
  },
  {
    q: 'Why does a printed code stop scanning?',
    a: 'Usually contrast, size or the quiet zone. The print may also be scaled down, glossy or placed behind glass. Keep dark modules on a light background, leave four modules of empty space, and test one printed copy before the full run.',
  },
  {
    q: 'What does error correction do?',
    a: 'It stores extra data so a scanner can recover from damage, glare or a logo. L recovers about 7% of the code, M 15%, Q 25% and H 30%. H makes the pattern denser, and the tool switches to it when you add a logo and leave error correction on Auto.',
  },
  {
    q: 'Is my logo saved?',
    a: 'No. The file is read in the browser and kept in memory for the current page. Style choices such as colours and module shape are saved in local storage, but the logo image is left out.',
  },
  {
    q: 'Which file should I send to a printer?',
    a: 'Send the SVG when the printer accepts it. It scales without losing sharp edges. Use PNG when the layout tool needs a bitmap, and pick 1024 pixels or more for anything larger than a few centimetres.',
  },
  {
    q: 'Can I use the codes commercially?',
    a: 'Yes. Codes you make here are yours to print on menus, packaging, cards or signs. The terms page covers the short version.',
  },
];

export const metadata = pageMetadata({
  title: `QR code questions about expiry, Wi-Fi and print · ${site.name}`,
  description:
    'Do codes expire, is anything uploaded, can someone read a Wi-Fi password, and which file goes to a printer. Short answers.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />

      <Hero
        eyebrow="FAQ"
        title={
          <>
            Before you <em>print it</em>.
          </>
        }
        lede="Short answers about expiry, privacy, Wi-Fi passwords and the reasons a code fails to scan."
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

          <p style={{ marginTop: '2rem' }}>
            Still stuck? <Link href="/contact">Send a note</Link>, or read the{' '}
            <Link href="/guides">guides</Link>.
          </p>
        </div>
      </section>
    </>
  );
}

import Link from 'next/link';

import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';
import { GuideList } from '@/components/guide-list';

export const metadata = pageMetadata({
  title: `QR code guides for link, Wi-Fi and print · ${site.name}`,
  description:
    'Make a link code that survives a print run, a Wi-Fi code guests can join, a logo that still scans, and a file sized for paper.',
  path: '/guides',
});

export default function GuidesPage() {
  return (
    <>
      <Hero
        eyebrow="Guides"
        title={
          <>
            Codes that work <em>off the screen</em>.
          </>
        }
        lede="Four short guides for the parts that decide whether a code scans: the destination, the network password, the logo and the paper."
        actions={
          <Link href="/" className="button is-primary">
            Make a code
          </Link>
        }
      />

      <section className="section">
        <div className="wrap">
          <GuideList />
        </div>
      </section>

      <section className="section">
        <div className="wrap--prose prose">
          <h2>Start with the destination</h2>
          <p>
            Most failures happen before the design: a link that needs a login, a network password
            typed once and never tested, or a logo covering more of the code than the recovery data
            can replace. Fix the content first, then the style.
          </p>
          <p>
            Every guide ends with the next step so you can move from a link to a print file without
            hunting through the site. The <Link href="/">generator</Link> is on the home page and
            runs in your browser.
          </p>
        </div>
      </section>
    </>
  );
}

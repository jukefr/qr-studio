import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';

export const metadata = pageMetadata({
  title: `QR Studio terms: ownership, acceptable use and liability`,
  description:
    'The short terms for QR Studio: free to use, your codes stay yours, no warranty, and the rules for acceptable use.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <>
      <Hero
        eyebrow="Terms"
        title={
          <>
            The <em>short version</em>.
          </>
        }
        lede="Last updated 28 November 2026."
      />

      <section className="section">
        <div className="wrap--prose prose">
          <h2>Using the site</h2>
          <p>
            You may use the generator for personal and commercial work at no cost. No account is
            required and there is no download limit.
          </p>

          <h2>Your codes</h2>
          <p>
            You keep the rights to anything you enter. Because the generator runs in your browser,
            the operator never receives a copy and cannot recover, change or delete it.
          </p>
          <p>
            A code is static. Once it is printed or shared, it points at the destination you chose
            until that destination changes or disappears. There is no redirect service and no way to
            edit a code after export.
          </p>

          <h2>Acceptable use</h2>
          <p>Do not use the site to create or distribute:</p>
          <ul>
            <li>malware, phishing pages or fraudulent forms;</li>
            <li>codes that impersonate a person, network or organisation in order to deceive;</li>
            <li>content that infringes someone else's rights.</li>
          </ul>

          <h2>Wi-Fi and other shared data</h2>
          <p>
            A Wi-Fi code contains the network password in readable form. You are responsible for
            deciding where that code is printed and who can see it. The same applies to contact
            details and any other payload you choose to publish.
          </p>

          <h2>No warranty</h2>
          <p>
            The site is provided as is, without warranty of any kind. A code that scans on screen may
            fail on paper, on an old phone or behind glass. Test anything you generate before you
            print it, publish it or rely on it.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the extent permitted by law, the operator is not liable for indirect or consequential
            loss arising from use of the site, including a failed print run or a code that stops
            matching its destination.
          </p>

          <h2>Advertising</h2>
          <p>
            Pages may show third-party ads when advertising is enabled. Advertisers are responsible
            for their own content. See the <a href="/privacy">privacy policy</a> for how consent and
            cookies work.
          </p>

          <h2>Changes</h2>
          <p>
            These terms may be updated. The date above changes when they do. Continued use after a
            change means you accept the new version.
          </p>

          <h2>Contact</h2>
          <p>
            Questions go to <a href={`mailto:${site.email}`}>{site.email}</a> or the{' '}
            <a href="/contact">contact page</a>.
          </p>
        </div>
      </section>
    </>
  );
}

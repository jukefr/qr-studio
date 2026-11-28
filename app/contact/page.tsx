import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';

export const metadata = pageMetadata({
  title: `Contact QR Studio about a code that will not scan`,
  description:
    'Report a scan failure, ask a licensing question, or send a correction about a guide. One address, read by a person.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <Hero
        eyebrow="Contact"
        title={
          <>
            One address, read by a <em>person</em>.
          </>
        }
        lede="No form, no ticket system, no chat widget. Email is the whole support desk."
      />

      <section className="section">
        <div className="wrap--prose prose">
          <p style={{ fontSize: '1.3rem' }}>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>

          <h2>Good reasons to write</h2>
          <ul>
            <li>
              A code that will not scan. Include the payload type, the file you exported, the phone
              model and whether the preview worked.
            </li>
            <li>A page that renders wrong. Include the route and the browser.</li>
            <li>A commercial or licensing question about the tool or its output.</li>
            <li>A factual correction in a guide, with the source.</li>
          </ul>

          <h2>What to expect</h2>
          <p>
            A reply within a few days, usually. This is a small project, not a support desk with
            shifts. There are no accounts to recover and no stored codes to delete, because the site
            keeps neither.
          </p>
          <p>
            If the problem is a password or a private link, do not send the real value. Send a test
            value with the same shape, or describe the pattern.
          </p>

          <h2>Before you write</h2>
          <p>
            The <a href="/faq">FAQ</a> covers expiry, uploads and Wi-Fi passwords. The{' '}
            <a href="/guides">guides</a> cover the common print and logo failures. Both are shorter
            than waiting for an email.
          </p>
        </div>
      </section>
    </>
  );
}

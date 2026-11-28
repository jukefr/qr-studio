import { pageMetadata } from '@/lib/seo';
import { site } from '@/site.config';
import { Hero } from '@/components/hero';

export const metadata = pageMetadata({
  title: `Privacy: what QR Studio keeps in your browser`,
  description:
    'What the QR generator keeps in your browser, what a logo file does, what local storage holds, and when advertising could load.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <>
      <Hero
        eyebrow="Privacy"
        title={
          <>
            Your codes stay in <em>this browser</em>.
          </>
        }
        lede="Last updated 28 November 2026."
      />

      <section className="section">
        <div className="wrap--prose prose">
          <h2>What you type into the generator</h2>
          <p>
            The fields for a link, Wi-Fi network, contact card or event are held in page memory by
            the running JavaScript. They are not sent to this server and not written to disk. When
            you reload or close the page, they are gone.
          </p>
          <p>
            The page makes no network request while you edit or export a code. Once the code has
            loaded, the generator keeps working if the connection drops.
          </p>

          <h2>Logo files</h2>
          <p>
            A logo is read with the browser's FileReader API and converted to a data URL in memory.
            The page uses that copy to draw the preview and the exported file. The image is never
            uploaded, and it is not included when style preferences are saved.
          </p>

          <h2>What stays on your device</h2>
          <p>
            Style choices are saved in <code>localStorage</code> under{' '}
            <code>qrstudiostyle.v1</code>. The record holds the error correction level, quiet zone,
            module and corner shapes, colours, gradient angle, logo size and shape, and the selected
            PNG size. It does not hold the payload you typed or the logo image.
          </p>
          <p>
            You can remove it through your browser's site-data settings. The page will fall back to
            the default style on the next visit.
          </p>

          <h2>Downloads and the clipboard</h2>
          <p>
            PNG and SVG files are generated in the browser from a blob URL. The download goes from
            the page to your device; no copy passes through the server. The copy button writes a PNG
            to the system clipboard only when you press it, and only if the browser allows it.
          </p>

          <h2>Advertising</h2>
          <p>
            Advertising is off in this build. No AdSense script loads, no cookies are set for ads,
            and the consent dialog does not appear. The slot markup renders nothing while the
            setting is false, so there is no reserved empty space either.
          </p>
          <p>
            If advertising is enabled later, Google AdSense will load only after you accept the
            consent dialog. The answer is stored under <code>consent.ads.v1</code>. Google and its
            partners may then set cookies or use device identifiers to measure and personalise ads.
            Declining prevents the script from loading.
          </p>
          <p>
            Google describes its handling of partner data in the{' '}
            <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">
              Google privacy and terms
            </a>
            . Personalised advertising can be controlled at{' '}
            <a href="https://adssettings.google.com" rel="noopener">
              adssettings.google.com
            </a>
            .
          </p>

          <h2>Analytics</h2>
          <p>
            No analytics script is configured. If one is added, it will need the same consent gate as
            advertising, and this page will name the provider before it ships.
          </p>

          <h2>Server logs</h2>
          <p>
            The hosting provider records standard request data: IP address, user agent, requested URL
            and time. Those logs are used for security and uptime, not for profiles. They do not
            contain anything you typed into the generator.
          </p>

          <h2>Fonts and third parties</h2>
          <p>
            Fonts are served from this domain through the framework's font pipeline, so visiting a
            page does not contact Google Fonts. While advertising is off, there are no third-party
            scripts on the site.
          </p>

          <h2>Your rights</h2>
          <p>
            Because the server keeps no codes, there is usually nothing to export or delete. For a
            question about this policy, write to <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>

          <h2>Children</h2>
          <p>
            The site is not directed at children under 13 and does not knowingly collect information
            from them.
          </p>

          <h2>Changes</h2>
          <p>
            If this policy changes, the date at the top changes with it. Material changes will be
            noted on the <a href="/about">about page</a>.
          </p>
        </div>
      </section>
    </>
  );
}

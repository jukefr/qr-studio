import { fill } from '@/components/pages/text';
import { createMatrix } from '@/lib/qr/matrix';
import { buildPayload } from '@/lib/qr/payloads';
import { sceneToSvg } from '@/lib/qr/render';
import { buildScene, type QrStyle } from '@/lib/qr/scene';
import type { Messages } from '@/lib/i18n/messages';

type SpecimenSpec = {
  id: string;
  presetKey: 'presetClassic' | 'presetPaper' | 'presetViolet';
  tabKey: 'url' | 'wifi' | 'vcard';
  payload: string;
  ecl: 'M' | 'H';
  style: QrStyle;
};

const SPECIMENS: SpecimenSpec[] = [
  {
    id: 'classic-url',
    presetKey: 'presetClassic',
    tabKey: 'url',
    payload: buildPayload('url', { url: 'https://qr.juke.fr' }),
    ecl: 'M',
    style: {
      margin: 4,
      moduleShape: 'square',
      eyeShape: 'square',
      fg: { type: 'solid', color: '#111114', from: '#111114', to: '#111114', angle: 45 },
      bg: '#ffffff',
      logo: { src: null, size: 0.18, shape: 'rounded', pad: 0.1 },
    },
  },
  {
    id: 'paper-wifi',
    presetKey: 'presetPaper',
    tabKey: 'wifi',
    payload: buildPayload('wifi', {
      ssid: 'Guest-Studio',
      security: 'WPA',
      password: 'example-pass',
      hidden: false,
    }),
    ecl: 'M',
    style: {
      margin: 4,
      moduleShape: 'rounded',
      eyeShape: 'rounded',
      fg: { type: 'solid', color: '#1f2937', from: '#1f2937', to: '#1f2937', angle: 45 },
      bg: '#fffdf7',
      logo: { src: null, size: 0.18, shape: 'rounded', pad: 0.1 },
    },
  },
  {
    id: 'violet-vcard',
    presetKey: 'presetViolet',
    tabKey: 'vcard',
    payload: buildPayload('vcard', {
      firstName: 'Example',
      lastName: 'Studio',
      email: 'hello@example.com',
      url: 'https://example.com',
    }),
    ecl: 'H',
    style: {
      margin: 4,
      moduleShape: 'dots',
      eyeShape: 'circle',
      fg: { type: 'gradient', color: '#6d28d9', from: '#6d28d9', to: '#db2777', angle: 45 },
      bg: '#ffffff',
      logo: { src: null, size: 0.18, shape: 'rounded', pad: 0.1 },
    },
  },
];

/**
 * Three real, scannable QR specimens rendered server-side by QR Studio's own
 * matrix, scene and SVG pipeline using its three built-in presets.
 */
const SPECIMEN_PASS_CLASSES = [
  'specimen-card--pass-1',
  'specimen-card--pass-2',
  'specimen-card--ink',
] as const;

export function QrSpecimens({ t }: { t: Messages['tool'] }) {
  return (
    <ul className="specimen-rail" tabIndex={0} aria-label={t.style.presets}>
      {SPECIMENS.map((spec, index) => {
        const matrix = createMatrix(spec.payload, spec.ecl);
        const scene = buildScene({ matrix, style: spec.style });
        const title = `${t.tabs[spec.tabKey]} (${t.style[spec.presetKey]})`;
        const svg = sceneToSvg(scene, { title });
        const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        const passClass = SPECIMEN_PASS_CLASSES[index % SPECIMEN_PASS_CLASSES.length];

        return (
          <li className="specimen-rail__item" key={spec.id}>
            <article className={`specimen-card ${passClass}`}>
              <div className="specimen-card__head">
                <span>{fill(t.meta.version, { version: matrix.version })}</span>
                <span>{fill(t.meta.modules, { count: matrix.count })}</span>
                <span>{fill(t.meta.ecl, { ecl: matrix.ecl })}</span>
              </div>
              <div className="specimen-card__bed">
                <div className="specimen-card__svg">
                  <img src={src} width={212} height={212} alt={title} />
                </div>
              </div>
              <div className="specimen-card__foot">
                <span className="specimen-card__kind">{t.tabs[spec.tabKey]}</span>
                <span className="specimen-card__preset">{t.style[spec.presetKey]}</span>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

import { computeChecks, type Check } from '@/lib/qr/checks';
import { createMatrix, type Ecl } from '@/lib/qr/matrix';
import { buildPayload, describePayload, type QrType } from '@/lib/qr/payloads';
import { sceneToCanvas, sceneToSvg } from '@/lib/qr/render';
import {
  buildScene,
  type EyeShape,
  type Foreground,
  type LogoShape,
  type LogoStyle,
  type ModuleShape,
} from '@/lib/qr/scene';

const STORAGE_KEY = 'qrstudiostyle.v1';
const SAMPLE = 'https://example.com';

type EclChoice = 'auto' | Ecl;

type StudioStyle = {
  ecl: EclChoice;
  margin: number;
  moduleShape: ModuleShape;
  eyeShape: EyeShape;
  fg: Foreground;
  bg: string;
  logo: LogoStyle;
  pngSize: number;
};

const DEFAULT_STYLE: StudioStyle = {
  ecl: 'auto',
  margin: 4,
  moduleShape: 'square',
  eyeShape: 'square',
  fg: { type: 'solid', color: '#111114', from: '#6d28d9', to: '#db2777', angle: 45 },
  bg: '#ffffff',
  logo: { src: null, size: 0.18, shape: 'rounded', pad: 0.1 },
  pngSize: 1024,
};

const TABS: Array<{ type: QrType; label: string }> = [
  { type: 'url', label: 'Website' },
  { type: 'text', label: 'Text' },
  { type: 'wifi', label: 'Wi-Fi' },
  { type: 'vcard', label: 'Contact' },
  { type: 'email', label: 'Email' },
  { type: 'sms', label: 'SMS' },
  { type: 'phone', label: 'Phone' },
  { type: 'geo', label: 'Location' },
  { type: 'event', label: 'Event' },
];

function loadStyle(): StudioStyle {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return DEFAULT_STYLE;
    return {
      ...DEFAULT_STYLE,
      ...saved,
      fg: { ...DEFAULT_STYLE.fg, ...(saved.fg ?? {}) },
      logo: { ...DEFAULT_STYLE.logo, ...(saved.logo ?? {}), src: null },
    };
  } catch {
    return DEFAULT_STYLE;
  }
}

function slugify(value: unknown, fallback: string) {
  const slug = String(value || fallback)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || fallback;
}

function checkMark(level: Check['level']) {
  if (level === 'ok') return '✓';
  if (level === 'info') return 'i';
  return '!';
}

type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  name?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name' | 'value' | 'onChange'>;

function TextField({ id, label, value, onChange, hint, name = id, ...rest }: TextFieldProps) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="control">
        <input
          id={id}
          name={name}
          className="input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...rest}
        />
      </div>
      {hint ? (
        <p className="help" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextAreaFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  name?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'name' | 'value' | 'onChange'>;

function TextAreaField({
  id,
  label,
  value,
  onChange,
  hint,
  name = id,
  ...rest
}: TextAreaFieldProps) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="control">
        <textarea
          id={id}
          name={name}
          className="textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...rest}
        />
      </div>
      {hint ? <p className="help">{hint}</p> : null}
    </div>
  );
}

export function QrStudio() {
  const [type, setType] = useState<QrType>('url');
  const [values, setValues] = useState<Record<string, string | boolean>>({ url: SAMPLE });
  const [style, setStyle] = useState<StudioStyle>(DEFAULT_STYLE);
  const [hydrated, setHydrated] = useState(false);
  const [logoName, setLogoName] = useState('No logo');
  const [status, setStatus] = useState('');

  const logoImage = useRef<HTMLImageElement | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const statusTimer = useRef<number | null>(null);

  useEffect(() => {
    setStyle(loadStyle());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const { logo, ...rest } = style;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, logo: { ...logo, src: null } }));
    } catch {
      // Private mode or a full quota. Style persistence is optional.
    }
  }, [hydrated, style]);

  useEffect(() => {
    return () => {
      if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    };
  }, []);

  const value = (name: string) => String(values[name] ?? '');
  const checked = (name: string) => Boolean(values[name]);

  function setValue(name: string, next: string | boolean) {
    setValues((current) => ({ ...current, [name]: next }));
  }

  function updateStyle(patch: Partial<StudioStyle>) {
    setStyle((current) => ({ ...current, ...patch }));
  }

  function updateForeground(patch: Partial<Foreground>) {
    setStyle((current) => ({ ...current, fg: { ...current.fg, ...patch } }));
  }

  function updateLogo(patch: Partial<LogoStyle>) {
    setStyle((current) => ({ ...current, logo: { ...current.logo, ...patch } }));
  }

  const preferredEcl: Ecl =
    style.ecl === 'auto' ? (style.logo.src ? 'H' : 'M') : (style.ecl as Ecl);

  const payload = buildPayload(type, values);
  const isSample = !payload;
  const payloadText = payload || SAMPLE;
  const description = describePayload(type, values);

  const rendered = useMemo(() => {
    try {
      const matrix = createMatrix(payloadText, preferredEcl);
      const scene = buildScene({ matrix, style });
      return {
        matrix,
        scene,
        svg: sceneToSvg(scene, { title: description }),
        error: '',
      };
    } catch {
      return {
        matrix: null,
        scene: null,
        svg: '',
        error: 'That is too much data for one QR code. Shorten the text or use a link.',
      };
    }
  }, [payloadText, preferredEcl, style, description]);

  const meta = rendered.matrix
    ? `Version ${rendered.matrix.version} · ${rendered.matrix.count} × ${rendered.matrix.count} modules · EC ${rendered.matrix.ecl}${
        rendered.matrix.ecl !== rendered.matrix.requested ? ' (auto-lowered to fit)' : ''
      }`
    : '';

  const checks = useMemo<Check[]>(() => {
    if (!rendered.scene || !rendered.matrix) return [];
    return computeChecks({
      scene: rendered.scene,
      matrix: rendered.matrix,
      pngSize: style.pngSize,
      isSample,
    });
  }, [rendered.scene, rendered.matrix, style.pngSize, isSample]);

  function showStatus(message: string) {
    setStatus(message);
    if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(''), 3500);
  }

  function selectType(next: QrType) {
    setType(next);
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();

    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = TABS.length - 1;

    selectType(TABS[next].type);
    document.getElementById(`tab-${TABS[next].type}`)?.focus();
  }

  function applyPreset(preset: 'classic' | 'paper' | 'violet') {
    setStyle((current) => {
      if (preset === 'classic') {
        return {
          ...current,
          moduleShape: 'square',
          eyeShape: 'square',
          bg: '#ffffff',
          margin: 4,
          fg: { ...current.fg, type: 'solid', color: '#111114' },
        };
      }
      if (preset === 'paper') {
        return {
          ...current,
          moduleShape: 'rounded',
          eyeShape: 'rounded',
          bg: '#fffdf7',
          margin: 4,
          fg: { ...current.fg, type: 'solid', color: '#1f2937' },
        };
      }
      return {
        ...current,
        moduleShape: 'dots',
        eyeShape: 'circle',
        bg: '#ffffff',
        margin: 4,
        fg: { ...current.fg, type: 'gradient', from: '#6d28d9', to: '#db2777', angle: 45 },
      };
    });
  }

  function ensureLogoImage(): Promise<HTMLImageElement | null> {
    const src = style.logo.src;
    if (!src) return Promise.resolve(null);
    if (logoImage.current?.src === src) return Promise.resolve(logoImage.current);

    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        logoImage.current = image;
        resolve(image);
      };
      image.onerror = () => resolve(null);
      image.src = src;
    });
  }

  function fileStem() {
    const raw =
      type === 'url'
        ? values.url
        : type === 'wifi'
          ? values.ssid
          : type === 'vcard'
            ? `${values.firstName ?? ''}-${values.lastName ?? ''}`
            : type === 'event'
              ? values.eventTitle
              : type;
    return `qr-${slugify(raw, type)}`;
  }

  function saveBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function canvasForExport(size: number, image: HTMLImageElement | null): HTMLCanvasElement | null {
    if (!rendered.scene) return null;
    return sceneToCanvas(rendered.scene, size, image);
  }

  async function downloadPng() {
    if (!rendered.scene) return;
    const image = await ensureLogoImage();
    const canvas = canvasForExport(style.pngSize, image);
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (blob) saveBlob(blob, `${fileStem()}-${style.pngSize}.png`);
      else showStatus('The browser could not create the image.');
    }, 'image/png');
  }

  function downloadSvg() {
    if (!rendered.scene) return;
    const svg = sceneToSvg(rendered.scene, { title: fileStem() });
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), `${fileStem()}.svg`);
  }

  async function copyPng() {
    if (!rendered.scene) return;
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      showStatus('Copying images is not supported in this browser. Use Download PNG.');
      return;
    }

    const image = await ensureLogoImage();
    const canvas = canvasForExport(1024, image);
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) {
      showStatus('The browser could not create the image.');
      return;
    }

    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showStatus('Copied to clipboard.');
    } catch {
      showStatus('The browser blocked the clipboard. Use Download PNG instead.');
    }
  }

  function loadLogo(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showStatus('That file is not an image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showStatus('Keep the logo under 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const image = new Image();
      image.onload = () => {
        logoImage.current = image;
        updateLogo({ src });
        setLogoName(file.name);
        showStatus('Logo added.');
      };
      image.onerror = () => showStatus('That image could not be read.');
      image.src = src;
    };
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    updateLogo({ src: null });
    logoImage.current = null;
    setLogoName('No logo');
    if (fileInput.current) fileInput.current.value = '';
  }

  const logoPercent = Math.round(style.logo.size * 100);
  const gradient = style.fg.type === 'gradient';

  return (
    <div className="qr-studio" data-testid="qr-studio" data-hydrated={hydrated ? 'true' : 'false'}>
      <div className="qr-panel">
        <div className="qr-tabs" role="tablist" aria-label="What the QR code should contain">
          {TABS.map((tab, index) => (
            <button
              key={tab.type}
              type="button"
              role="tab"
              id={`tab-${tab.type}`}
              className="qr-tab"
              aria-selected={type === tab.type}
              aria-controls={`panel-${tab.type}`}
              tabIndex={type === tab.type ? 0 : -1}
              onClick={() => selectType(tab.type)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="qr-body" onSubmit={(event) => event.preventDefault()} noValidate>
          <div
            id="panel-url"
            role="tabpanel"
            aria-labelledby="tab-url"
            hidden={type !== 'url'}
          >
            <TextField
              id="url"
              label="Website address"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://example.com"
              spellCheck={false}
              value={value('url')}
              onChange={(next) => setValue('url', next)}
              hint={
                <>
                  A domain works too. <code>example.com</code> becomes <code>https://example.com</code>.
                </>
              }
            />
          </div>

          <div
            id="panel-text"
            role="tabpanel"
            aria-labelledby="tab-text"
            hidden={type !== 'text'}
          >
            <TextAreaField
              id="text"
              label="Text"
              name="text"
              rows={5}
              maxLength={1200}
              placeholder="Any text: a coupon code, a note, a serial number"
              value={value('text')}
              onChange={(next) => setValue('text', next)}
              hint="Up to about 1,200 characters. Very long text creates a dense code that needs a larger print."
            />
          </div>

          <div
            id="panel-wifi"
            role="tabpanel"
            aria-labelledby="tab-wifi"
            hidden={type !== 'wifi'}
          >
            <TextField
              id="ssid"
              label="Network name (SSID)"
              autoComplete="off"
              placeholder="Cafe Guest"
              value={value('ssid')}
              onChange={(next) => setValue('ssid', next)}
            />
            <div className="qr-row qr-row--2">
              <div className="field">
                <label className="label" htmlFor="encryption">
                  Security
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="encryption"
                    name="encryption"
                    value={value('encryption') || 'WPA'}
                    onChange={(event) => setValue('encryption', event.target.value)}
                  >
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open, no password</option>
                  </select>
                </div>
              </div>
              <TextField
                id="password"
                label="Password"
                autoComplete="off"
                placeholder="Password"
                spellCheck={false}
                value={value('password')}
                onChange={(next) => setValue('password', next)}
              />
            </div>
            <label className="checkbox">
              <input
                type="checkbox"
                name="hidden"
                checked={checked('hidden')}
                onChange={(event) => setValue('hidden', event.target.checked)}
              />{' '}
              This network is hidden
            </label>
          </div>

          <div
            id="panel-vcard"
            role="tabpanel"
            aria-labelledby="tab-vcard"
            hidden={type !== 'vcard'}
          >
            <div className="qr-row qr-row--2">
              <TextField
                id="firstName"
                label="First name"
                autoComplete="given-name"
                value={value('firstName')}
                onChange={(next) => setValue('firstName', next)}
              />
              <TextField
                id="lastName"
                label="Last name"
                autoComplete="family-name"
                value={value('lastName')}
                onChange={(next) => setValue('lastName', next)}
              />
            </div>
            <div className="qr-row qr-row--2">
              <TextField
                id="org"
                label="Company"
                autoComplete="organization"
                value={value('org')}
                onChange={(next) => setValue('org', next)}
              />
              <TextField
                id="title"
                label="Job title"
                autoComplete="organization-title"
                value={value('title')}
                onChange={(next) => setValue('title', next)}
              />
            </div>
            <div className="qr-row qr-row--2">
              <TextField
                id="phone"
                label="Phone"
                type="tel"
                autoComplete="tel"
                value={value('phone')}
                onChange={(next) => setValue('phone', next)}
              />
              <TextField
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                value={value('email')}
                onChange={(next) => setValue('email', next)}
              />
            </div>
            <TextField
              id="website"
              label="Website"
              inputMode="url"
              placeholder="example.com"
              value={value('website')}
              onChange={(next) => setValue('website', next)}
            />
            <TextField
              id="address"
              label="Address"
              autoComplete="street-address"
              value={value('address')}
              onChange={(next) => setValue('address', next)}
            />
            <TextAreaField
              id="note"
              label="Note"
              name="note"
              rows={3}
              maxLength={400}
              placeholder="Anything the contact should know"
              value={value('note')}
              onChange={(next) => setValue('note', next)}
            />
          </div>

          <div
            id="panel-email"
            role="tabpanel"
            aria-labelledby="tab-email"
            hidden={type !== 'email'}
          >
            <TextField
              id="to"
              label="Send to"
              type="email"
              autoComplete="email"
              placeholder="hello@example.com"
              value={value('to')}
              onChange={(next) => setValue('to', next)}
            />
            <TextField
              id="subject"
              label="Subject"
              value={value('subject')}
              onChange={(next) => setValue('subject', next)}
            />
            <TextAreaField
              id="body"
              label="Message"
              name="body"
              rows={4}
              placeholder="The email body"
              value={value('body')}
              onChange={(next) => setValue('body', next)}
            />
          </div>

          <div
            id="panel-sms"
            role="tabpanel"
            aria-labelledby="tab-sms"
            hidden={type !== 'sms'}
          >
            <TextField
              id="smsNumber"
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+1 555 0100"
              value={value('smsNumber')}
              onChange={(next) => setValue('smsNumber', next)}
            />
            <TextAreaField
              id="smsMessage"
              label="Message"
              name="smsMessage"
              rows={4}
              placeholder="Pre-filled text message"
              value={value('smsMessage')}
              onChange={(next) => setValue('smsMessage', next)}
            />
          </div>

          <div
            id="panel-phone"
            role="tabpanel"
            aria-labelledby="tab-phone"
            hidden={type !== 'phone'}
          >
            <TextField
              id="phoneNumber"
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+1 555 0100"
              value={value('phoneNumber')}
              onChange={(next) => setValue('phoneNumber', next)}
              hint="Scanning opens the dialler with the number filled in. It does not call on its own."
            />
          </div>

          <div id="panel-geo" role="tabpanel" aria-labelledby="tab-geo" hidden={type !== 'geo'}>
            <div className="qr-row qr-row--2">
              <TextField
                id="lat"
                label="Latitude"
                inputMode="decimal"
                placeholder="48.8584"
                value={value('lat')}
                onChange={(next) => setValue('lat', next)}
              />
              <TextField
                id="lng"
                label="Longitude"
                inputMode="decimal"
                placeholder="2.2945"
                value={value('lng')}
                onChange={(next) => setValue('lng', next)}
              />
            </div>
            <p className="help">Tip: right-click a spot in Google Maps to copy its coordinates.</p>
          </div>

          <div
            id="panel-event"
            role="tabpanel"
            aria-labelledby="tab-event"
            hidden={type !== 'event'}
          >
            <TextField
              id="eventTitle"
              name="eventTitle"
              label="Event name"
              placeholder="Launch party"
              value={value('eventTitle')}
              onChange={(next) => setValue('eventTitle', next)}
            />
            <div className="qr-row qr-row--2">
              <TextField
                id="start"
                label="Starts"
                type="datetime-local"
                value={value('start')}
                onChange={(next) => setValue('start', next)}
              />
              <TextField
                id="end"
                label="Ends (optional)"
                type="datetime-local"
                value={value('end')}
                onChange={(next) => setValue('end', next)}
              />
            </div>
            <TextField
              id="location"
              label="Location"
              placeholder="The Old Print Works, London"
              value={value('location')}
              onChange={(next) => setValue('location', next)}
            />
            <TextAreaField
              id="description"
              label="Description"
              name="description"
              rows={3}
              placeholder="What is happening"
              value={value('description')}
              onChange={(next) => setValue('description', next)}
            />
          </div>

          <details className="qr-style">
            <summary>Style and size</summary>
            <div className="qr-style-grid">
              <div className="field">
                <label className="label" htmlFor="ecl">
                  Error correction
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="ecl"
                    value={style.ecl}
                    onChange={(event) => updateStyle({ ecl: event.target.value as EclChoice })}
                  >
                    <option value="auto">Auto (recommended)</option>
                    <option value="L">L, 7% recovery</option>
                    <option value="M">M, 15%</option>
                    <option value="Q">Q, 25%</option>
                    <option value="H">H, 30%, best for logos</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="margin">
                  Quiet zone <output htmlFor="margin">{style.margin}</output>
                </label>
                <input
                  id="margin"
                  type="range"
                  min={0}
                  max={8}
                  step={1}
                  value={style.margin}
                  onChange={(event) => updateStyle({ margin: Number(event.target.value) })}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="module-shape">
                  Module shape
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="module-shape"
                    value={style.moduleShape}
                    onChange={(event) =>
                      updateStyle({ moduleShape: event.target.value as ModuleShape })
                    }
                  >
                    <option value="square">Square</option>
                    <option value="rounded">Rounded</option>
                    <option value="dots">Dots</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="eye-shape">
                  Corner shape
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="eye-shape"
                    value={style.eyeShape}
                    onChange={(event) => updateStyle({ eyeShape: event.target.value as EyeShape })}
                  >
                    <option value="square">Square</option>
                    <option value="rounded">Rounded</option>
                    <option value="circle">Circle</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="fg-color">
                  Code colour
                </label>
                <input
                  id="fg-color"
                  type="color"
                  value={style.fg.color}
                  onChange={(event) =>
                    updateForeground({ color: event.target.value, type: 'solid' })
                  }
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="bg-color">
                  Background
                </label>
                <input
                  id="bg-color"
                  type="color"
                  value={style.bg}
                  onChange={(event) => updateStyle({ bg: event.target.value })}
                />
              </div>

              <div className="field">
                <label className="checkbox">
                  <input
                    id="gradient-on"
                    type="checkbox"
                    checked={gradient}
                    onChange={(event) =>
                      updateForeground({ type: event.target.checked ? 'gradient' : 'solid' })
                    }
                  />{' '}
                  Gradient code
                </label>
                {gradient ? (
                  <div className="qr-gradient-extra">
                    <input
                      id="gradient-to"
                      type="color"
                      aria-label="Gradient second colour"
                      value={style.fg.to}
                      onChange={(event) => updateForeground({ to: event.target.value })}
                    />
                    <div className="qr-range-row">
                      <input
                        id="gradient-angle"
                        type="range"
                        min={0}
                        max={360}
                        step={15}
                        aria-label="Gradient angle"
                        value={style.fg.angle}
                        onChange={(event) =>
                          updateForeground({ angle: Number(event.target.value) })
                        }
                      />
                      <output htmlFor="gradient-angle">{style.fg.angle}°</output>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="field">
                <span className="label">Logo</span>
                <div className="qr-logo-row">
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => fileInput.current?.click()}
                  >
                    Choose image
                  </button>
                  <input
                    ref={fileInput}
                    id="logo-file"
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    hidden
                    onChange={(event) => loadLogo(event.target.files?.[0])}
                  />
                  <span className="help" data-testid="logo-name">
                    {logoName}
                  </span>
                  <button className="button is-small" type="button" onClick={removeLogo}>
                    Remove
                  </button>
                </div>
                <div className="qr-range-row">
                  <input
                    id="logo-size"
                    type="range"
                    min={10}
                    max={25}
                    step={1}
                    aria-label="Logo size"
                    value={logoPercent}
                    onChange={(event) => updateLogo({ size: Number(event.target.value) / 100 })}
                  />
                  <output htmlFor="logo-size">{logoPercent}%</output>
                </div>
                <div className="select is-fullwidth">
                  <select
                    id="logo-shape"
                    aria-label="Logo background shape"
                    value={style.logo.shape}
                    onChange={(event) => updateLogo({ shape: event.target.value as LogoShape })}
                  >
                    <option value="rounded">Rounded backing</option>
                    <option value="circle">Circle backing</option>
                    <option value="none">No backing</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="label">Presets</span>
                <div className="qr-presets">
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('classic')}
                  >
                    Classic
                  </button>
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('paper')}
                  >
                    Paper
                  </button>
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('violet')}
                  >
                    Violet
                  </button>
                </div>
              </div>
            </div>
          </details>
        </form>
      </div>

      <aside className="qr-preview-col" aria-label="Preview and download">
        {rendered.svg ? (
          <div
            className="qr-canvas"
            data-testid="qr-preview"
            dangerouslySetInnerHTML={{ __html: rendered.svg }}
          />
        ) : (
          <div className="qr-canvas" data-testid="qr-preview">
            <p className="qr-placeholder">{rendered.error}</p>
          </div>
        )}

        <p className="qr-meta" data-testid="qr-meta">
          {meta}
        </p>

        <div className="qr-export">
          <label className="label" htmlFor="png-size">
            PNG size
          </label>
          <div className="select">
            <select
              id="png-size"
              value={style.pngSize}
              onChange={(event) => updateStyle({ pngSize: Number(event.target.value) })}
            >
              <option value={512}>512 px</option>
              <option value={1024}>1024 px</option>
              <option value={2048}>2048 px</option>
              <option value={4096}>4096 px</option>
            </select>
          </div>
        </div>

        <div className="qr-actions">
          <button className="button is-primary" type="button" onClick={downloadPng}>
            Download PNG
          </button>
          <button className="button" type="button" onClick={downloadSvg}>
            Download SVG
          </button>
          <button className="button qr-action-wide" type="button" onClick={copyPng}>
            Copy image
          </button>
        </div>

        <ul className="qr-checks" data-testid="qr-checks" aria-live="polite">
          {checks.map((check, index) => (
            <li key={index} className={`qr-check qr-check--${check.level}`} data-level={check.level}>
              <span aria-hidden="true">{checkMark(check.level)}</span>
              <span>{check.message}</span>
            </li>
          ))}
        </ul>

        <p className="qr-status" data-testid="qr-status" role="status">
          {status}
        </p>
      </aside>
    </div>
  );
}

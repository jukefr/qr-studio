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

import { fill } from '@/components/pages/text';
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
import type { Messages } from '@/lib/i18n/messages';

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

const TABS: QrType[] = ['url', 'text', 'wifi', 'vcard', 'email', 'sms', 'phone', 'geo', 'event'];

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

export function QrStudio({ t, header }: { t: Messages['tool']; header?: ReactNode }) {
  const [type, setType] = useState<QrType>('url');
  const [values, setValues] = useState<Record<string, string | boolean>>({ url: SAMPLE });
  const [style, setStyle] = useState<StudioStyle>(DEFAULT_STYLE);
  const [hydrated, setHydrated] = useState(false);
  const [logoName, setLogoName] = useState(t.logoNone);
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
  const description = describePayload(type, values, t.describe);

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
        error: t.errorTooMuch,
      };
    }
  }, [payloadText, preferredEcl, style, description, t.errorTooMuch]);

  const metaParts = rendered.matrix
    ? [
        fill(t.meta.version, { version: rendered.matrix.version }),
        fill(t.meta.modules, { count: rendered.matrix.count }),
        fill(t.meta.ecl, { ecl: rendered.matrix.ecl }) +
          (rendered.matrix.ecl !== rendered.matrix.requested ? ` ${t.meta.autoLowered}` : ''),
      ]
    : [];

  const checks = useMemo<Check[]>(() => {
    if (!rendered.scene || !rendered.matrix) return [];
    return computeChecks({
      scene: rendered.scene,
      matrix: rendered.matrix,
      pngSize: style.pngSize,
      isSample,
      messages: t.checks,
    });
  }, [rendered.scene, rendered.matrix, style.pngSize, isSample, t.checks]);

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

    selectType(TABS[next]);
    document.getElementById(`tab-${TABS[next]}`)?.focus();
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
    return `${t.filePrefix}-${slugify(raw, type)}`;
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
      else showStatus(t.status.imageFailed);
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
      showStatus(t.status.copyUnsupported);
      return;
    }

    const image = await ensureLogoImage();
    const canvas = canvasForExport(1024, image);
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) {
      showStatus(t.status.imageFailed);
      return;
    }

    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showStatus(t.status.copied);
    } catch {
      showStatus(t.status.clipboardBlocked);
    }
  }

  function loadLogo(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showStatus(t.status.notImage);
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showStatus(t.status.logoTooBig);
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
        showStatus(t.status.logoAdded);
      };
      image.onerror = () => showStatus(t.status.imageUnreadable);
      image.src = src;
    };
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    updateLogo({ src: null });
    logoImage.current = null;
    setLogoName(t.logoNone);
    if (fileInput.current) fileInput.current.value = '';
  }

  const logoPercent = Math.round(style.logo.size * 100);
  const gradient = style.fg.type === 'gradient';

  return (
    <div className="qr-studio" data-testid="qr-studio" data-hydrated={hydrated ? 'true' : 'false'}>
      <div className="qr-bench-main">
        {header ? <div className="qr-bench-head">{header}</div> : null}
        <div className="qr-panel">
        <div className="qr-tabs" role="tablist" aria-label={t.tablistLabel}>
          {TABS.map((tab, index) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`tab-${tab}`}
              className="qr-tab"
              aria-selected={type === tab}
              aria-controls={`panel-${tab}`}
              tabIndex={type === tab ? 0 : -1}
              onClick={() => selectType(tab)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {t.tabs[tab]}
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
              label={t.url.label}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder={t.url.placeholder}
              spellCheck={false}
              value={value('url')}
              onChange={(next) => setValue('url', next)}
              hint={
                <>
                  {t.url.hintBefore}
                  <code>{t.url.hintExample}</code>
                  {t.url.hintMiddle}
                  <code>{t.url.hintUrl}</code>.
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
              label={t.text.label}
              name="text"
              rows={5}
              maxLength={1200}
              placeholder={t.text.placeholder}
              value={value('text')}
              onChange={(next) => setValue('text', next)}
              hint={t.text.hint}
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
              label={t.wifi.ssid}
              autoComplete="off"
              placeholder={t.wifi.ssidPlaceholder}
              value={value('ssid')}
              onChange={(next) => setValue('ssid', next)}
            />
            <div className="qr-row qr-row--2">
              <div className="field">
                <label className="label" htmlFor="encryption">
                  {t.wifi.security}
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="encryption"
                    name="encryption"
                    value={value('encryption') || 'WPA'}
                    onChange={(event) => setValue('encryption', event.target.value)}
                  >
                    <option value="WPA">{t.wifi.securityWpa}</option>
                    <option value="WEP">{t.wifi.securityWep}</option>
                    <option value="nopass">{t.wifi.securityOpen}</option>
                  </select>
                </div>
              </div>
              <TextField
                id="password"
                label={t.wifi.password}
                autoComplete="off"
                placeholder={t.wifi.passwordPlaceholder}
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
              {t.wifi.hidden}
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
                label={t.vcard.firstName}
                autoComplete="given-name"
                value={value('firstName')}
                onChange={(next) => setValue('firstName', next)}
              />
              <TextField
                id="lastName"
                label={t.vcard.lastName}
                autoComplete="family-name"
                value={value('lastName')}
                onChange={(next) => setValue('lastName', next)}
              />
            </div>
            <div className="qr-row qr-row--2">
              <TextField
                id="org"
                label={t.vcard.company}
                autoComplete="organization"
                value={value('org')}
                onChange={(next) => setValue('org', next)}
              />
              <TextField
                id="title"
                label={t.vcard.jobTitle}
                autoComplete="organization-title"
                value={value('title')}
                onChange={(next) => setValue('title', next)}
              />
            </div>
            <div className="qr-row qr-row--2">
              <TextField
                id="phone"
                label={t.vcard.phone}
                type="tel"
                autoComplete="tel"
                value={value('phone')}
                onChange={(next) => setValue('phone', next)}
              />
              <TextField
                id="email"
                label={t.vcard.email}
                type="email"
                autoComplete="email"
                value={value('email')}
                onChange={(next) => setValue('email', next)}
              />
            </div>
            <TextField
              id="website"
              label={t.vcard.website}
              inputMode="url"
              placeholder={t.vcard.websitePlaceholder}
              value={value('website')}
              onChange={(next) => setValue('website', next)}
            />
            <TextField
              id="address"
              label={t.vcard.address}
              autoComplete="street-address"
              value={value('address')}
              onChange={(next) => setValue('address', next)}
            />
            <TextAreaField
              id="note"
              label={t.vcard.note}
              name="note"
              rows={3}
              maxLength={400}
              placeholder={t.vcard.notePlaceholder}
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
              label={t.email.to}
              type="email"
              autoComplete="email"
              placeholder={t.email.toPlaceholder}
              value={value('to')}
              onChange={(next) => setValue('to', next)}
            />
            <TextField
              id="subject"
              label={t.email.subject}
              value={value('subject')}
              onChange={(next) => setValue('subject', next)}
            />
            <TextAreaField
              id="body"
              label={t.email.message}
              name="body"
              rows={4}
              placeholder={t.email.messagePlaceholder}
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
              label={t.sms.number}
              type="tel"
              autoComplete="tel"
              placeholder={t.sms.numberPlaceholder}
              value={value('smsNumber')}
              onChange={(next) => setValue('smsNumber', next)}
            />
            <TextAreaField
              id="smsMessage"
              label={t.sms.message}
              name="smsMessage"
              rows={4}
              placeholder={t.sms.messagePlaceholder}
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
              label={t.phone.number}
              type="tel"
              autoComplete="tel"
              placeholder={t.phone.numberPlaceholder}
              value={value('phoneNumber')}
              onChange={(next) => setValue('phoneNumber', next)}
              hint={t.phone.hint}
            />
          </div>

          <div id="panel-geo" role="tabpanel" aria-labelledby="tab-geo" hidden={type !== 'geo'}>
            <div className="qr-row qr-row--2">
              <TextField
                id="lat"
                label={t.geo.lat}
                inputMode="decimal"
                placeholder={t.geo.latPlaceholder}
                value={value('lat')}
                onChange={(next) => setValue('lat', next)}
              />
              <TextField
                id="lng"
                label={t.geo.lng}
                inputMode="decimal"
                placeholder={t.geo.lngPlaceholder}
                value={value('lng')}
                onChange={(next) => setValue('lng', next)}
              />
            </div>
            <p className="help">{t.geo.hint}</p>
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
              label={t.event.name}
              placeholder={t.event.namePlaceholder}
              value={value('eventTitle')}
              onChange={(next) => setValue('eventTitle', next)}
            />
            <div className="qr-row qr-row--2">
              <TextField
                id="start"
                label={t.event.start}
                type="datetime-local"
                value={value('start')}
                onChange={(next) => setValue('start', next)}
              />
              <TextField
                id="end"
                label={t.event.end}
                type="datetime-local"
                value={value('end')}
                onChange={(next) => setValue('end', next)}
              />
            </div>
            <TextField
              id="location"
              label={t.event.location}
              placeholder={t.event.locationPlaceholder}
              value={value('location')}
              onChange={(next) => setValue('location', next)}
            />
            <TextAreaField
              id="description"
              label={t.event.description}
              name="description"
              rows={3}
              placeholder={t.event.descriptionPlaceholder}
              value={value('description')}
              onChange={(next) => setValue('description', next)}
            />
          </div>

          <details className="qr-style">
            <summary>{t.style.summary}</summary>
            <div className="qr-style-grid">
              <div className="field">
                <label className="label" htmlFor="ecl">
                  {t.style.errorCorrection}
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="ecl"
                    value={style.ecl}
                    onChange={(event) => updateStyle({ ecl: event.target.value as EclChoice })}
                  >
                    <option value="auto">{t.style.eclAuto}</option>
                    <option value="L">{t.style.eclL}</option>
                    <option value="M">{t.style.eclM}</option>
                    <option value="Q">{t.style.eclQ}</option>
                    <option value="H">{t.style.eclH}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="margin">
                  {t.style.quietZone} <output htmlFor="margin">{style.margin}</output>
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
                  {t.style.moduleShape}
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="module-shape"
                    value={style.moduleShape}
                    onChange={(event) =>
                      updateStyle({ moduleShape: event.target.value as ModuleShape })
                    }
                  >
                    <option value="square">{t.style.moduleSquare}</option>
                    <option value="rounded">{t.style.moduleRounded}</option>
                    <option value="dots">{t.style.moduleDots}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="eye-shape">
                  {t.style.cornerShape}
                </label>
                <div className="select is-fullwidth">
                  <select
                    id="eye-shape"
                    value={style.eyeShape}
                    onChange={(event) => updateStyle({ eyeShape: event.target.value as EyeShape })}
                  >
                    <option value="square">{t.style.cornerSquare}</option>
                    <option value="rounded">{t.style.cornerRounded}</option>
                    <option value="circle">{t.style.cornerCircle}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="fg-color">
                  {t.style.codeColour}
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
                  {t.style.background}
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
                  {t.style.gradient}
                </label>
                {gradient ? (
                  <div className="qr-gradient-extra">
                    <input
                      id="gradient-to"
                      type="color"
                      aria-label={t.style.gradientTo}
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
                        aria-label={t.style.gradientAngle}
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
                <span className="label">{t.style.logo}</span>
                <div className="qr-logo-row">
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => fileInput.current?.click()}
                  >
                    {t.style.chooseImage}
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
                    {t.style.remove}
                  </button>
                </div>
                <div className="qr-range-row">
                  <input
                    id="logo-size"
                    type="range"
                    min={10}
                    max={25}
                    step={1}
                    aria-label={t.style.logoSize}
                    value={logoPercent}
                    onChange={(event) => updateLogo({ size: Number(event.target.value) / 100 })}
                  />
                  <output htmlFor="logo-size">{logoPercent}%</output>
                </div>
                <div className="select is-fullwidth">
                  <select
                    id="logo-shape"
                    aria-label={t.style.logoShape}
                    value={style.logo.shape}
                    onChange={(event) => updateLogo({ shape: event.target.value as LogoShape })}
                  >
                    <option value="rounded">{t.style.logoRounded}</option>
                    <option value="circle">{t.style.logoCircle}</option>
                    <option value="none">{t.style.logoNone}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="label">{t.style.presets}</span>
                <div className="qr-presets">
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('classic')}
                  >
                    {t.style.presetClassic}
                  </button>
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('paper')}
                  >
                    {t.style.presetPaper}
                  </button>
                  <button
                    className="button is-small"
                    type="button"
                    onClick={() => applyPreset('violet')}
                  >
                    {t.style.presetViolet}
                  </button>
                </div>
              </div>
            </div>
          </details>
        </form>
      </div>
      </div>

      <aside className="qr-preview-col" aria-label={t.preview.label}>
        <div className="qr-proof-head" data-testid="qr-meta">
          <div className="qr-proof-head__pass qr-proof-head__pass--1">
            {metaParts.slice(0, 2).map((part, index) => (
              <span key={index} className="qr-proof-head__item">
                {part}
              </span>
            ))}
          </div>
          {metaParts[2] ? (
            <div className="qr-proof-head__pass qr-proof-head__pass--2">
              <span className="qr-proof-head__item">{metaParts[2]}</span>
            </div>
          ) : null}
        </div>

        <div className="qr-proof-bed">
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
        </div>

        <div className="qr-proof-foot">
          <div className="qr-export">
            <label className="label" htmlFor="png-size">
              {t.preview.pngSize}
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
              {t.preview.downloadPng}
            </button>
            <button className="button" type="button" onClick={downloadSvg}>
              {t.preview.downloadSvg}
            </button>
            <button className="button qr-action-wide" type="button" onClick={copyPng}>
              {t.preview.copyImage}
            </button>
          </div>

          <ul className="qr-checks" data-testid="qr-checks" aria-live="polite">
            {checks.map((check, index) => (
              <li
                key={index}
                className={`qr-check qr-check--${check.level}`}
                data-level={check.level}
              >
                <span className="qr-check__mark" aria-hidden="true">
                  {checkMark(check.level)}
                </span>
                <span>{check.message}</span>
              </li>
            ))}
          </ul>

          <p className="qr-status" data-testid="qr-status" role="status">
            {status}
          </p>
        </div>
      </aside>
    </div>
  );
}

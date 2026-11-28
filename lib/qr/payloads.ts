// Payload builders. Each one returns the exact string that gets encoded, or an
// empty string when the form does not have enough input yet.

export type QrType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'sms'
  | 'phone'
  | 'geo'
  | 'event';

export type PayloadValues = Record<string, string | boolean | undefined>;

const clean = (value: unknown) => String(value ?? '').trim();

/** Escape the characters that would otherwise break the Wi-Fi syntax. */
function escapeSpecial(value: unknown) {
  return String(value).replace(/([\\;,:"])/g, '\\$1');
}

/** vCard values escape backslash first, then newlines, commas and semicolons. */
function escapeVcard(value: unknown) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([;,])/g, '\\$1');
}

/** Accept "example.com" and "example.com/path" as URLs, not just full schemes. */
export function normaliseUrl(value: unknown): string {
  const raw = clean(value);
  if (!raw) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return raw;
  if (/^\/\//.test(raw)) return `https:${raw}`;
  return `https://${raw}`;
}

/** "2026-11-28T10:00" -> "20261128T100000" for iCalendar. */
function icsDate(value: unknown): string {
  const digits = String(value ?? '').replace(/[^0-9]/g, '');
  if (digits.length < 12) return '';
  const date = digits.slice(0, 8);
  const time = digits.slice(8, 14).padEnd(6, '0');
  return `${date}T${time}`;
}

export function buildPayload(type: QrType | string, values: PayloadValues = {}): string {
  switch (type) {
    case 'url':
      return normaliseUrl(values.url);

    case 'text':
      return clean(values.text);

    case 'wifi': {
      const ssid = clean(values.ssid);
      if (!ssid) return '';
      const encryption = clean(values.encryption) || 'WPA';
      const password = clean(values.password);
      const hidden = values.hidden ? 'H:true;' : '';
      const auth = encryption === 'nopass' ? 'nopass' : encryption;
      const secret = encryption === 'nopass' ? '' : `P:${escapeSpecial(password)};`;
      return `WIFI:T:${auth};S:${escapeSpecial(ssid)};${secret}${hidden};`;
    }

    case 'vcard': {
      const first = clean(values.firstName);
      const last = clean(values.lastName);
      const org = clean(values.org);
      const title = clean(values.title);
      const phone = clean(values.phone);
      const email = clean(values.email);
      const website = normaliseUrl(values.website);
      const address = clean(values.address);
      const note = clean(values.note);

      if (!first && !last && !org && !phone && !email) return '';

      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      lines.push(`N:${escapeVcard(last)};${escapeVcard(first)};;;`);
      lines.push(`FN:${escapeVcard(`${first} ${last}`.trim() || org)}`);
      if (org) lines.push(`ORG:${escapeVcard(org)}`);
      if (title) lines.push(`TITLE:${escapeVcard(title)}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${escapeVcard(phone)}`);
      if (email) lines.push(`EMAIL:${escapeVcard(email)}`);
      if (website) lines.push(`URL:${escapeVcard(website)}`);
      if (address) lines.push(`ADR:;;${escapeVcard(address)};;;;`);
      if (note) lines.push(`NOTE:${escapeVcard(note)}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    case 'email': {
      const to = clean(values.to);
      if (!to) return '';
      const params = new URLSearchParams();
      if (clean(values.subject)) params.set('subject', clean(values.subject));
      if (clean(values.body)) params.set('body', clean(values.body));
      const query = params.toString();
      return `mailto:${to}${query ? `?${query}` : ''}`;
    }

    case 'sms': {
      const number = clean(values.smsNumber);
      if (!number) return '';
      const message = clean(values.smsMessage);
      return `SMSTO:${number}${message ? `:${message}` : ''}`;
    }

    case 'phone': {
      const number = clean(values.phoneNumber);
      return number ? `tel:${number.replace(/\s+/g, '')}` : '';
    }

    case 'geo': {
      const lat = clean(values.lat);
      const lng = clean(values.lng);
      if (!lat || !lng) return '';
      return `geo:${lat},${lng}`;
    }

    case 'event': {
      const title = clean(values.eventTitle);
      const start = icsDate(values.start);
      if (!title || !start) return '';
      const end = icsDate(values.end);
      const lines = ['BEGIN:VEVENT', `SUMMARY:${escapeVcard(title)}`, `DTSTART:${start}`];
      if (end) lines.push(`DTEND:${end}`);
      if (clean(values.location)) lines.push(`LOCATION:${escapeVcard(clean(values.location))}`);
      if (clean(values.description)) {
        lines.push(`DESCRIPTION:${escapeVcard(clean(values.description))}`);
      }
      lines.push('END:VEVENT');
      return lines.join('\n');
    }

    default:
      return '';
  }
}

/** Human-readable label used for the preview's aria-label. */
export function describePayload(type: QrType | string, values: PayloadValues = {}): string {
  switch (type) {
    case 'url':
      return `QR code linking to ${normaliseUrl(values.url) || 'a website'}`;
    case 'text':
      return 'QR code containing text';
    case 'wifi':
      return `QR code that joins the Wi-Fi network ${clean(values.ssid) || '...'}`;
    case 'vcard': {
      const name = `${clean(values.firstName)} ${clean(values.lastName)}`.trim();
      return `QR code with the contact card${name ? ` for ${name}` : ''}`;
    }
    case 'email':
      return 'QR code that opens an email draft';
    case 'sms':
      return 'QR code that opens a text message';
    case 'phone':
      return 'QR code that dials a phone number';
    case 'geo':
      return 'QR code that opens a map location';
    case 'event':
      return `QR code that adds the event ${clean(values.eventTitle) || '...'} to a calendar`;
    default:
      return 'QR code';
  }
}

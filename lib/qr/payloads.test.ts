import { describe, expect, test } from 'bun:test';

import { buildPayload, describePayload, normaliseUrl } from './payloads';

describe('normaliseUrl', () => {
  test('keeps a URL that already has a scheme', () => {
    expect(normaliseUrl('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
    expect(normaliseUrl('mailto:hello@example.com')).toBe('mailto:hello@example.com');
  });

  test('adds https to a bare domain or path', () => {
    expect(normaliseUrl('example.com')).toBe('https://example.com');
    expect(normaliseUrl('example.com/menu')).toBe('https://example.com/menu');
  });

  test('upgrades a protocol-relative URL', () => {
    expect(normaliseUrl('//example.com/x')).toBe('https://example.com/x');
  });

  test('trims surrounding whitespace and returns empty for blank input', () => {
    expect(normaliseUrl('  example.com  ')).toBe('https://example.com');
    expect(normaliseUrl('   ')).toBe('');
    expect(normaliseUrl(undefined)).toBe('');
  });
});

describe('url and text payloads', () => {
  test('builds a URL payload from a bare domain', () => {
    expect(buildPayload('url', { url: 'example.com/hello' })).toBe('https://example.com/hello');
  });

  test('trims text but keeps its inner newlines', () => {
    expect(buildPayload('text', { text: '  first line\nsecond line  ' })).toBe(
      'first line\nsecond line',
    );
  });

  test('returns an empty payload when the required field is blank', () => {
    expect(buildPayload('url', {})).toBe('');
    expect(buildPayload('text', { text: '   ' })).toBe('');
  });
});

describe('Wi-Fi payloads', () => {
  test('builds a WPA payload and escapes reserved characters', () => {
    expect(buildPayload('wifi', { ssid: 'Cafe;Guest', password: 'pa:ss,word\\' })).toBe(
      'WIFI:T:WPA;S:Cafe\\;Guest;P:pa\\:ss\\,word\\\\;;',
    );
  });

  test('marks a hidden network', () => {
    expect(buildPayload('wifi', { ssid: 'Loft', password: 'secret', hidden: true })).toBe(
      'WIFI:T:WPA;S:Loft;P:secret;H:true;;',
    );
  });

  test('omits the password field for an open network', () => {
    expect(buildPayload('wifi', { ssid: 'Guest', encryption: 'nopass' })).toBe(
      'WIFI:T:nopass;S:Guest;;',
    );
  });

  test('needs an SSID', () => {
    expect(buildPayload('wifi', { password: 'secret' })).toBe('');
  });
});

describe('vCard payloads', () => {
  test('builds a version 3 card and escapes fields', () => {
    const payload = buildPayload('vcard', {
      firstName: 'Ada',
      lastName: 'Lovelace',
      org: 'Analytical Engines, Ltd',
      title: 'Programmer',
      phone: '+44 20 7946 0958',
      email: 'ada@example.com',
      website: 'example.com',
      address: '12 St James; London',
      note: 'Line one\nLine two, note',
    });

    expect(payload).toBe(
      [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Lovelace;Ada;;;',
        'FN:Ada Lovelace',
        'ORG:Analytical Engines\\, Ltd',
        'TITLE:Programmer',
        'TEL;TYPE=CELL:+44 20 7946 0958',
        'EMAIL:ada@example.com',
        'URL:https://example.com',
        'ADR:;;12 St James\\; London;;;;',
        'NOTE:Line one\\nLine two\\, note',
        'END:VCARD',
      ].join('\n'),
    );
  });

  test('escapes backslashes before adding new escape sequences', () => {
    const payload = buildPayload('vcard', { lastName: 'Back\\slash', firstName: 'A' });
    expect(payload).toContain('N:Back\\\\slash;A;;;');
  });

  test('falls back to the company name for FN', () => {
    const payload = buildPayload('vcard', { org: 'Example Org' });
    expect(payload).toContain('FN:Example Org');
    expect(payload).toContain('N:;;;;');
  });

  test('returns empty without any identity field', () => {
    expect(buildPayload('vcard', { title: 'CTO', note: 'hello' })).toBe('');
  });
});

describe('email, SMS and phone payloads', () => {
  test('builds a mailto with encoded subject and body', () => {
    expect(
      buildPayload('email', {
        to: 'hello@example.com',
        subject: 'Hi there & you',
        body: 'Line one\nLine two',
      }),
    ).toBe('mailto:hello@example.com?subject=Hi+there+%26+you&body=Line+one%0ALine+two');
  });

  test('omits empty mailto parameters', () => {
    expect(buildPayload('email', { to: 'hello@example.com' })).toBe('mailto:hello@example.com');
    expect(buildPayload('email', { subject: 'No recipient' })).toBe('');
  });

  test('builds an SMS payload with and without a message', () => {
    expect(buildPayload('sms', { smsNumber: '+1 555 0100', smsMessage: 'Table for two' })).toBe(
      'SMSTO:+1 555 0100:Table for two',
    );
    expect(buildPayload('sms', { smsNumber: '+1 555 0100' })).toBe('SMSTO:+1 555 0100');
  });

  test('strips spaces from a phone payload', () => {
    expect(buildPayload('phone', { phoneNumber: '+1 555 0100' })).toBe('tel:+15550100');
    expect(buildPayload('phone', { phoneNumber: '  ' })).toBe('');
  });
});

describe('geo and calendar payloads', () => {
  test('builds a geo payload', () => {
    expect(buildPayload('geo', { lat: '48.8584', lng: '2.2945' })).toBe('geo:48.8584,2.2945');
    expect(buildPayload('geo', { lat: '48.8584' })).toBe('');
  });

  test('builds a calendar event and escapes its text fields', () => {
    const payload = buildPayload('event', {
      eventTitle: 'Launch, party',
      start: '2026-11-28T10:00',
      end: '2026-11-28T12:30',
      location: 'The Old Print Works; London',
      description: 'Bring a friend\nand a ticket',
    });

    expect(payload).toBe(
      [
        'BEGIN:VEVENT',
        'SUMMARY:Launch\\, party',
        'DTSTART:20261128T100000',
        'DTEND:20261128T123000',
        'LOCATION:The Old Print Works\\; London',
        'DESCRIPTION:Bring a friend\\nand a ticket',
        'END:VEVENT',
      ].join('\n'),
    );
  });

  test('an event without an end time leaves DTEND out', () => {
    const payload = buildPayload('event', { eventTitle: 'Open house', start: '2026-12-01T09:00' });
    expect(payload).toContain('DTSTART:20261201T090000');
    expect(payload).not.toContain('DTEND');
  });

  test('the event title has its own field so it cannot collide with a job title', () => {
    const payload = buildPayload('event', {
      eventTitle: 'Launch party',
      title: 'Programmer',
      start: '2026-12-01T09:00',
    });
    expect(payload).toContain('SUMMARY:Launch party');
    expect(payload).not.toContain('Programmer');
  });

  test('an event needs a title and a valid start', () => {
    expect(buildPayload('event', { start: '2026-12-01T09:00' })).toBe('');
    expect(buildPayload('event', { eventTitle: 'No date' })).toBe('');
    expect(buildPayload('event', { eventTitle: 'Bad date', start: 'soon' })).toBe('');
  });

  test('unknown types return an empty payload', () => {
    expect(buildPayload('unknown' as never, { text: 'x' })).toBe('');
  });
});

describe('describePayload', () => {
  test('names the content for the preview label', () => {
    expect(describePayload('url', { url: 'example.com' })).toBe(
      'QR code linking to https://example.com',
    );
    expect(describePayload('wifi', { ssid: 'Cafe' })).toContain('Cafe');
    expect(describePayload('vcard', { firstName: 'Ada', lastName: 'Lovelace' })).toContain(
      'Ada Lovelace',
    );
    expect(describePayload('event', { eventTitle: 'Launch' })).toContain('Launch');
  });

  test('falls back to a generic label', () => {
    expect(describePayload('text')).toBe('QR code containing text');
    expect(describePayload('unknown' as never)).toBe('QR code');
  });
});

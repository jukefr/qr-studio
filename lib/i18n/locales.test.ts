import { describe, expect, test } from 'bun:test';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_INFO,
  languageAlternates,
  localePath,
  parseLocale,
} from './locales';

describe('localePath', () => {
  test('the default locale has no prefix', () => {
    expect(localePath(DEFAULT_LOCALE, '/')).toBe('/');
    expect(localePath(DEFAULT_LOCALE, '/guides/wifi-qr-code')).toBe('/guides/wifi-qr-code');
  });

  test('other locales live under their own prefix', () => {
    expect(localePath('de', '/')).toBe('/de');
    expect(localePath('de', '/guides/wifi-qr-code')).toBe('/de/guides/wifi-qr-code');
  });

  test('a path without a leading slash still resolves', () => {
    expect(localePath('fr', 'faq')).toBe('/fr/faq');
  });
});

describe('languageAlternates', () => {
  const alternates = languageAlternates('/faq', 'https://qr.juke.fr', [...LOCALES]);

  test('covers every locale plus x-default', () => {
    expect(Object.keys(alternates).sort()).toEqual([...LOCALES, 'x-default'].sort());
  });

  test('writes absolute URLs', () => {
    expect(alternates.en).toBe('https://qr.juke.fr/faq');
    expect(alternates.de).toBe('https://qr.juke.fr/de/faq');
  });

  test('x-default points at the default locale', () => {
    expect(alternates['x-default']).toBe(alternates[DEFAULT_LOCALE]);
  });
});

describe('parseLocale', () => {
  test('accepts a known locale', () => {
    expect(parseLocale('ar')).toBe('ar');
  });

  test('rejects an unknown one', () => {
    expect(parseLocale('xx')).toBeNull();
  });

  test('an absent param means the default locale', () => {
    expect(parseLocale(undefined)).toBe(DEFAULT_LOCALE);
  });
});

describe('direction', () => {
  test('Arabic and Urdu read right to left', () => {
    expect(LOCALE_INFO.ar.dir).toBe('rtl');
    expect(LOCALE_INFO.ur.dir).toBe('rtl');
  });

  test('every other locale reads left to right', () => {
    for (const locale of LOCALES) {
      if (locale === 'ar' || locale === 'ur') continue;
      expect(LOCALE_INFO[locale].dir).toBe('ltr');
    }
  });

  test('every locale has an endonym and an og locale', () => {
    for (const locale of LOCALES) {
      expect(LOCALE_INFO[locale].label.length).toBeGreaterThan(0);
      expect(LOCALE_INFO[locale].ogLocale).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
    }
  });
});

import { describe, expect, test } from 'bun:test';

import { computeChecks, type Check } from './checks';
import { createMatrix } from './matrix';
import { contrastRatio } from './render';
import { buildScene, type QrStyle } from './scene';

const baseStyle: QrStyle = {
  margin: 4,
  moduleShape: 'square',
  eyeShape: 'square',
  fg: { type: 'solid', color: '#111114', from: '#6d28d9', to: '#db2777', angle: 45 },
  bg: '#ffffff',
  logo: null,
};

function sceneFor(overrides: Partial<QrStyle> = {}, text = 'https://example.com') {
  const style: QrStyle = {
    ...baseStyle,
    ...overrides,
    fg: { ...baseStyle.fg, ...(overrides.fg ?? {}) },
    logo: overrides.logo ?? null,
  };
  const matrix = createMatrix(text, overrides.logo ? 'H' : 'M');
  return { matrix, scene: buildScene({ matrix, style }) };
}

function levels(checks: Check[]) {
  return checks.map((check) => check.level);
}

describe('contrastRatio', () => {
  test('matches the WCAG extremes', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 1);
  });

  test('accepts short hex values', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 1);
  });
});

describe('computeChecks', () => {
  test('a sensible default reports one ok line', () => {
    const { matrix, scene } = sceneFor();
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks).toHaveLength(1);
    expect(checks[0].level).toBe('ok');
    expect(checks[0].message).toMatch(/looks good/i);
  });

  test('flags contrast under 3:1 as an error', () => {
    const { matrix, scene } = sceneFor({ fg: { ...baseStyle.fg, color: '#cccccc' } });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => check.level === 'error' && /contrast/i.test(check.message))).toBe(
      true,
    );
  });

  test('flags contrast between 3:1 and 4.5:1 as a warning', () => {
    const { matrix, scene } = sceneFor({ fg: { ...baseStyle.fg, color: '#888888' } });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => check.level === 'warn' && /contrast/i.test(check.message))).toBe(
      true,
    );
  });

  test('checks both gradient stops and keeps the worst one', () => {
    const { matrix, scene } = sceneFor({
      fg: { type: 'gradient', color: '#111114', from: '#111114', to: '#dddddd', angle: 45 },
    });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => check.level === 'error' && /contrast/i.test(check.message))).toBe(
      true,
    );
  });

  test('flags a quiet zone under two modules as an error', () => {
    const { matrix, scene } = sceneFor({ margin: 0 });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => check.level === 'error' && /quiet zone/i.test(check.message))).toBe(
      true,
    );
  });

  test('flags a quiet zone under four modules as a warning', () => {
    const { matrix, scene } = sceneFor({ margin: 3 });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => check.level === 'warn' && /quiet zone/i.test(check.message))).toBe(
      true,
    );
  });

  test('warns when a logo is used without error correction H', () => {
    const matrix = createMatrix('https://example.com', 'M');
    const scene = buildScene({
      matrix,
      style: { ...baseStyle, logo: { src: 'data:image/png;base64,x', size: 0.18, pad: 0.1, shape: 'rounded' } },
    });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => /error correction H/i.test(check.message))).toBe(true);
  });

  test('warns when the logo covers too much of the code', () => {
    const matrix = createMatrix('https://example.com', 'H');
    const scene = buildScene({
      matrix,
      style: { ...baseStyle, logo: { src: 'data:image/png;base64,x', size: 0.5, pad: 0.1, shape: 'rounded' } },
    });
    const checks = computeChecks({ matrix, scene, pngSize: 1024 });

    expect(checks.some((check) => /logo covers too much/i.test(check.message))).toBe(true);
  });

  test('warns about dense codes with rounded modules', () => {
    const { matrix, scene } = sceneFor({ moduleShape: 'rounded' }, 'a'.repeat(1200));
    expect(matrix.version).toBeGreaterThan(15);

    const checks = computeChecks({ matrix, scene, pngSize: 1024 });
    expect(checks.some((check) => /rounded modules/i.test(check.message))).toBe(true);
  });

  test('warns when the PNG is too small for the module count', () => {
    const { matrix, scene } = sceneFor();
    const checks = computeChecks({ matrix, scene, pngSize: 100 });

    expect(checks.some((check) => /export is small/i.test(check.message))).toBe(true);
  });

  test('puts the sample notice first', () => {
    const { matrix, scene } = sceneFor();
    const checks = computeChecks({ matrix, scene, pngSize: 1024, isSample: true });

    expect(checks[0].level).toBe('info');
    expect(checks[0].message).toMatch(/sample/i);
    expect(levels(checks)).not.toContain('error');
    expect(levels(checks)).not.toContain('warn');
  });
});

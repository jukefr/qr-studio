import { describe, expect, test } from 'bun:test';

import { createMatrix, isFinderModule } from './matrix';

describe('createMatrix', () => {
  test('returns a square matrix with the version implied by its size', () => {
    const matrix = createMatrix('https://example.com', 'M');

    expect(matrix.modules).toHaveLength(matrix.count);
    for (const row of matrix.modules) expect(row).toHaveLength(matrix.count);
    expect(matrix.count % 4).toBe(1);
    expect(matrix.version).toBe((matrix.count - 17) / 4);
    expect(matrix.version).toBeGreaterThanOrEqual(1);
    expect(matrix.version).toBeLessThanOrEqual(40);
  });

  test('every module is a boolean', () => {
    const matrix = createMatrix('hello', 'L');
    for (const row of matrix.modules) {
      for (const module of row) expect(typeof module).toBe('boolean');
    }
  });

  test('records the requested and the used error correction level', () => {
    const matrix = createMatrix('hello', 'Q');
    expect(matrix.requested).toBe('Q');
    expect(matrix.ecl).toBe('Q');
  });

  test('encodes text as UTF-8, not latin-1', () => {
    // 14 bytes fit version 1 at level M. Fourteen "é" need 28 bytes in UTF-8,
    // so a latin-1 encoder would still return version 1.
    const ascii = createMatrix('x'.repeat(14), 'M');
    const accented = createMatrix('é'.repeat(14), 'M');
    expect(ascii.version).toBe(1);
    expect(accented.version).toBeGreaterThan(1);
  });

  test('emoji are encoded without throwing', () => {
    const matrix = createMatrix('launch 🚀 party', 'M');
    expect(matrix.modules.length).toBe(matrix.count);
  });

  test('falls back to a lower error correction level when the payload does not fit', () => {
    const matrix = createMatrix('a'.repeat(1500), 'H');

    expect(matrix.requested).toBe('H');
    expect(matrix.ecl).not.toBe('H');
    expect(['Q', 'M', 'L']).toContain(matrix.ecl);
    expect(matrix.version).toBeLessThanOrEqual(40);
  });

  test('rejects a payload that is too large for any level', () => {
    expect(() => createMatrix('a'.repeat(4000), 'L')).toThrow(/too large/i);
  });
});

describe('isFinderModule', () => {
  test('covers the three 7 by 7 corner blocks', () => {
    const count = 25;
    expect(isFinderModule(0, 0, count)).toBe(true);
    expect(isFinderModule(6, 6, count)).toBe(true);
    expect(isFinderModule(0, count - 1, count)).toBe(true);
    expect(isFinderModule(count - 1, 0, count)).toBe(true);
    expect(isFinderModule(count - 7, 0, count)).toBe(true);
  });

  test('the bottom right corner is not an eye', () => {
    const count = 25;
    expect(isFinderModule(count - 7, count - 7, count)).toBe(false);
  });

  test('rejects modules just outside a corner block', () => {
    const count = 25;
    expect(isFinderModule(7, 0, count)).toBe(false);
    expect(isFinderModule(0, 7, count)).toBe(false);
    expect(isFinderModule(count - 1, count - 1, count)).toBe(false);
  });
});

// QR matrix builder.
//
// The encoder is qrcode-generator 2.0.4 by Kazuhiko Arase (MIT), vendored in
// ./vendor/qrcode.mjs. See ./vendor/qrcode.LICENSE and ./kateqr.LICENSE.
//
// The vendor encoder defaults to latin-1. The TextEncoder override below is
// applied once, before any matrix is built, so Wi-Fi passwords, vCards and
// non-English text are encoded as UTF-8.

import qrcode from './vendor/qrcode.mjs';

type QrCode = {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
};

const encoder = qrcode as unknown as {
  (typeNumber: number, errorCorrectionLevel: string): QrCode;
  stringToBytes: (text: string) => number[];
};

encoder.stringToBytes = (text: string) => Array.from(new TextEncoder().encode(text));

export type Ecl = 'L' | 'M' | 'Q' | 'H';

export type QrMatrix = {
  count: number;
  version: number;
  /** The level actually used, after any fallback. */
  ecl: Ecl;
  /** The level the caller asked for. */
  requested: Ecl;
  modules: boolean[][];
};

const FALLBACK: Record<Ecl, Ecl[]> = {
  H: ['H', 'Q', 'M', 'L'],
  Q: ['Q', 'M', 'L'],
  M: ['M', 'L'],
  L: ['L'],
};

/**
 * Build a QR matrix for a payload, lowering the error correction level until
 * the data fits. Throws when the payload exceeds version 40 at every level.
 */
export function createMatrix(text: string, preferredEcl: Ecl = 'M'): QrMatrix {
  const requested = preferredEcl;
  let lastError: unknown = null;

  for (const ecl of FALLBACK[preferredEcl] ?? (['M', 'L'] as Ecl[])) {
    try {
      const qr = encoder(0, ecl);
      qr.addData(text);
      qr.make();

      const count = qr.getModuleCount();
      const modules: boolean[][] = [];
      for (let row = 0; row < count; row += 1) {
        const line: boolean[] = [];
        for (let col = 0; col < count; col += 1) line.push(qr.isDark(row, col));
        modules.push(line);
      }

      return {
        count,
        version: (count - 17) / 4,
        ecl,
        requested,
        modules,
      };
    } catch (error) {
      lastError = error;
    }
  }

  const detail = lastError instanceof Error ? lastError.message : 'unknown error';
  throw new Error(`payload is too large for a QR code (${detail})`);
}

/** True for the 7 by 7 module blocks in the three corners (the eyes). */
export function isFinderModule(row: number, col: number, count: number): boolean {
  const inBox = (rowStart: number, colStart: number) =>
    row >= rowStart && row < rowStart + 7 && col >= colStart && col < colStart + 7;

  return inBox(0, 0) || inBox(count - 7, 0) || inBox(0, count - 7);
}

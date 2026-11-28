// Scannability checks for a rendered scene. The messages are computed from the
// same numbers the renderer uses, so a warning always matches the download.

import type { QrMatrix } from './matrix';
import { contrastRatio } from './render';
import type { Scene } from './scene';

export type CheckLevel = 'ok' | 'info' | 'warn' | 'error';
export type Check = { level: CheckLevel; message: string };

/**
 * Every sentence the panel can print. The English defaults live here so the
 * library and its tests need no locale; the tool passes the reader's copy in
 * from `messages.<locale>.tool.checks`.
 */
export type CheckMessages = {
  contrastError: string;
  contrastWarn: string;
  quietError: string;
  quietWarn: string;
  logoError: string;
  logoWarn: string;
  logoEcl: string;
  roundedModules: string;
  smallExport: string;
  sample: string;
  ok: string;
};

export const CHECK_MESSAGES: CheckMessages = {
  contrastError: 'Contrast is too low. Increase the difference between the code and the background.',
  contrastWarn: 'Contrast is low. Darker modules or a lighter background scan better.',
  quietError: 'Leave at least a 4-module quiet zone or scanners may not find the code.',
  quietWarn: 'A 4-module quiet zone is the safe minimum for print.',
  logoError: 'The logo covers too much of the code. Keep it under 20%.',
  logoWarn: 'The logo is large. Use error correction H and test with several phones.',
  logoEcl: 'A logo needs error correction H. Set it to auto or H.',
  roundedModules: 'Dense code with rounded modules can be hard to scan. Try square modules.',
  smallExport: 'This export is small for the number of modules. Choose a larger PNG.',
  sample: 'This is a sample. Add your own content above.',
  ok: 'Looks good. Test it with two different phones before printing.',
};

export function computeChecks({
  scene,
  matrix,
  pngSize,
  isSample = false,
  messages = CHECK_MESSAGES,
}: {
  scene: Scene;
  matrix: QrMatrix;
  pngSize: number;
  isSample?: boolean;
  messages?: CheckMessages;
}): Check[] {
  const issues: Check[] = [];
  const fgColors = scene.fg.type === 'gradient' ? [scene.fg.from, scene.fg.to] : [scene.fg.color];
  const worst = Math.min(...fgColors.map((color) => contrastRatio(color, scene.bg)));

  if (worst < 3) {
    issues.push({
      level: 'error',
      message: messages.contrastError,
    });
  } else if (worst < 4.5) {
    issues.push({
      level: 'warn',
      message: messages.contrastWarn,
    });
  }

  if (scene.margin < 2) {
    issues.push({
      level: 'error',
      message: messages.quietError,
    });
  } else if (scene.margin < 4) {
    issues.push({
      level: 'warn',
      message: messages.quietWarn,
    });
  }

  if (scene.logo) {
    const box = scene.logo.bw / scene.total;
    const area = box * box * (scene.logo.shape === 'circle' ? Math.PI / 4 : 1);
    if (area > 0.22) {
      issues.push({
        level: 'error',
        message: messages.logoError,
      });
    } else if (area > 0.15) {
      issues.push({
        level: 'warn',
        message: messages.logoWarn,
      });
    }
    if (matrix.ecl !== 'H') {
      issues.push({
        level: 'warn',
        message: messages.logoEcl,
      });
    }
  }

  if (matrix.version > 15 && scene.moduleShape !== 'square') {
    issues.push({
      level: 'warn',
      message: messages.roundedModules,
    });
  }

  if (pngSize / scene.total < 4) {
    issues.push({
      level: 'warn',
      message: messages.smallExport,
    });
  }

  if (isSample) {
    issues.unshift({ level: 'info', message: messages.sample });
  }

  if (!issues.length) {
    issues.push({
      level: 'ok',
      message: messages.ok,
    });
  }

  return issues;
}

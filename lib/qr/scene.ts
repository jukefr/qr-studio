// Turns a QR matrix plus style options into a renderer-agnostic scene of
// rectangles and circles. The preview SVG, the downloaded SVG and the canvas
// PNG all consume this scene, so they cannot disagree.

import { isFinderModule } from './matrix';

export type ModuleShape = 'square' | 'rounded' | 'dots';
export type EyeShape = 'square' | 'rounded' | 'circle';
export type LogoShape = 'rounded' | 'circle' | 'none';

export type Foreground = {
  type: 'solid' | 'gradient';
  color: string;
  from: string;
  to: string;
  angle: number;
};

export type LogoStyle = {
  /** Data URL. Null when no logo has been chosen. */
  src: string | null;
  /** Logo width as a fraction of the total scene width. */
  size: number;
  /** Padding around the logo, as a fraction of its width. */
  pad: number;
  shape: LogoShape;
};

export type QrStyle = {
  margin: number;
  moduleShape: ModuleShape;
  eyeShape: EyeShape;
  fg: Foreground;
  bg: string;
  logo: LogoStyle | null;
};

export type Rect = { t: 'rect'; x: number; y: number; w: number; h: number; r: number };
export type Circle = { t: 'circle'; cx: number; cy: number; r: number };
export type Primitive = Rect | Circle;

export type Eye = { outer: Primitive; hole: Primitive; center: Primitive };

export type LogoGeometry = {
  src: string;
  shape: LogoShape;
  /** Image box. */
  x: number;
  y: number;
  w: number;
  /** Backing box, including padding. */
  bx: number;
  by: number;
  bw: number;
};

export type Scene = {
  total: number;
  count: number;
  margin: number;
  body: Primitive[];
  eyes: Eye[];
  logo: LogoGeometry | null;
  bg: string;
  fg: Foreground;
  moduleShape: ModuleShape;
  eyeShape: EyeShape;
};

export const rect = (x: number, y: number, w: number, h: number, r = 0): Rect => ({
  t: 'rect',
  x,
  y,
  w,
  h,
  r,
});

export const circle = (cx: number, cy: number, r: number): Circle => ({ t: 'circle', cx, cy, r });

function modulePrimitive(x: number, y: number, shape: ModuleShape): Primitive {
  switch (shape) {
    case 'dots':
      return circle(x + 0.5, y + 0.5, 0.46);
    case 'rounded':
      return rect(x + 0.04, y + 0.04, 0.92, 0.92, 0.3);
    case 'square':
    default:
      return rect(x, y, 1, 1, 0);
  }
}

function eyePrimitives(x: number, y: number, shape: EyeShape): Eye {
  switch (shape) {
    case 'circle':
      return {
        outer: circle(x + 3.5, y + 3.5, 3.5),
        hole: circle(x + 3.5, y + 3.5, 2.5),
        center: circle(x + 3.5, y + 3.5, 1.45),
      };
    case 'rounded':
      return {
        outer: rect(x, y, 7, 7, 2),
        hole: rect(x + 1, y + 1, 5, 5, 1.25),
        center: rect(x + 2, y + 2, 3, 3, 0.8),
      };
    case 'square':
    default:
      return {
        outer: rect(x, y, 7, 7, 0),
        hole: rect(x + 1, y + 1, 5, 5, 0),
        center: rect(x + 2, y + 2, 3, 3, 0),
      };
  }
}

export function buildScene({
  matrix,
  style,
}: {
  matrix: { count: number; modules: boolean[][] };
  style: QrStyle;
}): Scene {
  const { count, modules } = matrix;
  const margin = Math.max(0, Math.min(12, style.margin ?? 4));
  const total = count + margin * 2;

  const body: Primitive[] = [];
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!modules[row][col]) continue;
      if (isFinderModule(row, col, count)) continue;
      body.push(modulePrimitive(col + margin, row + margin, style.moduleShape));
    }
  }

  const eyes = [
    [0, 0],
    [count - 7, 0],
    [0, count - 7],
  ].map(([row, col]) => eyePrimitives(col + margin, row + margin, style.eyeShape));

  let logo: LogoGeometry | null = null;
  if (style.logo?.src) {
    const size = total * style.logo.size;
    const pad = size * style.logo.pad;
    const box = size + pad * 2;
    logo = {
      src: style.logo.src,
      shape: style.logo.shape,
      x: (total - size) / 2,
      y: (total - size) / 2,
      w: size,
      bx: (total - box) / 2,
      by: (total - box) / 2,
      bw: box,
    };
  }

  return {
    total,
    count,
    margin,
    body,
    eyes,
    logo,
    bg: style.bg,
    fg: style.fg,
    moduleShape: style.moduleShape,
    eyeShape: style.eyeShape,
  };
}

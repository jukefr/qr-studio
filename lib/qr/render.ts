// SVG and PNG renderers for a scene built by scene.ts.

import type { Foreground, Primitive, Scene } from './scene';

const PRECISION = 3;

const n = (value: number) => Number(value.toFixed(PRECISION));

function escapeXml(value: unknown) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function primToPath(primitive: Primitive) {
  if (primitive.t === 'circle') {
    const { cx, cy, r } = primitive;
    return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
  }

  const { x, y, w, h, r } = primitive;
  if (!r) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;

  const radius = Math.min(r, w / 2, h / 2);
  return (
    `M${n(x + radius)} ${n(y)}` +
    `h${n(w - radius * 2)}` +
    `a${n(radius)} ${n(radius)} 0 0 1 ${n(radius)} ${n(radius)}` +
    `v${n(h - radius * 2)}` +
    `a${n(radius)} ${n(radius)} 0 0 1 ${n(-radius)} ${n(radius)}` +
    `h${n(-(w - radius * 2))}` +
    `a${n(radius)} ${n(radius)} 0 0 1 ${n(-radius)} ${n(-radius)}` +
    `v${n(-(h - radius * 2))}` +
    `a${n(radius)} ${n(radius)} 0 0 1 ${n(radius)} ${n(-radius)}Z`
  );
}

function layerPath(primitives: Primitive[]) {
  return primitives.map(primToPath).join('');
}

function gradientDefs(fg: Foreground, id: string) {
  if (fg.type !== 'gradient') return '';
  const angle = ((fg.angle ?? 45) * Math.PI) / 180;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const x1 = 0.5 - dx / 2;
  const y1 = 0.5 - dy / 2;
  const x2 = 0.5 + dx / 2;
  const y2 = 0.5 + dy / 2;
  return (
    `<linearGradient id="${id}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">` +
    `<stop offset="0" stop-color="${escapeXml(fg.from)}"/>` +
    `<stop offset="1" stop-color="${escapeXml(fg.to)}"/>` +
    `</linearGradient>`
  );
}

function logoClipShape(logo: NonNullable<Scene['logo']>) {
  if (logo.shape === 'circle') {
    return `<circle cx="${n(logo.bx + logo.bw / 2)}" cy="${n(logo.by + logo.bw / 2)}" r="${n(logo.bw / 2)}"/>`;
  }
  const radius = logo.shape === 'rounded' ? ` rx="${n(logo.bw * 0.18)}"` : '';
  return `<rect x="${n(logo.bx)}" y="${n(logo.by)}" width="${n(logo.bw)}" height="${n(logo.bw)}"${radius}/>`;
}

/**
 * Turn a scene into a standalone SVG. The id is fixed by default because the
 * page only holds one preview; passing an id keeps exported files independent.
 */
export function sceneToSvg(scene: Scene, options: { title?: string; id?: string } = {}): string {
  const { total } = scene;
  const id = options.id ?? 'qr';
  const gradient = gradientDefs(scene.fg, `${id}-fg`);
  const fill = scene.fg.type === 'gradient' ? `url(#${id}-fg)` : escapeXml(scene.fg.color);

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 8}" height="${total * 8}" role="img" aria-label="${escapeXml(options.title ?? 'QR code')}">`,
  );
  if (gradient) parts.push(`<defs>${gradient}</defs>`);
  parts.push(`<rect width="${total}" height="${total}" fill="${escapeXml(scene.bg)}"/>`);

  const crisp =
    scene.moduleShape === 'square' && scene.eyeShape === 'square'
      ? ' shape-rendering="crispEdges"'
      : '';
  parts.push(`<path d="${layerPath(scene.body)}" fill="${fill}"${crisp}/>`);

  for (const eye of scene.eyes) {
    parts.push(`<path d="${primToPath(eye.outer)}" fill="${fill}"${crisp}/>`);
    parts.push(`<path d="${primToPath(eye.hole)}" fill="${escapeXml(scene.bg)}"/>`);
    parts.push(`<path d="${primToPath(eye.center)}" fill="${fill}"${crisp}/>`);
  }

  if (scene.logo) {
    const logo = scene.logo;
    const clipId = `${id}-logo`;
    parts.push(`<defs><clipPath id="${clipId}">${logoClipShape(logo)}</clipPath></defs>`);
    if (logo.shape !== 'none') {
      parts.push(
        logo.shape === 'circle'
          ? `<circle cx="${n(logo.bx + logo.bw / 2)}" cy="${n(logo.by + logo.bw / 2)}" r="${n(logo.bw / 2)}" fill="${escapeXml(scene.bg)}"/>`
          : `<rect x="${n(logo.bx)}" y="${n(logo.by)}" width="${n(logo.bw)}" height="${n(logo.bw)}"${logo.shape === 'rounded' ? ` rx="${n(logo.bw * 0.18)}"` : ''} fill="${escapeXml(scene.bg)}"/>`,
      );
    }
    parts.push(
      `<image href="${escapeXml(logo.src)}" x="${n(logo.x)}" y="${n(logo.y)}" width="${n(logo.w)}" height="${n(logo.w)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})"/>`,
    );
  }

  parts.push('</svg>');
  return parts.join('');
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function tracePrimitive(ctx: CanvasRenderingContext2D, primitive: Primitive, scale: number) {
  if (primitive.t === 'circle') {
    ctx.moveTo((primitive.cx + primitive.r) * scale, primitive.cy * scale);
    ctx.arc(primitive.cx * scale, primitive.cy * scale, primitive.r * scale, 0, Math.PI * 2);
    return;
  }
  if (primitive.r) {
    roundRect(
      ctx,
      primitive.x * scale,
      primitive.y * scale,
      primitive.w * scale,
      primitive.h * scale,
      primitive.r * scale,
    );
  } else {
    ctx.rect(
      primitive.x * scale,
      primitive.y * scale,
      primitive.w * scale,
      primitive.h * scale,
    );
  }
}

function fillLayer(
  ctx: CanvasRenderingContext2D,
  primitives: Primitive[],
  scale: number,
  color: string | CanvasGradient,
) {
  if (!primitives.length) return;
  ctx.beginPath();
  for (const primitive of primitives) tracePrimitive(ctx, primitive, scale);
  ctx.fillStyle = color;
  ctx.fill();
}

function canvasFill(ctx: CanvasRenderingContext2D, scene: Scene, size: number) {
  if (scene.fg.type !== 'gradient') return scene.fg.color;

  const angle = ((scene.fg.angle ?? 45) * Math.PI) / 180;
  const cx = size / 2;
  const cy = size / 2;
  const half = (Math.abs(Math.cos(angle)) * size) / 2 + (Math.abs(Math.sin(angle)) * size) / 2;
  const gradient = ctx.createLinearGradient(
    cx - Math.cos(angle) * half,
    cy - Math.sin(angle) * half,
    cx + Math.cos(angle) * half,
    cy + Math.sin(angle) * half,
  );
  gradient.addColorStop(0, scene.fg.from);
  gradient.addColorStop(1, scene.fg.to);
  return gradient;
}

function traceLogo(
  ctx: CanvasRenderingContext2D,
  logo: NonNullable<Scene['logo']>,
  scale: number,
) {
  const bx = logo.bx * scale;
  const by = logo.by * scale;
  const bw = logo.bw * scale;

  if (logo.shape === 'circle') {
    ctx.arc(bx + bw / 2, by + bw / 2, bw / 2, 0, Math.PI * 2);
  } else if (logo.shape === 'rounded') {
    roundRect(ctx, bx, by, bw, bw, bw * 0.18);
  } else {
    ctx.rect(bx, by, bw, bw);
  }
}

/** Draw a scene onto a canvas at an exact pixel size. Browser only. */
export function sceneToCanvas(
  scene: Scene,
  size: number,
  logoImage: HTMLImageElement | null = null,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2d context is not available');
  const scale = size / scene.total;

  ctx.fillStyle = scene.bg;
  ctx.fillRect(0, 0, size, size);

  const fill = canvasFill(ctx, scene, size);
  fillLayer(ctx, scene.body, scale, fill);

  for (const eye of scene.eyes) {
    fillLayer(ctx, [eye.outer], scale, fill);
    fillLayer(ctx, [eye.hole], scale, scene.bg);
    fillLayer(ctx, [eye.center], scale, fill);
  }

  if (scene.logo && logoImage) {
    const logo = scene.logo;
    const bx = logo.bx * scale;
    const by = logo.by * scale;
    const bw = logo.bw * scale;

    if (logo.shape !== 'none') {
      ctx.beginPath();
      traceLogo(ctx, logo, scale);
      ctx.fillStyle = scene.bg;
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    traceLogo(ctx, logo, scale);
    ctx.clip();
    ctx.drawImage(logoImage, logo.x * scale, logo.y * scale, logo.w * scale, logo.w * scale);
    ctx.restore();
  }

  return canvas;
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const value = hex.replace('#', '');
    const full =
      value.length === 3
        ? value
            .split('')
            .map((character) => character + character)
            .join('')
        : value.padEnd(6, '0').slice(0, 6);
    const channels = [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };

  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

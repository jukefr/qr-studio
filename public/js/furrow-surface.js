/* Furrow drafting-table survey canvas (hero only) + hallmarkSlots helper.
 * Syncs backing pixel buffer via ResizeObserver so contours and registration marks
 * stay 1:1 sharp across every viewport size without stretch or resize lag.
 */
(() => {
  window.hallmarkSlots = (map) => {
    for (const [key, value] of Object.entries(map)) {
      const slot = document.querySelector(`[data-slot="${key}"]`);
      if (!slot) continue;
      const img = new Image();
      img.src = typeof value === 'string' ? value : value.src;
      img.alt = (typeof value === 'object' && value.alt) || slot.dataset.alt || '';
      slot.querySelectorAll(':scope > img').forEach((old) => old.remove());
      slot.prepend(img);
    }
  };

  document.querySelectorAll('[data-slot] img').forEach((img) => {
    if (img.complete && !img.naturalWidth) img.remove();
    else img.addEventListener('error', () => img.remove(), { once: true });
  });

  function readToken(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function field(x, y) {
    return (
      valueNoise(x * 1.15, y * 1.15) * 0.56 +
      valueNoise(x * 2.3 + 4.1, y * 2.3 + 1.7) * 0.28 +
      valueNoise(x * 4.5 + 9.2, y * 4.5 + 3.4) * 0.16
    );
  }

  function drawDraftingCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w < 10 || h < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const paper = readToken('--color-paper', '#f4efe6');
    const contour = readToken('--color-contour', '#9f7b5d');
    const ink = readToken('--color-ink', '#181512');
    const accent = readToken('--color-accent', '#ef6c2f');
    const grid = readToken('--color-grid', '#e5ded2');

    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);

    // Subtle 32px registration drafting grid
    ctx.save();
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.42;
    const step = 32;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();

    // Isotropic marching-squares survey contours in Furrow sienna
    const cols = Math.max(48, Math.round(w / 18));
    const rows = Math.max(28, Math.round(h / 18));
    const cw = w / cols;
    const ch = h / rows;
    const values = new Float32Array((cols + 1) * (rows + 1));

    for (let j = 0; j <= rows; j += 1) {
      for (let i = 0; i <= cols; i += 1) {
        const nx = (i * cw) / 360 + 0.7;
        const ny = (j * ch) / 360 + 0.4;
        values[j * (cols + 1) + i] = field(nx, ny);
      }
    }

    const levels = 11;
    for (let l = 1; l < levels; l += 1) {
      const iso = 0.22 + (l / levels) * 0.58;
      const major = l % 4 === 0;
      ctx.save();
      ctx.strokeStyle = contour;
      ctx.lineWidth = major ? 1.15 : 0.7;
      ctx.globalAlpha = major ? 0.28 : 0.16;
      ctx.beginPath();

      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const v0 = values[j * (cols + 1) + i];
          const v1 = values[j * (cols + 1) + i + 1];
          const v2 = values[(j + 1) * (cols + 1) + i + 1];
          const v3 = values[(j + 1) * (cols + 1) + i];

          const pts = [];
          const interp = (a, b) => (iso - a) / (b - a || 1e-6);
          if ((v0 < iso) !== (v1 < iso)) pts.push([i + interp(v0, v1), j]);
          if ((v1 < iso) !== (v2 < iso)) pts.push([i + 1, j + interp(v1, v2)]);
          if ((v2 < iso) !== (v3 < iso)) pts.push([i + interp(v3, v2), j + 1]);
          if ((v3 < iso) !== (v0 < iso)) pts.push([i, j + interp(v0, v3)]);

          if (pts.length >= 2) {
            ctx.moveTo(pts[0][0] * cw, pts[0][1] * ch);
            ctx.lineTo(pts[1][0] * cw, pts[1][1] * ch);
          }
          if (pts.length === 4) {
            ctx.moveTo(pts[2][0] * cw, pts[2][1] * ch);
            ctx.lineTo(pts[3][0] * cw, pts[3][1] * ch);
          }
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Two subtle archival fold creases (inside the hero canvas only)
    const foldX = Math.round(w * 0.62) + 0.5;
    const foldY = Math.round(h * 0.54) + 0.5;
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.055;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(foldX, 0);
    ctx.lineTo(foldX, h);
    ctx.moveTo(0, foldY);
    ctx.lineTo(w, foldY);
    ctx.stroke();

    // Precision tangerine registration corner marks
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 1.25;
    const inset = 22;
    const arm = 12;
    const corners = [
      [inset, inset, 1, 1],
      [w - inset, inset, -1, 1],
      [inset, h - inset, 1, -1],
      [w - inset, h - inset, -1, -1],
    ];
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of corners) {
      ctx.moveTo(cx, cy + dy * arm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * arm, cy);
    }
    ctx.stroke();
    ctx.restore();

    // Fine warm paper fibre stipple inside hero canvas only
    ctx.save();
    ctx.fillStyle = ink;
    const specks = Math.min(420, Math.round((w * h) / 2600));
    for (let s = 0; s < specks; s += 1) {
      const px = hash2(s * 1.37, 11.4) * w;
      const py = hash2(s * 2.91, 47.2) * h;
      ctx.globalAlpha = 0.025 + hash2(s, 3.1) * 0.03;
      ctx.fillRect(px, py, 1.2, 1.2);
    }
    ctx.restore();
  }

  function bind() {
    const canvases = [...document.querySelectorAll('canvas.hero__canvas')];
    if (!canvases.length) return;
    for (const canvas of canvases) drawDraftingCanvas(canvas);

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) drawDraftingCanvas(entry.target);
      });
      for (const canvas of canvases) observer.observe(canvas);
    }

    window.addEventListener(
      'resize',
      () => {
        for (const canvas of canvases) drawDraftingCanvas(canvas);
      },
      { passive: true },
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind, { once: true });
  } else {
    bind();
  }
})();

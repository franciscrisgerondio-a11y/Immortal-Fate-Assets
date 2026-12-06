export type RGB = readonly [number, number, number];
export type RGBA = readonly [number, number, number, number];

export interface PixelBuffer {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface BufferInspection {
  width: number;
  height: number;
  uniqueColors: number;
  semiTransparentPixels: number;
  pureBlackOpaquePixels: number;
  hexPalette: string[];
}

export function createBuffer(width: number, height: number): PixelBuffer {
  return {
    width,
    height,
    data: new Uint8ClampedArray(width * height * 4),
  };
}

export function cloneBuffer(buf: PixelBuffer): PixelBuffer {
  return {
    width: buf.width,
    height: buf.height,
    data: new Uint8ClampedArray(buf.data),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function clampNonBlack(r: number, g: number, b: number): [number, number, number] {
  const rr = Math.max(0, Math.min(255, Math.round(r)));
  const gg = Math.max(0, Math.min(255, Math.round(g)));
  const bb = Math.max(0, Math.min(255, Math.round(b)));
  if (rr < 10 && gg < 10 && bb < 10) {
    return [18, 22, 30];
  }
  return [rr, gg, bb];
}

export function setPixel(
  buf: PixelBuffer,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a = 255
): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= buf.width || iy >= buf.height) return;
  const idx = (iy * buf.width + ix) * 4;
  if (a < 128) {
    buf.data[idx] = 0;
    buf.data[idx + 1] = 0;
    buf.data[idx + 2] = 0;
    buf.data[idx + 3] = 0;
    return;
  }
  const [cr, cg, cb] = clampNonBlack(r, g, b);
  buf.data[idx] = cr;
  buf.data[idx + 1] = cg;
  buf.data[idx + 2] = cb;
  buf.data[idx + 3] = 255;
}

export function setPixelHex(buf: PixelBuffer, x: number, y: number, hex: string): void {
  const [r, g, b] = hexToRgb(hex);
  setPixel(buf, x, y, r, g, b, 255);
}

export function clearPixel(buf: PixelBuffer, x: number, y: number): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= buf.width || iy >= buf.height) return;
  const idx = (iy * buf.width + ix) * 4;
  buf.data[idx] = 0;
  buf.data[idx + 1] = 0;
  buf.data[idx + 2] = 0;
  buf.data[idx + 3] = 0;
}

export function getPixel(buf: PixelBuffer, x: number, y: number): [number, number, number, number] {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= buf.width || iy >= buf.height) return [0, 0, 0, 0];
  const idx = (iy * buf.width + ix) * 4;
  return [buf.data[idx], buf.data[idx + 1], buf.data[idx + 2], buf.data[idx + 3]];
}

export function fillRect(
  buf: PixelBuffer,
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: RGB
): void {
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      setPixel(buf, px, py, rgb[0], rgb[1], rgb[2], 255);
    }
  }
}

export function drawLine(
  buf: PixelBuffer,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rgb: RGB
): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    setPixel(buf, ix0, iy0, rgb[0], rgb[1], rgb[2], 255);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

export function fillEllipse(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rgb: RGB
): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x - cx) / Math.max(0.5, rx);
      const ny = (y - cy) / Math.max(0.5, ry);
      if (nx * nx + ny * ny <= 1.0) {
        setPixel(buf, x, y, rgb[0], rgb[1], rgb[2], 255);
      }
    }
  }
}

export function blitBuffer(
  dest: PixelBuffer,
  src: PixelBuffer,
  destX: number,
  destY: number,
  srcX = 0,
  srcY = 0,
  w = src.width,
  h = src.height
): void {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = getPixel(src, srcX + x, srcY + y);
      if (a >= 128) {
        setPixel(dest, destX + x, destY + y, r, g, b, 255);
      }
    }
  }
}

export function cropBuffer(
  src: PixelBuffer,
  srcX: number,
  srcY: number,
  w: number,
  h: number
): PixelBuffer {
  const out = createBuffer(w, h);
  blitBuffer(out, src, 0, 0, srcX, srcY, w, h);
  return out;
}

export function buffersEqual(a: PixelBuffer, b: PixelBuffer): boolean {
  if (a.width !== b.width || a.height !== b.height) return false;
  for (let i = 0; i < a.data.length; i++) {
    if (a.data[i] !== b.data[i]) return false;
  }
  return true;
}

export function enforceBinaryAlpha(buf: PixelBuffer): PixelBuffer {
  const out = cloneBuffer(buf);
  for (let i = 0; i < out.data.length; i += 4) {
    if (out.data[i + 3] >= 128) {
      const [r, g, b] = clampNonBlack(out.data[i], out.data[i + 1], out.data[i + 2]);
      out.data[i] = r;
      out.data[i + 1] = g;
      out.data[i + 2] = b;
      out.data[i + 3] = 255;
    } else {
      out.data[i] = 0;
      out.data[i + 1] = 0;
      out.data[i + 2] = 0;
      out.data[i + 3] = 0;
    }
  }
  return out;
}

/**
 * Adds a crisp 1px dark outline around opaque pixels where each outline pixel's color
 * is derived directly from its brightest opaque 4-neighbor (tinted dark, never pure #000000).
 */
export function applyTintedOutline(buf: PixelBuffer, darkenFactor = 0.34): PixelBuffer {
  const clean = enforceBinaryAlpha(buf);
  const out = cloneBuffer(clean);
  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const;

  for (let y = 0; y < clean.height; y++) {
    for (let x = 0; x < clean.width; x++) {
      const [, , , a] = getPixel(clean, x, y);
      if (a !== 0) continue;

      let bestR = 0;
      let bestG = 0;
      let bestB = 0;
      let found = false;
      let bestLuma = -1;

      for (const [dx, dy] of dirs) {
        const [nr, ng, nb, na] = getPixel(clean, x + dx, y + dy);
        if (na === 255) {
          const luma = nr * 0.299 + ng * 0.587 + nb * 0.114;
          if (!found || luma > bestLuma) {
            bestLuma = luma;
            bestR = nr;
            bestG = ng;
            bestB = nb;
            found = true;
          }
        }
      }

      if (found) {
        const [or, og, ob] = clampNonBlack(
          Math.max(18, Math.round(bestR * darkenFactor)),
          Math.max(20, Math.round(bestG * darkenFactor)),
          Math.max(24, Math.round(bestB * (darkenFactor + 0.04)))
        );
        setPixel(out, x, y, or, og, ob, 255);
      }
    }
  }
  return out;
}

export function tintRgb(rgb: RGB, factor: number): [number, number, number] {
  return clampNonBlack(rgb[0] * factor, rgb[1] * factor, rgb[2] * factor);
}

export function mixRgb(a: RGB, b: RGB, t: number): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return clampNonBlack(
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  );
}

export function quantizeBuffer(buf: PixelBuffer, maxColors: number): PixelBuffer {
  const clean = enforceBinaryAlpha(buf);
  const counts = new Map<
    number,
    { rgb: [number, number, number]; count: number; chroma: number }
  >();

  for (let i = 0; i < clean.data.length; i += 4) {
    if (clean.data[i + 3] === 0) continue;
    const r = clean.data[i];
    const g = clean.data[i + 1];
    const b = clean.data[i + 2];
    const key = (r << 16) | (g << 8) | b;
    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      counts.set(key, { rgb: [r, g, b], count: 1, chroma });
    }
  }

  if (counts.size <= maxColors) {
    return clean;
  }

  // Pre-cluster into <= 96 perceptual buckets when source has many tones
  let entries = Array.from(counts.values());
  if (entries.length > 96) {
    const coarse = new Map<
      number,
      { rSum: number; gSum: number; bSum: number; count: number; maxChroma: number }
    >();
    for (const e of entries) {
      const qr = e.rgb[0] >> 3;
      const qg = e.rgb[1] >> 3;
      const qb = e.rgb[2] >> 3;
      const key = (qr << 10) | (qg << 5) | qb;
      const b = coarse.get(key);
      if (b) {
        b.rSum += e.rgb[0] * e.count;
        b.gSum += e.rgb[1] * e.count;
        b.bSum += e.rgb[2] * e.count;
        b.count += e.count;
        if (e.chroma > b.maxChroma) b.maxChroma = e.chroma;
      } else {
        coarse.set(key, {
          rSum: e.rgb[0] * e.count,
          gSum: e.rgb[1] * e.count,
          bSum: e.rgb[2] * e.count,
          count: e.count,
          maxChroma: e.chroma,
        });
      }
    }
    entries = Array.from(coarse.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 96)
      .map((b) => ({
        rgb: clampNonBlack(b.rSum / b.count, b.gSum / b.count, b.bSum / b.count),
        count: b.count,
        chroma: b.maxChroma,
      }));
  }

  // Greedily merge closest color pairs weighted by frequency + chroma salience until <= maxColors
  while (entries.length > maxColors) {
    let bestI = 0;
    let bestJ = 1;
    let bestScore = Infinity;

    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const dr = entries[i].rgb[0] - entries[j].rgb[0];
        const dg = entries[i].rgb[1] - entries[j].rgb[1];
        const db = entries[i].rgb[2] - entries[j].rgb[2];
        const distSq = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        const minCount = Math.min(entries[i].count, entries[j].count);
        const accentBoost =
          1 + Math.max(entries[i].chroma, entries[j].chroma) / 140;
        const score = distSq * Math.log2(minCount + 2) * accentBoost;
        if (score < bestScore) {
          bestScore = score;
          bestI = i;
          bestJ = j;
        }
      }
    }

    const keepIdx = entries[bestI].count >= entries[bestJ].count ? bestI : bestJ;
    const dropIdx = keepIdx === bestI ? bestJ : bestI;
    entries[keepIdx].count += entries[dropIdx].count;
    entries[keepIdx].chroma = Math.max(
      entries[keepIdx].chroma,
      entries[dropIdx].chroma
    );
    entries.splice(dropIdx, 1);
  }

  const palette = entries.map((e) => e.rgb);
  const out = cloneBuffer(clean);
  const cache = new Map<number, [number, number, number]>();

  for (let i = 0; i < out.data.length; i += 4) {
    if (out.data[i + 3] === 0) continue;
    const r = out.data[i];
    const g = out.data[i + 1];
    const b = out.data[i + 2];
    const key = (r << 16) | (g << 8) | b;
    let mapped = cache.get(key);
    if (!mapped) {
      let best = palette[0];
      let bestDist = Infinity;
      for (const p of palette) {
        const dr = r - p[0];
        const dg = g - p[1];
        const db = b - p[2];
        const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      mapped = clampNonBlack(best[0], best[1], best[2]);
      cache.set(key, mapped);
    }
    out.data[i] = mapped[0];
    out.data[i + 1] = mapped[1];
    out.data[i + 2] = mapped[2];
    out.data[i + 3] = 255;
  }
  return out;
}

export function inspectBuffer(buf: PixelBuffer): BufferInspection {
  const colors = new Set<string>();
  let semiTransparentPixels = 0;
  let pureBlackOpaquePixels = 0;

  for (let i = 0; i < buf.data.length; i += 4) {
    const a = buf.data[i + 3];
    if (a !== 0 && a !== 255) {
      semiTransparentPixels++;
    }
    if (a > 0) {
      const r = buf.data[i];
      const g = buf.data[i + 1];
      const b = buf.data[i + 2];
      if (r === 0 && g === 0 && b === 0) {
        pureBlackOpaquePixels++;
      }
      colors.add(rgbToHex(r, g, b));
    }
  }

  return {
    width: buf.width,
    height: buf.height,
    uniqueColors: colors.size,
    semiTransparentPixels,
    pureBlackOpaquePixels,
    hexPalette: Array.from(colors).sort(),
  };
}

/**
 * Loads an original asset image into browser ImageData without altering it, and extracts
 * up to `maxColors` representative non-white, non-pure-black colors from the source artwork.
 */
export async function extractPaletteFromOriginalUrl(
  url: string,
  maxColors: number
): Promise<RGB[]> {
  if (typeof document === 'undefined') {
    return [];
  }
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load original image: ${url}`));
    el.src = url;
  });

  const sampleSize = 96;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const buckets = new Map<number, { rSum: number; gSum: number; bSum: number; count: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Skip pure white card backdrop
    if (r > 246 && g > 246 && b > 246) continue;
    const qr = r >> 4;
    const qg = g >> 4;
    const qb = b >> 4;
    const key = (qr << 8) | (qg << 4) | qb;
    const entry = buckets.get(key);
    if (entry) {
      entry.rSum += r;
      entry.gSum += g;
      entry.bSum += b;
      entry.count++;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .map((b) => clampNonBlack(b.rSum / b.count, b.gSum / b.count, b.bSum / b.count));

  const picked: [number, number, number][] = [];
  for (const c of sorted) {
    if (picked.length >= maxColors) break;
    const tooClose = picked.some(
      (p) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) < 26
    );
    if (!tooClose) picked.push(c);
  }
  return picked;
}

export interface OriginalForegroundBitmap {
  width: number;
  height: number;
  data: Uint8ClampedArray; // cropped tightly to non-background / opaque bounds
}

export interface NormalizedCropBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Loads an original artwork (full image or normalized sub-region), removes the outer paper
 * backdrop via border flood-fill (preserving interior whites like cloaks, snow & porcelain),
 * and returns a tightly cropped RGBA buffer without altering the original file on disk.
 */
export async function loadOriginalForeground(
  url: string,
  options?: {
    crop?: NormalizedCropBox;
    maxDim?: number;
    stripWhiteBg?: boolean;
    keepLargestComponent?: boolean;
  }
): Promise<OriginalForegroundBitmap | null> {
  if (typeof document === 'undefined') return null;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load original image: ${url}`));
    el.src = url;
  });

  const natW = img.naturalWidth || 512;
  const natH = img.naturalHeight || 512;
  const crop = options?.crop ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
  const sx = Math.max(0, Math.floor(crop.x0 * natW));
  const sy = Math.max(0, Math.floor(crop.y0 * natH));
  const sw = Math.max(1, Math.min(natW - sx, Math.ceil((crop.x1 - crop.x0) * natW)));
  const sh = Math.max(1, Math.min(natH - sy, Math.ceil((crop.y1 - crop.y0) * natH)));

  const maxDim = options?.maxDim ?? 320;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const src = ctx.getImageData(0, 0, w, h).data;

  const stripWhiteBg = options?.stripWhiteBg ?? true;
  const clean = new Uint8ClampedArray(src.length);
  const isBg = new Uint8Array(w * h);

  if (stripWhiteBg) {
    const isNearWhite = (idx: number) => {
      const a = src[idx + 3];
      if (a < 128) return true;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      return (
        r > 230 &&
        g > 230 &&
        b > 230 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 24
      );
    };

    // Border BFS flood-fill removes outer white paper without poking holes in white robes/jade!
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;
    const pushSeed = (x: number, y: number) => {
      const p = y * w + x;
      if (isBg[p]) return;
      if (isNearWhite(p * 4)) {
        isBg[p] = 1;
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < w; x++) {
      pushSeed(x, 0);
      pushSeed(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushSeed(0, y);
      pushSeed(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      if (x > 0) pushSeed(x - 1, y);
      if (x + 1 < w) pushSeed(x + 1, y);
      if (y > 0) pushSeed(x, y - 1);
      if (y + 1 < h) pushSeed(x, y + 1);
    }

    // 1px JPEG halo cleanup: clear pale off-white fringe bordering empty background
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        if (isBg[p]) continue;
        const idx = p * 4;
        const r = src[idx];
        const g = src[idx + 1];
        const b = src[idx + 2];
        const luma = r * 0.3 + g * 0.59 + b * 0.11;
        if (
          luma > 205 &&
          Math.max(r, g, b) - Math.min(r, g, b) < 20 &&
          (isBg[p - 1] || isBg[p + 1] || isBg[p - w] || isBg[p + w])
        ) {
          isBg[p] = 1;
        }
      }
    }
  } else {
    for (let p = 0; p < w * h; p++) {
      if (src[p * 4 + 3] < 128) isBg[p] = 1;
    }
  }

  // Optionally isolate only the largest foreground connected component
  if (options?.keepLargestComponent) {
    const visited = new Uint8Array(w * h);
    let bestComp: number[] = [];
    const bfsQueue = new Int32Array(w * h);

    for (let start = 0; start < w * h; start++) {
      if (isBg[start] || visited[start]) continue;
      let qHead = 0;
      let qTail = 0;
      const comp: number[] = [];
      visited[start] = 1;
      bfsQueue[qTail++] = start;

      while (qHead < qTail) {
        const p = bfsQueue[qHead++];
        comp.push(p);
        const x = p % w;
        const y = (p - x) / w;
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const np = ny * w + nx;
          if (!isBg[np] && !visited[np]) {
            visited[np] = 1;
            bfsQueue[qTail++] = np;
          }
        }
      }
      if (comp.length > bestComp.length) bestComp = comp;
    }

    const keepSet = new Uint8Array(w * h);
    for (const p of bestComp) keepSet[p] = 1;
    for (let p = 0; p < w * h; p++) {
      if (!keepSet[p]) isBg[p] = 1;
    }
  }

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (isBg[p]) continue;
      const idx = p * 4;
      clean[idx] = src[idx];
      clean[idx + 1] = src[idx + 1];
      clean[idx + 2] = src[idx + 2];
      clean[idx + 3] = 255;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) return null;
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const cropped = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const sIdx = ((minY + y) * w + (minX + x)) * 4;
      const dIdx = (y * cw + x) * 4;
      cropped[dIdx] = clean[sIdx];
      cropped[dIdx + 1] = clean[sIdx + 1];
      cropped[dIdx + 2] = clean[sIdx + 2];
      cropped[dIdx + 3] = clean[sIdx + 3];
    }
  }

  return { width: cw, height: ch, data: cropped };
}

/**
 * Converts a cropped Gongbi foreground bitmap into crisp, ink-detail-preserving pixel art
 * at exact integer target dimensions (leaving outer 1px transparent padding when outlined).
 */
export function pixelizeForegroundWithInkDetail(
  bmp: OriginalForegroundBitmap,
  targetW: number,
  targetH: number,
  options?: {
    padLeft?: number;
    padRight?: number;
    padTop?: number;
    padBottom?: number;
    coverageThreshold?: number;
    inkContrastStrength?: number;
    fillInteriorGaps?: boolean;
  }
): PixelBuffer {
  const padL = options?.padLeft ?? 1;
  const padR = options?.padRight ?? 1;
  const padT = options?.padTop ?? 1;
  const padB = options?.padBottom ?? 1;
  const covThresh = options?.coverageThreshold ?? 0.36;
  const inkBoost = options?.inkContrastStrength ?? 0.28;

  const availW = Math.max(1, targetW - padL - padR);
  const availH = Math.max(1, targetH - padT - padB);
  const scale = Math.min(availW / bmp.width, availH / bmp.height);
  const drawW = Math.max(1, Math.round(bmp.width * scale));
  const drawH = Math.max(1, Math.round(bmp.height * scale));
  const offsetX = padL + Math.floor((availW - drawW) / 2);
  const offsetY = padT + (availH - drawH);

  const out = createBuffer(targetW, targetH);

  for (let dy = 0; dy < drawH; dy++) {
    const sy0 = Math.floor((dy * bmp.height) / drawH);
    const sy1 = Math.max(sy0 + 1, Math.floor(((dy + 1) * bmp.height) / drawH));
    for (let dx = 0; dx < drawW; dx++) {
      const sx0 = Math.floor((dx * bmp.width) / drawW);
      const sx1 = Math.max(sx0 + 1, Math.floor(((dx + 1) * bmp.width) / drawW));

      let total = 0;
      let opaque = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      const samples: Array<{ r: number; g: number; b: number; luma: number }> = [];

      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          total++;
          const idx = (sy * bmp.width + sx) * 4;
          if (bmp.data[idx + 3] < 128) continue;
          opaque++;
          const r = bmp.data[idx];
          const g = bmp.data[idx + 1];
          const b = bmp.data[idx + 2];
          sumR += r;
          sumG += g;
          sumB += b;
          samples.push({
            r,
            g,
            b,
            luma: r * 0.299 + g * 0.587 + b * 0.114,
          });
        }
      }

      if (total === 0 || opaque / total < covThresh || samples.length === 0) continue;

      samples.sort((a, b) => a.luma - b.luma);
      const mid = samples[Math.floor(samples.length * 0.55)];
      const darkest = samples[0];
      const brightest = samples[samples.length - 1];

      // Only trigger dark ink emphasis when an actual dark line dominates >= 38% of the cell
      let inkCount = 0;
      for (const s of samples) {
        if (s.luma < 86 && mid.luma - s.luma > 38) inkCount++;
      }

      if (
        inkBoost > 0 &&
        inkCount >= Math.max(1, Math.ceil(samples.length * 0.38)) &&
        mid.luma - darkest.luma > 42
      ) {
        const mixed = mixRgb(
          [mid.r, mid.g, mid.b],
          [darkest.r, darkest.g, darkest.b],
          Math.min(0.68, 0.36 + inkBoost * 0.35)
        );
        setPixel(out, offsetX + dx, offsetY + dy, mixed[0], mixed[1], mixed[2], 255);
      } else {
        let pick = mid;
        // Preserve crisp highlights & faithful mean color on clothing/skin
        const avgR = sumR / samples.length;
        const avgG = sumG / samples.length;
        const avgB = sumB / samples.length;
        if (brightest.luma - mid.luma > 34 && samples.length >= 4 && mid.luma >= 95) {
          const highlightCount = samples.filter(
            (s) => brightest.luma - s.luma < 24
          ).length;
          if (highlightCount >= Math.ceil(samples.length * 0.30)) {
            pick = brightest;
          } else {
            const [cr, cg, cb] = clampNonBlack(avgR, avgG, avgB);
            setPixel(out, offsetX + dx, offsetY + dy, cr, cg, cb, 255);
            continue;
          }
        }
        const [cr, cg, cb] = clampNonBlack(
          Math.round(avgR * 0.45 + pick.r * 0.55),
          Math.round(avgG * 0.45 + pick.g * 0.55),
          Math.round(avgB * 0.45 + pick.b * 0.55)
        );
        setPixel(out, offsetX + dx, offsetY + dy, cr, cg, cb, 255);
      }
    }
  }

  if (options?.fillInteriorGaps) {
    const filled = cloneBuffer(out);
    // Exterior BFS identifies true background vs small enclosed interior pinholes
    const ext = new Uint8Array(targetW * targetH);
    const q = new Int32Array(targetW * targetH);
    let qHead = 0;
    let qTail = 0;
    const pushExt = (x: number, y: number) => {
      const p = y * targetW + x;
      if (!ext[p] && filled.data[p * 4 + 3] === 0) {
        ext[p] = 1;
        q[qTail++] = p;
      }
    };
    for (let x = 0; x < targetW; x++) {
      pushExt(x, 0);
      pushExt(x, targetH - 1);
    }
    for (let y = 0; y < targetH; y++) {
      pushExt(0, y);
      pushExt(targetW - 1, y);
    }
    while (qHead < qTail) {
      const p = q[qHead++];
      const x = p % targetW;
      const y = (p - x) / targetW;
      if (x > 0) pushExt(x - 1, y);
      if (x + 1 < targetW) pushExt(x + 1, y);
      if (y > 0) pushExt(x, y - 1);
      if (y + 1 < targetH) pushExt(x, y + 1);
    }

    const vis = new Uint8Array(targetW * targetH);
    for (let sy = 1; sy < targetH - 1; sy++) {
      for (let sx = 1; sx < targetW - 1; sx++) {
        const sp = sy * targetW + sx;
        if (filled.data[sp * 4 + 3] !== 0 || ext[sp] || vis[sp]) continue;
        const comp: number[] = [sp];
        vis[sp] = 1;
        let ch = 0;
        while (ch < comp.length) {
          const cp = comp[ch++];
          const cx = cp % targetW;
          const cy = (cp - cx) / targetW;
          for (const [dx, dy] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ] as const) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < 0 || nx >= targetW || ny < 0 || ny >= targetH) continue;
            const np = ny * targetW + nx;
            if (!vis[np] && !ext[np] && filled.data[np * 4 + 3] === 0) {
              vis[np] = 1;
              comp.push(np);
            }
          }
        }
        if (comp.length <= 24) {
          // Fill small interior pinholes iteratively from opaque neighbors
          let remaining = comp.slice();
          for (let pass = 0; pass < 6 && remaining.length > 0; pass++) {
            const nextRem: number[] = [];
            const updates: Array<{ p: number; r: number; g: number; b: number }> = [];
            for (const cp of remaining) {
              const cx = cp % targetW;
              const cy = (cp - cx) / targetW;
              let sr = 0, sg = 0, sb = 0, cnt = 0;
              for (const [dx, dy] of [
                [-1, 0],
                [1, 0],
                [0, -1],
                [0, 1],
              ] as const) {
                const nx = cx + dx;
                const ny = cy + dy;
                if (nx < 0 || nx >= targetW || ny < 0 || ny >= targetH) continue;
                const np = (ny * targetW + nx) * 4;
                if (filled.data[np + 3] === 255) {
                  sr += filled.data[np];
                  sg += filled.data[np + 1];
                  sb += filled.data[np + 2];
                  cnt++;
                }
              }
              if (cnt > 0) {
                const [cr, cg, cb] = clampNonBlack(sr / cnt, sg / cnt, sb / cnt);
                updates.push({ p: cp, r: cr, g: cg, b: cb });
              } else {
                nextRem.push(cp);
              }
            }
            for (const u of updates) {
              const x = u.p % targetW;
              const y = (u.p - x) / targetW;
              setPixel(filled, x, y, u.r, u.g, u.b, 255);
            }
            remaining = nextRem;
          }
        }
      }
    }
    return filled;
  }

  return out;
}

/**
 * Downsamples a grid sprite sheet frame-by-frame using color-accurate nearest-to-mean
 * palette sampling (zero extra darkening, preserves original luminance and crisp silhouettes).
 */
export function downsampleSpriteSheet(
  sheet: PixelBuffer,
  cols: number,
  rows: number,
  srcFw: number,
  srcFh: number,
  dstFw: number,
  dstFh: number
): PixelBuffer {
  if (srcFw === dstFw && srcFh === dstFh) return cloneBuffer(sheet);
  const out = createBuffer(cols * dstFw, rows * dstFh);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ox = c * srcFw;
      const oy = r * srcFh;
      const dstOx = c * dstFw;
      const dstOy = r * dstFh;

      for (let dy = 0; dy < dstFh; dy++) {
        const sy0 = Math.floor((dy * srcFh) / dstFh);
        const sy1 = Math.max(sy0 + 1, Math.floor(((dy + 1) * srcFh) / dstFh));
        for (let dx = 0; dx < dstFw; dx++) {
          const sx0 = Math.floor((dx * srcFw) / dstFw);
          const sx1 = Math.max(sx0 + 1, Math.floor(((dx + 1) * srcFw) / dstFw));

          let total = 0;
          let opaque = 0;
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          const pixels: Array<[number, number, number]> = [];

          for (let sy = sy0; sy < sy1; sy++) {
            for (let sx = sx0; sx < sx1; sx++) {
              total++;
              const idx = ((oy + sy) * sheet.width + (ox + sx)) * 4;
              if (sheet.data[idx + 3] < 128) continue;
              opaque++;
              const pr = sheet.data[idx];
              const pg = sheet.data[idx + 1];
              const pb = sheet.data[idx + 2];
              sumR += pr;
              sumG += pg;
              sumB += pb;
              pixels.push([pr, pg, pb]);
            }
          }

          if (total === 0 || opaque / total < 0.34 || pixels.length === 0) continue;
          const mr = sumR / pixels.length;
          const mg = sumG / pixels.length;
          const mb = sumB / pixels.length;

          // Pick actual existing palette color closest to cell mean (preserves exact crispness & brightness)
          let best = pixels[0];
          let bestDist = Infinity;
          for (const px of pixels) {
            const dr = px[0] - mr;
            const dg = px[1] - mg;
            const db = px[2] - mb;
            const d = dr * dr + dg * dg + db * db;
            if (d < bestDist) {
              bestDist = d;
              best = px;
            }
          }
          setPixel(out, dstOx + dx, dstOy + dy, best[0], best[1], best[2], 255);
        }
      }
    }
  }
  return out;
}

/**
 * Samples the dominant non-outline color inside a normalized [x0..x1, y0..y1] region
 * of a tightly cropped OriginalForegroundBitmap.
 */
export function sampleOriginalRegionDominantRgb(
  bmp: OriginalForegroundBitmap | null,
  nx0: number,
  ny0: number,
  nx1: number,
  ny1: number,
  fallback: RGB
): RGB {
  if (!bmp) return fallback;
  const xStart = Math.max(0, Math.floor(nx0 * bmp.width));
  const xEnd = Math.min(bmp.width - 1, Math.ceil(nx1 * bmp.width));
  const yStart = Math.max(0, Math.floor(ny0 * bmp.height));
  const yEnd = Math.min(bmp.height - 1, Math.ceil(ny1 * bmp.height));

  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  for (let y = yStart; y <= yEnd; y++) {
    for (let x = xStart; x <= xEnd; x++) {
      const idx = (y * bmp.width + x) * 4;
      if (bmp.data[idx + 3] === 0) continue;
      const r = bmp.data[idx];
      const g = bmp.data[idx + 1];
      const b = bmp.data[idx + 2];
      // Ignore very dark ink linework when sampling fill colors
      if (r < 55 && g < 55 && b < 55) continue;
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const e = buckets.get(key);
      if (e) {
        e.r += r;
        e.g += g;
        e.b += b;
        e.count++;
      } else {
        buckets.set(key, { r, g, b, count: 1 });
      }
    }
  }

  let best: { r: number; g: number; b: number; count: number } | null = null;
  for (const e of buckets.values()) {
    if (!best || e.count > best.count) best = e;
  }
  if (!best || best.count < 3) return fallback;
  return clampNonBlack(best.r / best.count, best.g / best.count, best.b / best.count);
}

/**
 * Nearest-neighbor upscale helper for crisp 1x/4x preview canvas output.
 */
export function build5x5SeamlessTest(tile: PixelBuffer): PixelBuffer {
  const out = createBuffer(tile.width * 5, tile.height * 5);
  for (let ty = 0; ty < 5; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      blitBuffer(out, tile, tx * tile.width, ty * tile.height);
    }
  }
  return enforceBinaryAlpha(out);
}

// --- Lossless Pure-TS RGBA PNG Encoder (no browser color-space or premultiplied alpha loss) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let s1 = 1;
  let s2 = 0;
  for (let i = 0; i < bytes.length; i++) {
    s1 = (s1 + bytes[i]) % 65521;
    s2 = (s2 + s1) % 65521;
  }
  return ((s2 << 16) | s1) >>> 0;
}

function writeU32BE(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  writeU32BE(out, 0, data.length);
  out[4] = type.charCodeAt(0);
  out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2);
  out[7] = type.charCodeAt(3);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  writeU32BE(out, 8 + data.length, crc);
  return out;
}

export function encodePngBytes(buf: PixelBuffer): Uint8Array {
  const clean = enforceBinaryAlpha(buf);
  const rowBytes = 1 + clean.width * 4;
  const raw = new Uint8Array(rowBytes * clean.height);

  for (let y = 0; y < clean.height; y++) {
    const rowStart = y * rowBytes;
    raw[rowStart] = 0; // filter type None
    const srcStart = y * clean.width * 4;
    raw.set(clean.data.subarray(srcStart, srcStart + clean.width * 4), rowStart + 1);
  }

  // Zlib wrapper with uncompressed DEFLATE blocks (65535 max per block)
  const blocks: Uint8Array[] = [];
  const maxBlock = 65535;
  for (let offset = 0; offset < raw.length || (raw.length === 0 && blocks.length === 0); offset += maxBlock) {
    const slice = raw.subarray(offset, offset + maxBlock);
    const isFinal = offset + maxBlock >= raw.length ? 1 : 0;
    const len = slice.length;
    const nlen = (~len) & 0xffff;
    const blk = new Uint8Array(5 + len);
    blk[0] = isFinal;
    blk[1] = len & 0xff;
    blk[2] = (len >>> 8) & 0xff;
    blk[3] = nlen & 0xff;
    blk[4] = (nlen >>> 8) & 0xff;
    blk.set(slice, 5);
    blocks.push(blk);
    if (raw.length === 0) break;
  }

  const totalDeflate = blocks.reduce((s, b) => s + b.length, 0);
  const zlib = new Uint8Array(2 + totalDeflate + 4);
  zlib[0] = 0x78;
  zlib[1] = 0x01;
  let pos = 2;
  for (const b of blocks) {
    zlib.set(b, pos);
    pos += b.length;
  }
  writeU32BE(zlib, pos, adler32(raw));

  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, clean.width);
  writeU32BE(ihdr, 4, clean.height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', zlib);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(sig.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let p = 0;
  png.set(sig, p); p += sig.length;
  png.set(ihdrChunk, p); p += ihdrChunk.length;
  png.set(idatChunk, p); p += idatChunk.length;
  png.set(iendChunk, p);
  return png;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

export function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return bytesToBase64(bytes);
}

export function bufferToPngDataUrl(buf: PixelBuffer): string {
  return `data:image/png;base64,${bytesToBase64(encodePngBytes(buf))}`;
}

export function readPngDimensionsFromBytes(png: Uint8Array): { width: number; height: number } | null {
  if (png.length < 24) return null;
  if (png[0] !== 137 || png[1] !== 80 || png[2] !== 78 || png[3] !== 71) return null;
  const width = ((png[16] << 24) | (png[17] << 16) | (png[18] << 8) | png[19]) >>> 0;
  const height = ((png[20] << 24) | (png[21] << 16) | (png[22] << 8) | png[23]) >>> 0;
  return { width, height };
}

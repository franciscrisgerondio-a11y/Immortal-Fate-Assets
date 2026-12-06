import {
  RGB,
  PixelBuffer,
  OriginalForegroundBitmap,
  createBuffer,
  setPixel,
  blitBuffer,
  quantizeBuffer,
  enforceBinaryAlpha,
  extractPaletteFromOriginalUrl,
  loadOriginalForeground,
  build5x5SeamlessTest,
  mixRgb,
  inspectBuffer,
  clampNonBlack,
} from './pixelCore';

export const TILE_SIZE = 16;
export const ATLAS_COLS = 16;
export const ATLAS_ROWS = 11; // 16x11 grid, exact multiple of tileSize, 0px margin/spacing

// Godot 3x3 Minimal Peering Bits
export const BIT_N = 1;
export const BIT_NE = 2;
export const BIT_E = 4;
export const BIT_SE = 8;
export const BIT_S = 16;
export const BIT_SW = 32;
export const BIT_W = 64;
export const BIT_NW = 128;

export function normalizeBlobMask(rawMask: number): number {
  const n = (rawMask & BIT_N) !== 0;
  const e = (rawMask & BIT_E) !== 0;
  const s = (rawMask & BIT_S) !== 0;
  const w = (rawMask & BIT_W) !== 0;

  let m = rawMask & (BIT_N | BIT_E | BIT_S | BIT_W);
  if (n && e && (rawMask & BIT_NE)) m |= BIT_NE;
  if (s && e && (rawMask & BIT_SE)) m |= BIT_SE;
  if (s && w && (rawMask & BIT_SW)) m |= BIT_SW;
  if (n && w && (rawMask & BIT_NW)) m |= BIT_NW;
  return m;
}

function generateBlob47Masks(): number[] {
  const set = new Set<number>();
  for (let m = 0; m < 256; m++) {
    set.add(normalizeBlobMask(m));
  }
  return Array.from(set).sort((a, b) => a - b);
}

export const BLOB_47_MASKS: readonly number[] = generateBlob47Masks();

export const MASK_TO_BLOB_INDEX: ReadonlyMap<number, number> = (() => {
  const map = new Map<number, number>();
  BLOB_47_MASKS.forEach((m, idx) => map.set(m, idx));
  return map;
})();

export interface SwordJianPalette {
  groundBase: RGB;
  groundLight: RGB;
  groundMid: RGB;
  groundShade: RGB;

  pathHighlight: RGB;
  pathBase: RGB;
  pathMid: RGB;
  pathShade: RGB;
  pathGrout: RGB;

  shallowFoam: RGB;
  shallowLight: RGB;
  shallowBase: RGB;
  shallowShade: RGB;

  deepHighlight: RGB;
  deepBase: RGB;
  deepMid: RGB;
  deepAbyss: RGB;

  snowHighlight: RGB;
  snowBase: RGB;
  snowShade: RGB;
  cliffLight: RGB;
  cliffBase: RGB;
  cliffDark: RGB;

  reedLight: RGB;
  reedDark: RGB;
  ledgeHighlight: RGB;
  ledgeShadow: RGB;
  extractedSwatches: RGB[];
}

function buildSwordJianPalette(extracted: RGB[]): SwordJianPalette {
  return {
    groundBase: [216, 201, 181],
    groundLight: [227, 215, 198],
    groundMid: [204, 189, 168],
    groundShade: [188, 171, 149],

    pathHighlight: [186, 206, 219],
    pathBase: [158, 179, 195],
    pathMid: [137, 159, 176],
    pathShade: [114, 136, 154],
    pathGrout: [84, 104, 121],

    shallowFoam: [234, 246, 251],
    shallowLight: [184, 221, 237],
    shallowBase: [146, 194, 217],
    shallowShade: [116, 167, 193],

    deepHighlight: [110, 162, 189],
    deepBase: [78, 125, 153],
    deepMid: [60, 102, 129],
    deepAbyss: [45, 79, 103],

    snowHighlight: [243, 248, 251],
    snowBase: [218, 230, 239],
    snowShade: [176, 196, 211],
    cliffLight: [139, 157, 171],
    cliffBase: [105, 124, 140],
    cliffDark: [72, 88, 102],

    reedLight: [146, 157, 124],
    reedDark: [102, 114, 86],
    ledgeHighlight: [174, 159, 138],
    ledgeShadow: [118, 104, 86],
    extractedSwatches: extracted,
  };
}

function tileHash(x: number, y: number, tileSize: number, seed: number): number {
  const wx = ((x % tileSize) + tileSize) % tileSize;
  const wy = ((y % tileSize) + tileSize) % tileSize;
  let h = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) % 1000;
}

/**
 * Samples a micro-detail tone luminance offset [-1..+1] from an extracted original 03_sword_dominion cell
 * wrapped cleanly across periodic tile boundaries.
 */
function sampleOriginalTextureDelta(
  bmp: OriginalForegroundBitmap | null,
  x: number,
  y: number,
  tileSize: number
): number {
  if (!bmp) return 0;
  // Fold coordinates seamlessly via triangle-wave UV so periodic repeats never show seams
  const ux = (x % tileSize) / tileSize;
  const uy = (y % tileSize) / tileSize;
  const tx = ux <= 0.5 ? ux * 2 : (1 - ux) * 2;
  const ty = uy <= 0.5 ? uy * 2 : (1 - uy) * 2;
  const sx = Math.min(bmp.width - 1, Math.max(0, Math.floor((0.12 + tx * 0.76) * bmp.width)));
  const sy = Math.min(bmp.height - 1, Math.max(0, Math.floor((0.12 + ty * 0.76) * bmp.height)));
  const idx = (sy * bmp.width + sx) * 4;
  if (bmp.data[idx + 3] < 128) return 0;
  const luma = (bmp.data[idx] * 0.3 + bmp.data[idx + 1] * 0.59 + bmp.data[idx + 2] * 0.11) / 255;
  return luma - 0.55;
}

function sampleGroundPixel(
  x: number,
  y: number,
  variant: number,
  tileSize: number,
  pal: SwordJianPalette,
  reedTex: OriginalForegroundBitmap | null
): RGB {
  // Identical 1px outer border across all 4 ground variants -> guaranteed 0-seam tiling!
  if (x === 0 || x === tileSize - 1 || y === 0 || y === tileSize - 1) {
    const edgeVal = tileHash(x, y, tileSize, 11);
    return edgeVal < 160 ? pal.groundMid : pal.groundBase;
  }

  const h = tileHash(x, y, tileSize, 100 + variant * 41);
  const ux = x / tileSize;
  const uy = y / tileSize;

  if (variant === 0) {
    if (h < 95) return pal.groundMid;
    if (h < 135) return pal.groundLight;
    if (h === 777 || h === 333) return pal.groundShade;
    return pal.groundBase;
  }

  if (variant === 1) {
    // Cluster of smooth highland pebbles + warm mineral shadow
    const p1 = Math.hypot(ux - 0.34, uy - 0.38);
    const p2 = Math.hypot(ux - 0.68, uy - 0.64);
    const p3 = Math.hypot(ux - 0.56, uy - 0.28);
    if (p1 < 0.085 || p2 < 0.075) {
      return uy < 0.38 || uy < 0.64 ? pal.groundLight : pal.groundShade;
    }
    if (p3 < 0.05) return pal.groundShade;
    if (h < 110) return pal.groundMid;
    return pal.groundBase;
  }

  if (variant === 2) {
    // Wind-swept frost & sand ripple strata
    const ripple = Math.sin((ux * 2 + uy) * Math.PI * 2);
    if (ripple > 0.52 || h < 120) return pal.groundLight;
    if (ripple < -0.58 || h < 220) return pal.groundMid;
    return pal.groundBase;
  }

  // Variant 3: Sparse highland reed tuft anchored directly from 03_sword_dominion reed feel
  const texDelta = sampleOriginalTextureDelta(reedTex, x, y, tileSize);
  const cx = tileSize / 2;
  const cy = tileSize * 0.62;
  const dx = x - cx;
  const dy = cy - y;
  if (dy >= 0 && dy <= tileSize * 0.38) {
    const blade1 = Math.abs(dx + dy * 0.35 - 1) <= 0.65 && dy <= tileSize * 0.34;
    const blade2 = Math.abs(dx - dy * 0.28 + 1) <= 0.65 && dy <= tileSize * 0.36;
    const blade3 = Math.abs(dx * 0.9 - dy * 0.55 - 2) <= 0.55 && dy <= tileSize * 0.28;
    if (blade1 || blade2 || blade3) {
      return dy < tileSize * 0.14 ? pal.reedDark : pal.reedLight;
    }
  }
  if (texDelta < -0.18 && Math.abs(dx) < tileSize * 0.22 && Math.abs(dy) < tileSize * 0.22) {
    return pal.groundShade;
  }
  if (h < 95) return pal.groundMid;
  return pal.groundBase;
}

function samplePathPixel(
  x: number,
  y: number,
  variant: number,
  tileSize: number,
  pal: SwordJianPalette,
  slateTex: OriginalForegroundBitmap | null
): RGB {
  // Rich staggered cut-slate masonry mirroring 03_sword_dominion row 0 col 0
  const half = tileSize / 2;
  const quarter = tileSize / 4;
  const rowBand = Math.floor(y / half);
  const localY = y % half;
  const colShift = rowBand === 0 ? 0 : quarter * 2;
  const shiftedX = (x + colShift) % tileSize;
  const localX = shiftedX % half;

  const isHorizSeam = localY === 0;
  const isVertSeam = localX === 0;

  // Chipped natural stone seam breaks at 32px
  const seamChip =
    tileSize >= 32 &&
    ((localY === 1 && (shiftedX === 5 || shiftedX === 21)) ||
      (localX === 1 && (y === 4 || y === 22)));

  if (isHorizSeam || isVertSeam || seamChip) {
    return pal.pathGrout;
  }

  // Beveled top & left highlight edges
  if (localY === 1 || localX === 1) {
    return tileHash(x, y, tileSize, 31) < 160 ? pal.pathBase : pal.pathHighlight;
  }

  // Shaded bottom & right stone face bevels
  if (localY === half - 1 || localX === half - 1) {
    return pal.pathShade;
  }

  // Internal diagonal micro-cracks & weathered mineral variation from 03_sword_dominion slate
  const texDelta = sampleOriginalTextureDelta(slateTex, x, y, tileSize);
  const h = tileHash(x, y, tileSize, variant === 0 ? 501 : 709);

  if (tileSize >= 32) {
    // Crisp hairpin slate fractures
    const crackA = rowBand === 0 && shiftedX >= 4 && shiftedX <= 9 && localY === Math.floor((shiftedX - 4) / 2) + 4;
    const crackB =
      variant === 1 && rowBand === 1 && shiftedX >= 18 && shiftedX <= 25 && localY === 11 - Math.floor((shiftedX - 18) / 2);
    if (crackA || crackB) return pal.pathGrout;
  }

  if (texDelta < -0.14 || h < 120) return pal.pathMid;
  if (texDelta > 0.14 || (variant === 1 && h > 890)) return pal.pathHighlight;
  if (variant === 1 && h > 760 && h <= 820) return pal.pathShade;
  return pal.pathBase;
}

function sampleShallowWaterPixel(
  x: number,
  y: number,
  frame: number,
  tileSize: number,
  pal: SwordJianPalette
): RGB {
  const shift = Math.round((frame * tileSize) / 4);
  const sx = (x + shift) % tileSize;
  const sy = (y + Math.round((frame * tileSize) / 8)) % tileSize;

  // Periodic braided glacier ripples
  const u = (sx / tileSize) * Math.PI * 2;
  const v = (sy / tileSize) * Math.PI * 2;
  const waveA = Math.sin(u + v * 2);
  const waveB = Math.cos(u * 2 - v);
  const crest = waveA * 0.65 + waveB * 0.35;

  if (crest > 0.72) return pal.shallowFoam;
  if (crest > 0.34) return pal.shallowLight;
  if (crest < -0.42) return pal.shallowShade;
  return pal.shallowBase;
}

function sampleDeepWaterPixel(
  x: number,
  y: number,
  frame: number,
  tileSize: number,
  pal: SwordJianPalette
): RGB {
  const shift = Math.round((frame * tileSize) / 4);
  const sx = (x + shift) % tileSize;
  const sy = y;

  const u = (sx / tileSize) * Math.PI * 2;
  const v = (sy / tileSize) * Math.PI * 2;
  const current = Math.sin(u + v * 2) * 0.7 + Math.sin(u * 3 + v) * 0.3;

  if (current > 0.74 && (sx + sy) % 3 !== 0) return pal.deepHighlight;
  if (current < -0.48) return pal.deepAbyss;
  if (current < 0.05) return pal.deepMid;
  return pal.deepBase;
}

function sampleCliffFacePixel(
  x: number,
  y: number,
  tileSize: number,
  pal: SwordJianPalette,
  cliffTex: OriginalForegroundBitmap | null
): RGB {
  const ux = x / tileSize;
  const uy = y / tileSize;

  // Undulating snowcap overhang at the crest mirroring 03_sword_dominion cell (0,1)
  const snowDepth = 0.17 + 0.07 * Math.sin(ux * Math.PI * 2) + 0.03 * Math.cos(ux * Math.PI * 4);
  if (uy < snowDepth * 0.55) return pal.snowHighlight;
  if (uy < snowDepth) return pal.snowBase;
  if (uy < snowDepth + 0.07) return pal.snowShade;
  if (uy < snowDepth + 0.13) return pal.cliffDark; // Deep overhang shadow

  // Stratified vertical rock facets & fractures
  const facet = Math.sin(ux * Math.PI * 4 + uy * 1.4);
  const texDelta = sampleOriginalTextureDelta(cliffTex, x, y, tileSize);
  const fissure =
    (Math.abs(((ux * 4) % 1) - 0.52) < 0.06 && uy > 0.32 && uy < 0.85) ||
    (Math.abs(((ux * 2 + 0.25) % 1) - 0.5) < 0.05 && uy > 0.55);

  if (fissure || uy > 0.88) return pal.cliffDark;
  if (facet > 0.45 || texDelta > 0.14) return pal.cliffLight;
  if (facet < -0.45 || texDelta < -0.14) return pal.cliffDark;
  return pal.cliffBase;
}

function makeTile(tileSize: number, paintFn: (x: number, y: number) => RGB): PixelBuffer {
  const tile = createBuffer(tileSize, tileSize);
  for (let y = 0; y < tileSize; y++) {
    for (let x = 0; x < tileSize; x++) {
      const [r, g, b] = paintFn(x, y);
      setPixel(tile, x, y, r, g, b, 255);
    }
  }
  return tile;
}

function makeLedgeTile(
  dir: 'down' | 'left' | 'right' | 'up',
  tileSize: number,
  pal: SwordJianPalette,
  reedTex: OriginalForegroundBitmap | null
): PixelBuffer {
  const lo = Math.round(tileSize * 0.36);
  const hi = Math.round(tileSize * 0.64);
  return makeTile(tileSize, (x, y) => {
    const base = sampleGroundPixel(x, y, 0, tileSize, pal, reedTex);
    const notch = (t: number) => t % Math.max(4, Math.round(tileSize / 4)) === 0;
    if (dir === 'down') {
      if (y === lo) return pal.ledgeHighlight;
      if (y > lo && y < hi) return notch(x) ? pal.cliffDark : pal.ledgeShadow;
      if (y === hi) return pal.cliffDark;
    } else if (dir === 'up') {
      if (y === lo) return pal.cliffDark;
      if (y > lo && y < hi) return notch(x) ? pal.cliffDark : pal.ledgeShadow;
      if (y === hi) return pal.ledgeHighlight;
    } else if (dir === 'left') {
      if (x === lo) return pal.cliffDark;
      if (x > lo && x < hi) return notch(y) ? pal.cliffDark : pal.ledgeShadow;
      if (x === hi) return pal.ledgeHighlight;
    } else {
      if (x === lo) return pal.ledgeHighlight;
      if (x > lo && x < hi) return notch(y) ? pal.cliffDark : pal.ledgeShadow;
      if (x === hi) return pal.cliffDark;
    }
    return base;
  });
}

function computeBlobDistance(
  x: number,
  y: number,
  mask: number,
  tileSize: number,
  borderWidth: number
): number {
  const maxCoord = tileSize - 1;
  const cornerRad = Math.max(2, Math.round(tileSize / 7));
  const hasN = (mask & BIT_N) !== 0;
  const hasE = (mask & BIT_E) !== 0;
  const hasS = (mask & BIT_S) !== 0;
  const hasW = (mask & BIT_W) !== 0;
  const hasNE = (mask & BIT_NE) !== 0;
  const hasSE = (mask & BIT_SE) !== 0;
  const hasSW = (mask & BIT_SW) !== 0;
  const hasNW = (mask & BIT_NW) !== 0;

  let dMin = 999;

  if (!hasN) dMin = Math.min(dMin, y - borderWidth);
  if (!hasS) dMin = Math.min(dMin, maxCoord - borderWidth - y);
  if (!hasW) dMin = Math.min(dMin, x - borderWidth);
  if (!hasE) dMin = Math.min(dMin, maxCoord - borderWidth - x);

  if (!hasN && !hasW && x < borderWidth + cornerRad && y < borderWidth + cornerRad) {
    const cx = borderWidth + cornerRad - x;
    const cy = borderWidth + cornerRad - y;
    if (cx + cy > cornerRad) dMin = Math.min(dMin, cornerRad - (cx + cy));
  }
  if (!hasN && !hasE && x > maxCoord - borderWidth - cornerRad && y < borderWidth + cornerRad) {
    const cx = x - (maxCoord - borderWidth - cornerRad);
    const cy = borderWidth + cornerRad - y;
    if (cx + cy > cornerRad) dMin = Math.min(dMin, cornerRad - (cx + cy));
  }
  if (!hasS && !hasW && x < borderWidth + cornerRad && y > maxCoord - borderWidth - cornerRad) {
    const cx = borderWidth + cornerRad - x;
    const cy = y - (maxCoord - borderWidth - cornerRad);
    if (cx + cy > cornerRad) dMin = Math.min(dMin, cornerRad - (cx + cy));
  }
  if (!hasS && !hasE && x > maxCoord - borderWidth - cornerRad && y > maxCoord - borderWidth - cornerRad) {
    const cx = x - (maxCoord - borderWidth - cornerRad);
    const cy = y - (maxCoord - borderWidth - cornerRad);
    if (cx + cy > cornerRad) dMin = Math.min(dMin, cornerRad - (cx + cy));
  }

  if (hasN && hasW && !hasNW) {
    const d = Math.max(x - borderWidth, y - borderWidth);
    dMin = Math.min(dMin, d);
  }
  if (hasN && hasE && !hasNE) {
    const d = Math.max(maxCoord - borderWidth - x, y - borderWidth);
    dMin = Math.min(dMin, d);
  }
  if (hasS && hasW && !hasSW) {
    const d = Math.max(x - borderWidth, maxCoord - borderWidth - y);
    dMin = Math.min(dMin, d);
  }
  if (hasS && hasE && !hasSE) {
    const d = Math.max(maxCoord - borderWidth - x, maxCoord - borderWidth - y);
    dMin = Math.min(dMin, d);
  }

  return dMin;
}

function makeBlobTile(
  kind: 'ground_to_water' | 'ground_to_path' | 'ground_to_cliff',
  mask: number,
  tileSize: number,
  pal: SwordJianPalette,
  slateTex: OriginalForegroundBitmap | null,
  reedTex: OriginalForegroundBitmap | null
): PixelBuffer {
  const border =
    tileSize === 32
      ? kind === 'ground_to_path'
        ? 4
        : 6
      : kind === 'ground_to_path'
      ? 2
      : 3;

  return makeTile(tileSize, (x, y) => {
    const d = computeBlobDistance(x, y, mask, tileSize, border);
    if (d < 0) {
      if (kind === 'ground_to_cliff' && d >= (tileSize >= 32 ? -2 : -1)) {
        return pal.groundShade;
      }
      if (kind === 'ground_to_water' && d === -1 && (x + y) % 3 === 0) {
        return pal.groundShade;
      }
      return sampleGroundPixel(x, y, 0, tileSize, pal, reedTex);
    }

    if (kind === 'ground_to_water') {
      if (d === 0) return pal.snowBase;
      if (d <= (tileSize >= 32 ? 2 : 1)) return pal.shallowFoam;
      return sampleShallowWaterPixel(x, y, 0, tileSize, pal);
    }

    if (kind === 'ground_to_path') {
      if (d === 0) return pal.pathGrout;
      if (d <= (tileSize >= 32 ? 2 : 1)) return pal.pathHighlight;
      return samplePathPixel(x, y, 0, tileSize, pal, slateTex);
    }

    // ground_to_cliff: raised snow-capped slate cliff edge
    const hasS = (mask & BIT_S) !== 0;
    const southEdgeBand = tileSize >= 32 ? 4 : 2;
    if (d === 0) return pal.cliffDark;
    if (!hasS && d <= southEdgeBand && y >= tileSize * 0.65) {
      return d % 2 === 0 ? pal.cliffBase : pal.cliffDark;
    }
    if (d <= (tileSize >= 32 ? 2 : 1)) return pal.snowHighlight;
    if (d <= (tileSize >= 32 ? 4 : 2)) return pal.snowBase;
    return clampNonBlack(
      ...mixRgb(pal.snowBase, pal.snowShade, (x + y) % 3 === 0 ? 0.5 : 0.1)
    );
  });
}

export interface TileCoord {
  x: number;
  y: number;
}

export interface AutotileEntry {
  index: number;
  mask: number;
  atlasCol: number;
  atlasRow: number;
}

export interface ConvertedTilesetResult {
  id: string;
  biome: string;
  sourcePath: string;
  tileSize: 16 | 32;
  atlas: PixelBuffer;
  palette: RGB[];
  paletteHex: string[];
  extractedFromOriginal: RGB[];
  seamTests: Array<{
    id: string;
    label: string;
    tile: PixelBuffer;
    test5x5: PixelBuffer;
  }>;
  autotiles: {
    ground_to_water: AutotileEntry[];
    ground_to_path: AutotileEntry[];
    ground_to_cliff: AutotileEntry[];
  };
  namedTiles: Record<string, TileCoord>;
  tresContent: string;
}

function buildGodotTileSetTres(
  tileSize: 16 | 32,
  autotiles: ConvertedTilesetResult['autotiles']
): string {
  const half = tileSize / 2;
  const poly = `PackedVector2Array(-${half}, -${half}, ${half}, -${half}, ${half}, ${half}, -${half}, ${half})`;

  const lines: string[] = [];
  lines.push('[gd_resource type="TileSet" load_steps=3 format=3]');
  lines.push('');
  lines.push(
    '[ext_resource type="Texture2D" path="res://assets/tilesets/sword_jian/sword_jian_atlas.png" id="1_atlas"]'
  );
  lines.push('');
  lines.push('[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_sword_jian"]');
  lines.push('texture = ExtResource("1_atlas")');
  lines.push('margins = Vector2i(0, 0)');
  lines.push('separation = Vector2i(0, 0)');
  lines.push(`texture_region_size = Vector2i(${tileSize}, ${tileSize})`);

  const coreSpecs: Array<{
    col: number;
    row: number;
    walkable: boolean;
    waterDepth: number;
    ledgeDir: string;
    footstep: string;
    encounter: string;
    blocked?: boolean;
  }> = [
    { col: 0, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'snow_gravel', encounter: 'sword_dominion_low' },
    { col: 1, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'snow_gravel', encounter: 'sword_dominion_low' },
    { col: 2, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'snow_gravel', encounter: 'sword_dominion_low' },
    { col: 3, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'grass_reed', encounter: 'sword_dominion_mid' },
    { col: 4, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'stone', encounter: 'none' },
    { col: 5, row: 0, walkable: true, waterDepth: 0, ledgeDir: '', footstep: 'stone', encounter: 'none' },
    { col: 6, row: 0, walkable: false, waterDepth: 0, ledgeDir: '', footstep: 'rock', encounter: 'none', blocked: true },
    { col: 7, row: 0, walkable: false, waterDepth: 0, ledgeDir: 'down', footstep: 'snow_gravel', encounter: 'none', blocked: true },
    { col: 8, row: 0, walkable: false, waterDepth: 0, ledgeDir: 'left', footstep: 'snow_gravel', encounter: 'none', blocked: true },
    { col: 9, row: 0, walkable: false, waterDepth: 0, ledgeDir: 'right', footstep: 'snow_gravel', encounter: 'none', blocked: true },
    { col: 10, row: 0, walkable: false, waterDepth: 0, ledgeDir: 'up', footstep: 'snow_gravel', encounter: 'none', blocked: true },
  ];

  for (const t of coreSpecs) {
    const id = `${t.col}:${t.row}`;
    lines.push(`${id}/0 = 0`);
    if (t.blocked) {
      lines.push(`${id}/0/physics_layer_0/polygon_0/points = ${poly}`);
    }
    lines.push(`${id}/0/custom_data_0 = ${t.walkable}`);
    lines.push(`${id}/0/custom_data_1 = ${t.waterDepth}`);
    lines.push(`${id}/0/custom_data_2 = "${t.ledgeDir}"`);
    lines.push(`${id}/0/custom_data_3 = "${t.footstep}"`);
    lines.push(`${id}/0/custom_data_4 = "${t.encounter}"`);
  }

  const animWaters = [
    { col: 0, row: 1, depth: 1 },
    { col: 4, row: 1, depth: 2 },
  ];
  for (const w of animWaters) {
    const id = `${w.col}:${w.row}`;
    lines.push(`${id}/animation_columns = 4`);
    lines.push(`${id}/animation_speed = 4.0`);
    lines.push(`${id}/animation_frames_count = 4`);
    lines.push(`${id}/animation_frame_0/duration = 1.0`);
    lines.push(`${id}/animation_frame_1/duration = 1.0`);
    lines.push(`${id}/animation_frame_2/duration = 1.0`);
    lines.push(`${id}/animation_frame_3/duration = 1.0`);
    lines.push(`${id}/0 = 0`);
    lines.push(`${id}/0/physics_layer_0/polygon_0/points = ${poly}`);
    lines.push(`${id}/0/custom_data_0 = false`);
    lines.push(`${id}/0/custom_data_1 = ${w.depth}`);
    lines.push(`${id}/0/custom_data_2 = ""`);
    lines.push(`${id}/0/custom_data_3 = "water"`);
    lines.push(`${id}/0/custom_data_4 = "none"`);
  }

  const emitAutotileSet = (
    entries: AutotileEntry[],
    terrainId: number,
    walkable: boolean,
    waterDepth: number,
    footstep: string,
    blocked: boolean
  ) => {
    for (const e of entries) {
      const id = `${e.atlasCol}:${e.atlasRow}`;
      lines.push(`${id}/0 = 0`);
      lines.push(`${id}/0/terrain_set = 0`);
      lines.push(`${id}/0/terrain = ${terrainId}`);
      lines.push(`${id}/0/terrains_peering_bit/top_side = ${(e.mask & BIT_N) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/top_right_corner = ${(e.mask & BIT_NE) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/right_side = ${(e.mask & BIT_E) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/bottom_right_corner = ${(e.mask & BIT_SE) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/bottom_side = ${(e.mask & BIT_S) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/bottom_left_corner = ${(e.mask & BIT_SW) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/left_side = ${(e.mask & BIT_W) ? terrainId : 0}`);
      lines.push(`${id}/0/terrains_peering_bit/top_left_corner = ${(e.mask & BIT_NW) ? terrainId : 0}`);
      if (blocked) {
        lines.push(`${id}/0/physics_layer_0/polygon_0/points = ${poly}`);
      }
      lines.push(`${id}/0/custom_data_0 = ${walkable}`);
      lines.push(`${id}/0/custom_data_1 = ${waterDepth}`);
      lines.push(`${id}/0/custom_data_2 = ""`);
      lines.push(`${id}/0/custom_data_3 = "${footstep}"`);
      lines.push(`${id}/0/custom_data_4 = "none"`);
    }
  };

  emitAutotileSet(autotiles.ground_to_water, 1, false, 1, 'water', true);
  emitAutotileSet(autotiles.ground_to_path, 2, true, 0, 'stone', false);
  emitAutotileSet(autotiles.ground_to_cliff, 3, false, 0, 'rock', true);

  lines.push('');
  lines.push('[resource]');
  lines.push(`tile_size = Vector2i(${tileSize}, ${tileSize})`);
  lines.push('physics_layer_0/collision_layer = 1');
  lines.push('physics_layer_0/collision_mask = 1');
  lines.push('terrain_set_0/mode = 0');
  lines.push('terrain_set_0/terrain_0/name = "ground"');
  lines.push('terrain_set_0/terrain_0/color = Color(0.847, 0.788, 0.71, 1)');
  lines.push('terrain_set_0/terrain_1/name = "water"');
  lines.push('terrain_set_0/terrain_1/color = Color(0.306, 0.49, 0.6, 1)');
  lines.push('terrain_set_0/terrain_2/name = "path"');
  lines.push('terrain_set_0/terrain_2/color = Color(0.62, 0.702, 0.765, 1)');
  lines.push('terrain_set_0/terrain_3/name = "cliff"');
  lines.push('terrain_set_0/terrain_3/color = Color(0.42, 0.494, 0.557, 1)');
  lines.push('custom_data_layer_0/name = "walkable"');
  lines.push('custom_data_layer_0/type = 1');
  lines.push('custom_data_layer_1/name = "water_depth"');
  lines.push('custom_data_layer_1/type = 2');
  lines.push('custom_data_layer_2/name = "ledge_dir"');
  lines.push('custom_data_layer_2/type = 4');
  lines.push('custom_data_layer_3/name = "footstep"');
  lines.push('custom_data_layer_3/type = 4');
  lines.push('custom_data_layer_4/name = "encounter"');
  lines.push('custom_data_layer_4/type = 4');
  lines.push('sources/0 = SubResource("TileSetAtlasSource_sword_jian")');
  lines.push('');

  return lines.join('\n');
}

export async function convertSwordJianTileset(
  tileSize: 16 | 32 = 32
): Promise<ConvertedTilesetResult> {
  const sourcePath = 'assets/03_tilesets/dominions/03_sword_dominion.jpg';
  const origUrl = `/api/original?path=${encodeURIComponent(sourcePath)}`;

  const [extracted, slateTex, cliffTex, reedTex] = await Promise.all([
    extractPaletteFromOriginalUrl(origUrl, 24),
    loadOriginalForeground(origUrl, {
      crop: { x0: 0.015, y0: 0.015, x1: 0.235, y1: 0.235 },
      maxDim: 192,
      stripWhiteBg: false,
    }),
    loadOriginalForeground(origUrl, {
      crop: { x0: 0.765, y0: 0.015, x1: 0.985, y1: 0.235 },
      maxDim: 192,
      stripWhiteBg: false,
    }),
    loadOriginalForeground(origUrl, {
      crop: { x0: 0.76, y0: 0.26, x1: 0.99, y1: 0.49 },
      maxDim: 192,
      stripWhiteBg: false,
    }),
  ]);

  const pal = buildSwordJianPalette(extracted);
  const atlas = createBuffer(ATLAS_COLS * tileSize, ATLAS_ROWS * tileSize);

  const ground0 = makeTile(tileSize, (x, y) => sampleGroundPixel(x, y, 0, tileSize, pal, reedTex));
  const ground1 = makeTile(tileSize, (x, y) => sampleGroundPixel(x, y, 1, tileSize, pal, reedTex));
  const ground2 = makeTile(tileSize, (x, y) => sampleGroundPixel(x, y, 2, tileSize, pal, reedTex));
  const ground3 = makeTile(tileSize, (x, y) => sampleGroundPixel(x, y, 3, tileSize, pal, reedTex));
  const path0 = makeTile(tileSize, (x, y) => samplePathPixel(x, y, 0, tileSize, pal, slateTex));
  const path1 = makeTile(tileSize, (x, y) => samplePathPixel(x, y, 1, tileSize, pal, slateTex));
  const cliffFace = makeTile(tileSize, (x, y) => sampleCliffFacePixel(x, y, tileSize, pal, cliffTex));
  const ledgeDown = makeLedgeTile('down', tileSize, pal, reedTex);
  const ledgeLeft = makeLedgeTile('left', tileSize, pal, reedTex);
  const ledgeRight = makeLedgeTile('right', tileSize, pal, reedTex);
  const ledgeUp = makeLedgeTile('up', tileSize, pal, reedTex);

  const place = (tile: PixelBuffer, col: number, row: number) => {
    blitBuffer(atlas, tile, col * tileSize, row * tileSize);
  };

  place(ground0, 0, 0);
  place(ground1, 1, 0);
  place(ground2, 2, 0);
  place(ground3, 3, 0);
  place(path0, 4, 0);
  place(path1, 5, 0);
  place(cliffFace, 6, 0);
  place(ledgeDown, 7, 0);
  place(ledgeLeft, 8, 0);
  place(ledgeRight, 9, 0);
  place(ledgeUp, 10, 0);

  const shallow0 = makeTile(tileSize, (x, y) => sampleShallowWaterPixel(x, y, 0, tileSize, pal));
  const deep0 = makeTile(tileSize, (x, y) => sampleDeepWaterPixel(x, y, 0, tileSize, pal));
  for (let f = 0; f < 4; f++) {
    place(makeTile(tileSize, (x, y) => sampleShallowWaterPixel(x, y, f, tileSize, pal)), f, 1);
    place(makeTile(tileSize, (x, y) => sampleDeepWaterPixel(x, y, f, tileSize, pal)), 4 + f, 1);
  }

  const buildAutotileGroup = (
    kind: 'ground_to_water' | 'ground_to_path' | 'ground_to_cliff',
    startRow: number
  ): AutotileEntry[] => {
    const entries: AutotileEntry[] = [];
    BLOB_47_MASKS.forEach((mask, idx) => {
      const col = idx % ATLAS_COLS;
      const row = startRow + Math.floor(idx / ATLAS_COLS);
      const tile = makeBlobTile(kind, mask, tileSize, pal, slateTex, reedTex);
      place(tile, col, row);
      entries.push({ index: idx, mask, atlasCol: col, atlasRow: row });
    });
    return entries;
  };

  const autotiles = {
    ground_to_water: buildAutotileGroup('ground_to_water', 2),
    ground_to_path: buildAutotileGroup('ground_to_path', 5),
    ground_to_cliff: buildAutotileGroup('ground_to_cliff', 8),
  };

  const finalAtlas = quantizeBuffer(enforceBinaryAlpha(atlas), 32);
  const info = inspectBuffer(finalAtlas);

  const groundMix5x5 = createBuffer(tileSize * 5, tileSize * 5);
  const variants = [ground0, ground1, ground2, ground3];
  for (let ty = 0; ty < 5; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      const v = variants[(tx * 3 + ty * 2) % 4];
      blitBuffer(groundMix5x5, v, tx * tileSize, ty * tileSize);
    }
  }

  const seamTests = [
    { id: 'ground_0', label: `Highland Ground (${tileSize}px Base)`, tile: ground0, test5x5: build5x5SeamlessTest(ground0) },
    { id: 'ground_variants', label: 'Ground Variants (0..3 Mixed)', tile: ground1, test5x5: enforceBinaryAlpha(groundMix5x5) },
    { id: 'path_0', label: 'Ice Slate Paver', tile: path0, test5x5: build5x5SeamlessTest(path0) },
    { id: 'shallow_water', label: 'Shallow Glacier Water (F0)', tile: shallow0, test5x5: build5x5SeamlessTest(shallow0) },
    { id: 'deep_water', label: 'Deep Glacier Water (F0)', tile: deep0, test5x5: build5x5SeamlessTest(deep0) },
    { id: 'cliff_face', label: 'Snow-Capped Slate Cliff', tile: cliffFace, test5x5: build5x5SeamlessTest(cliffFace) },
  ];

  const tresContent = buildGodotTileSetTres(tileSize, autotiles);

  return {
    id: 'sword_jian',
    biome: 'Sword Jian Dominion',
    sourcePath,
    tileSize,
    atlas: finalAtlas,
    palette: info.hexPalette.map((h) => [
      parseInt(h.slice(1, 3), 16),
      parseInt(h.slice(3, 5), 16),
      parseInt(h.slice(5, 7), 16),
    ]),
    paletteHex: info.hexPalette,
    extractedFromOriginal: extracted,
    seamTests,
    autotiles,
    namedTiles: {
      ground_0: { x: 0, y: 0 },
      ground_1: { x: 1, y: 0 },
      ground_2: { x: 2, y: 0 },
      ground_3: { x: 3, y: 0 },
      path_0: { x: 4, y: 0 },
      path_1: { x: 5, y: 0 },
      cliff_face: { x: 6, y: 0 },
      ledge_down: { x: 7, y: 0 },
      ledge_left: { x: 8, y: 0 },
      ledge_right: { x: 9, y: 0 },
      ledge_up: { x: 10, y: 0 },
      shallow_water_f0: { x: 0, y: 1 },
      deep_water_f0: { x: 4, y: 1 },
    },
    tresContent,
  };
}

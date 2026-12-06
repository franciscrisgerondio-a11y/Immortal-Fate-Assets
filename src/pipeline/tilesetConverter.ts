import {
  RGB,
  PixelBuffer,
  createBuffer,
  setPixel,
  blitBuffer,
  quantizeBuffer,
  enforceBinaryAlpha,
  build5x5SeamlessTest,
  extractPaletteFromOriginalUrl,
  mixRgb,
  inspectBuffer,
} from './pixelCore';

export const TILE_SIZE = 16;
export const ATLAS_COLS = 16;
export const ATLAS_ROWS = 11; // 256 x 176 px, exact multiples of 16, 0px margin/spacing

// 8-neighbor bit flags for 3x3 minimal (47-tile) blob autotile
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

  let m = 0;
  if (n) m |= BIT_N;
  if (e) m |= BIT_E;
  if (s) m |= BIT_S;
  if (w) m |= BIT_W;
  if (n && e && (rawMask & BIT_NE) !== 0) m |= BIT_NE;
  if (s && e && (rawMask & BIT_SE) !== 0) m |= BIT_SE;
  if (s && w && (rawMask & BIT_SW) !== 0) m |= BIT_SW;
  if (n && w && (rawMask & BIT_NW) !== 0) m |= BIT_NW;
  return m;
}

/**
 * Generates the exact 47 canonical 3x3 minimal blob masks in deterministic ascending order.
 */
export const BLOB_47_MASKS: readonly number[] = (() => {
  const seen = new Set<number>();
  for (let raw = 0; raw < 256; raw++) {
    seen.add(normalizeBlobMask(raw));
  }
  return Array.from(seen).sort((a, b) => a - b);
})();

export const MASK_TO_BLOB_INDEX: ReadonlyMap<number, number> = (() => {
  const map = new Map<number, number>();
  BLOB_47_MASKS.forEach((m, idx) => map.set(m, idx));
  return map;
})();

export interface SwordJianPalette {
  // Quiet highland cream-sand ground (4)
  groundBase: RGB;
  groundLight: RGB;
  groundMid: RGB;
  groundShade: RGB;
  // Ice-blue cut slate path (5)
  pathHighlight: RGB;
  pathBase: RGB;
  pathMid: RGB;
  pathShade: RGB;
  pathGrout: RGB;
  // Glacier shallow water (4)
  shallowFoam: RGB;
  shallowLight: RGB;
  shallowBase: RGB;
  shallowShade: RGB;
  // Deep azure water (4)
  deepHighlight: RGB;
  deepBase: RGB;
  deepMid: RGB;
  deepAbyss: RGB;
  // Snow & slate cliff / ledge (6)
  snowHighlight: RGB;
  snowBase: RGB;
  snowShade: RGB;
  cliffLight: RGB;
  cliffBase: RGB;
  cliffDark: RGB;
  // Jade / crystal / reed subtle accents (4)
  reedLight: RGB;
  reedDark: RGB;
  ledgeHighlight: RGB;
  ledgeShadow: RGB;
  extractedSwatches: RGB[];
}

function buildSwordJianPalette(extracted: RGB[]): SwordJianPalette {
  // Grounded directly in 03_sword_dominion.jpg tones (capped well within 32 atlas colors)
  return {
    groundBase: [216, 201, 181],   // #D8C9B5 quiet highland sand-cream
    groundLight: [226, 214, 197],  // #E2D6C5 subtle warm highlight
    groundMid: [206, 191, 171],    // #CEBFAB subtle grain
    groundShade: [192, 176, 155],  // #C0B09B pebble / edge dust

    pathHighlight: [184, 204, 217], // #B8CCD9 slate bevel highlight
    pathBase: [158, 179, 195],      // #9EB3C3 cut ice-blue slate
    pathMid: [138, 160, 177],       // #8AA0B1 weathered stone
    pathShade: [116, 138, 156],     // #748A9C shaded flagstone
    pathGrout: [88, 108, 125],      // #586C7D recessed mortar

    shallowFoam: [232, 245, 250],   // #E8F5FA glacier foam
    shallowLight: [182, 219, 235],  // #B6DBEB sunlit shallows
    shallowBase: [148, 195, 217],   // #94C3D9 shallow ice water
    shallowShade: [118, 169, 194],  // #76A9C2 shallow ripple

    deepHighlight: [110, 162, 189], // #6EA2BD deep crest
    deepBase: [78, 125, 153],       // #4E7D99 glacier deep water
    deepMid: [62, 104, 131],        // #3E6883 mid depth
    deepAbyss: [47, 81, 105],       // #2F5169 deep basin

    snowHighlight: [242, 247, 250], // #F2F7FA snow cap
    snowBase: [218, 230, 239],      // #DAE6EF cool snow
    snowShade: [179, 198, 212],     // #B3C6D4 snow shadow
    cliffLight: [139, 157, 171],    // #8B9DAB slate cliff highlight
    cliffBase: [107, 126, 142],     // #6B7E8E rock face
    cliffDark: [74, 90, 104],       // #4A5A68 cliff crevice

    reedLight: [144, 154, 126],     // #909A7E muted reed tip
    reedDark: [108, 118, 94],       // #6C765E muted reed base
    ledgeHighlight: [171, 156, 136],// #AB9C88 ledge top bevel
    ledgeShadow: [122, 108, 90],    // #7A6C5A ledge drop face
    extractedSwatches: extracted,
  };
}

// Deterministic integer hash for seamless tiling coordinates (wraps mod 16)
function tileHash(x: number, y: number, seed: number): number {
  const wx = ((x % 16) + 16) % 16;
  const wy = ((y % 16) + 16) % 16;
  let h = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) % 1000;
}

function sampleGroundPixel(x: number, y: number, variant: number, pal: SwordJianPalette): RGB {
  // Identical 1px outer border (x===0 || x===15 || y===0 || y===15) across all 4 variants -> zero seams!
  if (x === 0 || x === 15 || y === 0 || y === 15) {
    const edgeVal = tileHash(x, y, 11);
    return edgeVal < 140 ? pal.groundMid : pal.groundBase;
  }

  const h = tileHash(x, y, 100 + variant * 37);
  if (variant === 0) {
    // Base quiet ground
    if (h < 70) return pal.groundMid;
    if (h < 105) return pal.groundLight;
    return pal.groundBase;
  }
  if (variant === 1) {
    // Subtle pebble speckles inside interior
    if ((x === 5 && y === 6) || (x === 11 && y === 10)) return pal.groundShade;
    if ((x === 6 && y === 5) || (x === 10 && y === 10)) return pal.groundLight;
    if (h < 90) return pal.groundMid;
    return pal.groundBase;
  }
  if (variant === 2) {
    // Soft frost/earth drift
    if (h < 130) return pal.groundLight;
    if (h < 210) return pal.groundMid;
    return pal.groundBase;
  }
  // Variant 3: tiny mountain tuft (very low contrast so characters still pop)
  if ((x === 7 && (y === 8 || y === 9)) || (x === 9 && (y === 7 || y === 8))) {
    return pal.reedLight;
  }
  if (x === 8 && y === 9) return pal.reedDark;
  if (h < 90) return pal.groundMid;
  return pal.groundBase;
}

function samplePathPixel(x: number, y: number, variant: number, pal: SwordJianPalette): RGB {
  // Seamless 16x16 staggered stone pavers matching 03_sword_dominion.jpg row 1 col 1
  const isHorizSeam = y === 0 || y === 8;
  const topHalf = y < 8;
  const isVertSeam = topHalf ? x === 0 || x === 8 : x === 4 || x === 12;

  if (isHorizSeam || isVertSeam) {
    return pal.pathGrout;
  }

  const isTopHighlight = y === 1 || y === 9;
  const isLeftHighlight = topHalf ? x === 1 || x === 9 : x === 5 || x === 13;
  if (isTopHighlight || isLeftHighlight) {
    return pal.pathHighlight;
  }

  const isBottomShade = y === 7 || y === 15;
  const isRightShade = topHalf ? x === 7 || x === 15 : x === 3 || x === 11;
  if (isBottomShade || isRightShade) {
    return pal.pathShade;
  }

  const h = tileHash(x, y, variant === 0 ? 501 : 709);
  if (h < 140) return pal.pathMid;
  if (variant === 1 && ((x === 4 && y === 4) || (x === 11 && y === 12))) return pal.pathShade;
  return pal.pathBase;
}

function sampleShallowWaterPixel(x: number, y: number, frame: number, pal: SwordJianPalette): RGB {
  const shift = frame * 4;
  const sx = (x + shift) % 16;
  const sy = y;
  // Diagonal glacier shimmer wave periodic in 16px
  const wave = (sx + sy * 2) % 16;
  if (wave === 2 || wave === 3) {
    return (x + y + frame) % 3 === 0 ? pal.shallowFoam : pal.shallowLight;
  }
  if (wave === 9 || wave === 10) {
    return pal.shallowLight;
  }
  if (wave === 13 || wave === 14) {
    return pal.shallowShade;
  }
  return pal.shallowBase;
}

function sampleDeepWaterPixel(x: number, y: number, frame: number, pal: SwordJianPalette): RGB {
  const shift = frame * 4;
  const sx = (x + shift) % 16;
  const wave = (sx + y * 2) % 16;
  if ((wave === 1 || wave === 2) && (sx % 4 !== 0)) {
    return pal.deepHighlight;
  }
  if (wave === 6 || wave === 7) {
    return pal.deepMid;
  }
  if (wave === 11 || wave === 12) {
    return pal.deepAbyss;
  }
  return pal.deepBase;
}

function sampleCliffFacePixel(x: number, y: number, pal: SwordJianPalette): RGB {
  // Repeating vertical snow-striated slate cliff wall
  if (y <= 1) return pal.snowBase;
  if (y === 2) return pal.snowShade;
  const colShift = x % 8;
  const crack = (colShift === 3 && y >= 4 && y <= 12) || (colShift === 7 && y >= 7);
  if (crack) return pal.cliffDark;
  if (colShift === 2 || colShift === 6) return pal.cliffLight;
  if (y >= 13) return pal.cliffDark;
  return pal.cliffBase;
}

function makeTile(paintFn: (x: number, y: number) => RGB): PixelBuffer {
  const tile = createBuffer(TILE_SIZE, TILE_SIZE);
  for (let y = 0; y < TILE_SIZE; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      const [r, g, b] = paintFn(x, y);
      setPixel(tile, x, y, r, g, b, 255);
    }
  }
  return tile;
}

function makeLedgeTile(dir: 'down' | 'left' | 'right' | 'up', pal: SwordJianPalette): PixelBuffer {
  return makeTile((x, y) => {
    const base = sampleGroundPixel(x, y, 0, pal);
    if (dir === 'down') {
      if (y === 6) return pal.ledgeHighlight;
      if (y >= 7 && y <= 9) return pal.ledgeShadow;
      if (y === 10) return pal.cliffDark;
    } else if (dir === 'up') {
      if (y === 6) return pal.cliffDark;
      if (y >= 7 && y <= 9) return pal.ledgeShadow;
      if (y === 10) return pal.ledgeHighlight;
    } else if (dir === 'left') {
      if (x === 6) return pal.cliffDark;
      if (x >= 7 && x <= 9) return pal.ledgeShadow;
      if (x === 10) return pal.ledgeHighlight;
    } else if (dir === 'right') {
      if (x === 6) return pal.ledgeHighlight;
      if (x >= 7 && x <= 9) return pal.ledgeShadow;
      if (x === 10) return pal.cliffDark;
    }
    return base;
  });
}

/**
 * Signed margin test for a 3x3 minimal blob mask at pixel (x, y) inside 16x16.
 * Returns >= 0 when pixel belongs to inner terrain, and exact edge distance for clean 1-2px curb/shoreline rendering.
 */
function computeBlobDistance(x: number, y: number, mask: number, borderWidth = 3): number {
  const hasN = (mask & BIT_N) !== 0;
  const hasE = (mask & BIT_E) !== 0;
  const hasS = (mask & BIT_S) !== 0;
  const hasW = (mask & BIT_W) !== 0;
  const hasNE = (mask & BIT_NE) !== 0;
  const hasSE = (mask & BIT_SE) !== 0;
  const hasSW = (mask & BIT_SW) !== 0;
  const hasNW = (mask & BIT_NW) !== 0;

  let dMin = 99;

  if (!hasN) dMin = Math.min(dMin, y - borderWidth);
  if (!hasS) dMin = Math.min(dMin, 15 - borderWidth - y);
  if (!hasW) dMin = Math.min(dMin, x - borderWidth);
  if (!hasE) dMin = Math.min(dMin, 15 - borderWidth - x);

  // Convex outer rounding when two adjacent cardinals are open
  if (!hasN && !hasW && x < borderWidth + 2 && y < borderWidth + 2) {
    const cx = borderWidth + 2 - x;
    const cy = borderWidth + 2 - y;
    if (cx + cy > 2) dMin = Math.min(dMin, 2 - (cx + cy));
  }
  if (!hasN && !hasE && x > 15 - borderWidth - 2 && y < borderWidth + 2) {
    const cx = x - (15 - borderWidth - 2);
    const cy = borderWidth + 2 - y;
    if (cx + cy > 2) dMin = Math.min(dMin, 2 - (cx + cy));
  }
  if (!hasS && !hasW && x < borderWidth + 2 && y > 15 - borderWidth - 2) {
    const cx = borderWidth + 2 - x;
    const cy = y - (15 - borderWidth - 2);
    if (cx + cy > 2) dMin = Math.min(dMin, 2 - (cx + cy));
  }
  if (!hasS && !hasE && x > 15 - borderWidth - 2 && y > 15 - borderWidth - 2) {
    const cx = x - (15 - borderWidth - 2);
    const cy = y - (15 - borderWidth - 2);
    if (cx + cy > 2) dMin = Math.min(dMin, 2 - (cx + cy));
  }

  // Concave inner corner notches when adjacent cardinals connect but diagonal is ground
  if (hasN && hasW && !hasNW) {
    const d = Math.max(x - borderWidth, y - borderWidth);
    dMin = Math.min(dMin, d);
  }
  if (hasN && hasE && !hasNE) {
    const d = Math.max(15 - borderWidth - x, y - borderWidth);
    dMin = Math.min(dMin, d);
  }
  if (hasS && hasW && !hasSW) {
    const d = Math.max(x - borderWidth, 15 - borderWidth - y);
    dMin = Math.min(dMin, d);
  }
  if (hasS && hasE && !hasSE) {
    const d = Math.max(15 - borderWidth - x, 15 - borderWidth - y);
    dMin = Math.min(dMin, d);
  }

  return dMin;
}

function makeBlobTile(
  kind: 'ground_to_water' | 'ground_to_path' | 'ground_to_cliff',
  mask: number,
  pal: SwordJianPalette
): PixelBuffer {
  const border = kind === 'ground_to_path' ? 2 : 3;
  return makeTile((x, y) => {
    const d = computeBlobDistance(x, y, mask, border);
    if (d < 0) {
      if (kind === 'ground_to_cliff' && d === -1) {
        return pal.groundShade;
      }
      return sampleGroundPixel(x, y, 0, pal);
    }

    if (kind === 'ground_to_water') {
      if (d === 0) return pal.snowBase;
      if (d === 1) return pal.shallowFoam;
      return sampleShallowWaterPixel(x, y, 0, pal);
    }

    if (kind === 'ground_to_path') {
      if (d === 0) return pal.pathGrout;
      if (d === 1) return pal.pathHighlight;
      return samplePathPixel(x, y, 0, pal);
    }

    // ground_to_cliff: raised snow-capped slate plateau / cliff border
    if (d === 0) return pal.cliffDark;
    if (d === 1) {
      // Southern exposed cliff face gets extra rock bevel
      const hasS = (mask & BIT_S) !== 0;
      if (!hasS && y >= 11) return pal.cliffBase;
      return pal.snowHighlight;
    }
    if (d === 2) return pal.snowBase;
    return mixRgb(pal.snowBase, pal.snowShade, (x + y) % 3 === 0 ? 0.45 : 0);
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
  autotiles: ConvertedTilesetResult['autotiles']
): string {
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
  lines.push('texture_region_size = Vector2i(16, 16)');

  // Row 0 core tiles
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
      lines.push(
        `${id}/0/physics_layer_0/polygon_0/points = PackedVector2Array(-8, -8, 8, -8, 8, 8, -8, 8)`
      );
    }
    lines.push(`${id}/0/custom_data_0 = ${t.walkable}`);
    lines.push(`${id}/0/custom_data_1 = ${t.waterDepth}`);
    lines.push(`${id}/0/custom_data_2 = "${t.ledgeDir}"`);
    lines.push(`${id}/0/custom_data_3 = "${t.footstep}"`);
    lines.push(`${id}/0/custom_data_4 = "${t.encounter}"`);
  }

  // Row 1: 4-frame animated shallow_water (0:1) & 4-frame animated deep_water (4:1)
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
    lines.push(
      `${id}/0/physics_layer_0/polygon_0/points = PackedVector2Array(-8, -8, 8, -8, 8, 8, -8, 8)`
    );
    lines.push(`${id}/0/custom_data_0 = false`);
    lines.push(`${id}/0/custom_data_1 = ${w.depth}`);
    lines.push(`${id}/0/custom_data_2 = ""`);
    lines.push(`${id}/0/custom_data_3 = "water"`);
    lines.push(`${id}/0/custom_data_4 = "none"`);
  }

  // Autotile peering helper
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
        lines.push(
          `${id}/0/physics_layer_0/polygon_0/points = PackedVector2Array(-8, -8, 8, -8, 8, 8, -8, 8)`
        );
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
  lines.push('tile_size = Vector2i(16, 16)');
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

export async function convertSwordJianTileset(): Promise<ConvertedTilesetResult> {
  const sourcePath = 'assets/03_tilesets/dominions/03_sword_dominion.jpg';
  const extracted = await extractPaletteFromOriginalUrl(
    `/api/original?path=${encodeURIComponent(sourcePath)}`,
    24
  );
  const pal = buildSwordJianPalette(extracted);

  const atlas = createBuffer(ATLAS_COLS * TILE_SIZE, ATLAS_ROWS * TILE_SIZE);

  // Row 0: base ground + 3 variants, 2 paths, cliff face, 4 ledges
  const ground0 = makeTile((x, y) => sampleGroundPixel(x, y, 0, pal));
  const ground1 = makeTile((x, y) => sampleGroundPixel(x, y, 1, pal));
  const ground2 = makeTile((x, y) => sampleGroundPixel(x, y, 2, pal));
  const ground3 = makeTile((x, y) => sampleGroundPixel(x, y, 3, pal));
  const path0 = makeTile((x, y) => samplePathPixel(x, y, 0, pal));
  const path1 = makeTile((x, y) => samplePathPixel(x, y, 1, pal));
  const cliffFace = makeTile((x, y) => sampleCliffFacePixel(x, y, pal));
  const ledgeDown = makeLedgeTile('down', pal);
  const ledgeLeft = makeLedgeTile('left', pal);
  const ledgeRight = makeLedgeTile('right', pal);
  const ledgeUp = makeLedgeTile('up', pal);

  const place = (tile: PixelBuffer, col: number, row: number) => {
    blitBuffer(atlas, tile, col * TILE_SIZE, row * TILE_SIZE);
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

  // Row 1: 4 frames shallow water (0..3), 4 frames deep water (4..7)
  const shallow0 = makeTile((x, y) => sampleShallowWaterPixel(x, y, 0, pal));
  const deep0 = makeTile((x, y) => sampleDeepWaterPixel(x, y, 0, pal));
  for (let f = 0; f < 4; f++) {
    place(makeTile((x, y) => sampleShallowWaterPixel(x, y, f, pal)), f, 1);
    place(makeTile((x, y) => sampleDeepWaterPixel(x, y, f, pal)), 4 + f, 1);
  }

  // Rows 2..4: ground_to_water (47)
  // Rows 5..7: ground_to_path (47)
  // Rows 8..10: ground_to_cliff (47)
  const buildAutotileGroup = (
    kind: 'ground_to_water' | 'ground_to_path' | 'ground_to_cliff',
    startRow: number
  ): AutotileEntry[] => {
    const entries: AutotileEntry[] = [];
    BLOB_47_MASKS.forEach((mask, idx) => {
      const col = idx % ATLAS_COLS;
      const row = startRow + Math.floor(idx / ATLAS_COLS);
      const tile = makeBlobTile(kind, mask, pal);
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

  // Enforce binary alpha and strict <= 32 colors limit
  const finalAtlas = quantizeBuffer(enforceBinaryAlpha(atlas), 32);
  const info = inspectBuffer(finalAtlas);

  // Mixed ground 5x5 uses ground0..ground3 deterministically to prove zero seams even across variants
  const groundMix5x5 = createBuffer(TILE_SIZE * 5, TILE_SIZE * 5);
  const variants = [ground0, ground1, ground2, ground3];
  for (let ty = 0; ty < 5; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      const v = variants[(tx * 3 + ty * 2) % 4];
      blitBuffer(groundMix5x5, v, tx * TILE_SIZE, ty * TILE_SIZE);
    }
  }

  const seamTests = [
    { id: 'ground_0', label: 'Highland Ground (Base)', tile: ground0, test5x5: build5x5SeamlessTest(ground0) },
    { id: 'ground_variants', label: 'Ground Variants (0..3 Mixed)', tile: ground1, test5x5: enforceBinaryAlpha(groundMix5x5) },
    { id: 'path_0', label: 'Ice Slate Paver', tile: path0, test5x5: build5x5SeamlessTest(path0) },
    { id: 'shallow_water', label: 'Shallow Glacier Water (F0)', tile: shallow0, test5x5: build5x5SeamlessTest(shallow0) },
    { id: 'deep_water', label: 'Deep Glacier Water (F0)', tile: deep0, test5x5: build5x5SeamlessTest(deep0) },
    { id: 'cliff_face', label: 'Snow-Capped Slate Cliff', tile: cliffFace, test5x5: build5x5SeamlessTest(cliffFace) },
  ];

  const tresContent = buildGodotTileSetTres(autotiles);

  return {
    id: 'sword_jian',
    biome: 'Sword Jian Dominion',
    sourcePath,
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

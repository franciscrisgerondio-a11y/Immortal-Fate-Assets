import {
  RGB,
  PixelBuffer,
  OriginalForegroundBitmap,
  NormalizedCropBox,
  createBuffer,
  cloneBuffer,
  setPixel,
  getPixel,
  fillRect,
  fillEllipse,
  blitBuffer,
  applyTintedOutline,
  quantizeBuffer,
  enforceBinaryAlpha,
  extractPaletteFromOriginalUrl,
  loadOriginalForeground,
  pixelizeForegroundWithInkDetail,
  sampleOriginalRegionDominantRgb,
  mixRgb,
  tintRgb,
  inspectBuffer,
} from './pixelCore';

export type CharacterDetailMode = '16x32' | '32x32' | '32x48' | '48x64' | '256x256';

export const CHAR_COLS = 5; // 0: stand, 1: left_step, 2: stand (=== 0), 3: right_step, 4: ready
export const CHAR_ROWS = 5; // 0: down, 1: left, 2: right, 3: up, 4: action

export type Direction = 'down' | 'left' | 'right' | 'up';
export type CharacterRowKey = Direction | 'action';

export interface CharacterPaletteSpec {
  skin: RGB;
  skinShade: RGB;
  hair: RGB;
  hairLight: RGB;
  eye: RGB;
  robePrimary: RGB;
  robeShade: RGB;
  robeInner: RGB;
  trim: RGB;
  sash: RGB;
  weaponMetal: RGB;
  weaponAccent: RGB;
  boot: RGB;
}

export interface PilotCharacterConfig {
  id: string;
  name: string;
  role: string;
  sourcePath: string;
  actionSheetPath?: string;
  backViewPath?: string;
  turnaroundSheetPath?: string;
  sideNativeFacing?: 'left' | 'right';
  turnaroundCrops?: {
    side: NormalizedCropBox;
    back: NormalizedCropBox;
    actionSlash: NormalizedCropBox;
    actionGuard: NormalizedCropBox;
  };
  ageType: 'youth' | 'young_adult' | 'middle_aged' | 'elder' | 'hero';
  palette: CharacterPaletteSpec;
}

export const PILOT_CHARACTER_CONFIGS: PilotCharacterConfig[] = [
  {
    id: 'jian_qingxuan',
    name: 'Jian Qingxuan',
    role: 'Protagonist · Azure Sword Heir',
    sourcePath: 'assets/02_protagonists/male_lin_qingxuan/portrait.jpg',
    actionSheetPath: 'assets/02_protagonists/male_lin_qingxuan/action_sheet.jpg',
    backViewPath: 'src/assets/images/jian_qingxuan_back_1796523815869.jpg',
    sideNativeFacing: 'right',
    ageType: 'hero',
    palette: {
      skin: [242, 216, 196],
      skinShade: [206, 172, 148],
      hair: [34, 38, 48],
      hairLight: [72, 84, 110],
      eye: [34, 42, 58],
      robePrimary: [62, 86, 128],
      robeShade: [42, 58, 92],
      robeInner: [216, 232, 227],
      trim: [190, 204, 218],
      sash: [96, 70, 56],
      weaponMetal: [178, 234, 242],
      weaponAccent: [92, 208, 220],
      boot: [44, 48, 56],
    },
  },
  {
    id: 'sword_disciple_youth',
    name: 'Sword Disciple (Youth)',
    role: 'Junior Outer-Sect Initiate (C001)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C001_male_youth.png',
    turnaroundSheetPath: 'src/assets/images/disciple_youth_views_1796523816647.jpg',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.02, y0: 0.01, x1: 0.48, y1: 0.49 },
      back: { x0: 0.52, y0: 0.01, x1: 0.98, y1: 0.49 },
      actionSlash: { x0: 0.02, y0: 0.50, x1: 0.618, y1: 0.99 },
      actionGuard: { x0: 0.622, y0: 0.50, x1: 0.98, y1: 0.99 },
    },
    ageType: 'youth',
    palette: {
      skin: [241, 214, 192],
      skinShade: [204, 170, 146],
      hair: [38, 36, 34],
      hairLight: [76, 70, 66],
      eye: [34, 34, 38],
      robePrimary: [218, 213, 198],
      robeShade: [178, 172, 156],
      robeInner: [98, 114, 122],
      trim: [122, 125, 108],
      sash: [228, 224, 214],
      weaponMetal: [176, 180, 184],
      weaponAccent: [126, 96, 68],
      boot: [64, 60, 56],
    },
  },
  {
    id: 'sword_disciple_young_adult',
    name: 'Sword Disciple (Young Adult)',
    role: 'Inner-Sect Scholar Swordsman (C002)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C002_male_young_adult.png',
    turnaroundSheetPath: 'src/assets/images/disciple_young_adult_views_1796523818497.jpg',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.02, y0: 0.01, x1: 0.48, y1: 0.49 },
      back: { x0: 0.52, y0: 0.01, x1: 0.98, y1: 0.49 },
      actionSlash: { x0: 0.02, y0: 0.50, x1: 0.608, y1: 0.99 },
      actionGuard: { x0: 0.56, y0: 0.50, x1: 0.98, y1: 0.99 },
    },
    ageType: 'young_adult',
    palette: {
      skin: [242, 217, 198],
      skinShade: [206, 174, 152],
      hair: [32, 34, 40],
      hairLight: [66, 72, 84],
      eye: [32, 36, 44],
      robePrimary: [164, 204, 186],
      robeShade: [118, 160, 142],
      robeInner: [236, 240, 236],
      trim: [74, 110, 96],
      sash: [206, 172, 98],
      weaponMetal: [128, 166, 158],
      weaponAccent: [212, 178, 102],
      boot: [46, 66, 62],
    },
  },
  {
    id: 'sword_disciple_middle_aged',
    name: 'Sword Disciple (Middle Aged)',
    role: 'Senior Martial Instructor (C003)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C003_male_middle_aged.png',
    turnaroundSheetPath: 'src/assets/images/disciple_middle_aged_views_1796523818587.jpg',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.02, y0: 0.01, x1: 0.48, y1: 0.49 },
      back: { x0: 0.52, y0: 0.01, x1: 0.98, y1: 0.49 },
      actionSlash: { x0: 0.02, y0: 0.50, x1: 0.625, y1: 0.99 },
      actionGuard: { x0: 0.56, y0: 0.50, x1: 0.98, y1: 0.99 },
    },
    ageType: 'middle_aged',
    palette: {
      skin: [228, 192, 164],
      skinShade: [188, 148, 120],
      hair: [36, 34, 34],
      hairLight: [70, 64, 62],
      eye: [34, 32, 34],
      robePrimary: [86, 78, 72],
      robeShade: [58, 52, 48],
      robeInner: [98, 110, 126],
      trim: [170, 150, 120],
      sash: [168, 74, 60],
      weaponMetal: [158, 164, 170],
      weaponAccent: [134, 102, 74],
      boot: [46, 44, 46],
    },
  },
  {
    id: 'sword_disciple_elder',
    name: 'Sword Disciple (Elder)',
    role: 'Pavilion Elder (C004)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C004_male_elder.png',
    turnaroundSheetPath: 'src/assets/images/disciple_elder_views_1796523818515.jpg',
    sideNativeFacing: 'left',
    turnaroundCrops: {
      side: { x0: 0.02, y0: 0.01, x1: 0.48, y1: 0.49 },
      back: { x0: 0.52, y0: 0.01, x1: 0.98, y1: 0.49 },
      actionSlash: { x0: 0.02, y0: 0.50, x1: 0.585, y1: 0.99 },
      actionGuard: { x0: 0.588, y0: 0.50, x1: 0.98, y1: 0.99 },
    },
    ageType: 'elder',
    palette: {
      skin: [236, 206, 184],
      skinShade: [198, 162, 140],
      hair: [234, 238, 242],
      hairLight: [182, 190, 202],
      eye: [48, 54, 64],
      robePrimary: [234, 237, 240],
      robeShade: [184, 192, 204],
      robeInner: [82, 96, 118],
      trim: [122, 136, 158],
      sash: [196, 206, 218],
      weaponMetal: [116, 84, 58],
      weaponAccent: [74, 92, 114],
      boot: [52, 56, 66],
    },
  },
];

export function getCharacterFrameDims(mode: CharacterDetailMode): { fw: number; fh: number } {
  if (mode === '256x256') return { fw: 256, fh: 256 };
  if (mode === '48x64') return { fw: 48, fh: 64 };
  if (mode === '32x48') return { fw: 32, fh: 48 };
  if (mode === '32x32') return { fw: 32, fh: 32 };
  return { fw: 16, fh: 32 };
}

function sampleCalibratedPalette(
  cfg: PilotCharacterConfig,
  bmp: OriginalForegroundBitmap | null
): CharacterPaletteSpec {
  if (!bmp) return cfg.palette;
  const p = { ...cfg.palette };

  const sampledHair = sampleOriginalRegionDominantRgb(bmp, 0.35, 0.05, 0.65, 0.18, p.hair);
  const sampledRobe = sampleOriginalRegionDominantRgb(bmp, 0.32, 0.30, 0.68, 0.56, p.robePrimary);
  const sampledSkirt = sampleOriginalRegionDominantRgb(bmp, 0.34, 0.62, 0.66, 0.84, p.robeInner);

  if (cfg.ageType !== 'elder') {
    p.hair = mixRgb(p.hair, sampledHair, 0.45);
    p.hairLight = mixRgb(p.hairLight, sampledHair, 0.35);
  }
  p.robePrimary = mixRgb(p.robePrimary, sampledRobe, 0.65);
  p.robeShade = tintRgb(p.robePrimary, 0.72);
  if (cfg.ageType === 'young_adult' || cfg.ageType === 'hero') {
    p.robeInner = mixRgb(p.robeInner, sampledSkirt, 0.35);
  }
  return p;
}

// ============================================================================
// CLASSIC 16x32 RENDERER (Retained for strict 16x32 compatibility)
// ============================================================================

function drawDown16x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  step: -1 | 0 | 1
): PixelBuffer {
  const f = createBuffer(16, 32);
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 6 : 3) + bob;

  if (cfg.ageType === 'hero') {
    setPixel(f, 7, topY, ...p.trim);
    setPixel(f, 8, topY, ...p.trim);
    setPixel(f, 7, topY + 1, ...p.weaponAccent);
    setPixel(f, 8, topY + 1, ...p.trim);
    setPixel(f, 5, topY + 1, ...p.trim);
    setPixel(f, 6, topY + 1, ...p.trim);
    setPixel(f, 9, topY + 1, ...p.trim);
    setPixel(f, 10, topY + 1, ...p.trim);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 7, topY + 1, 2, 2, p.sash);
    setPixel(f, 6, topY + 1, ...p.sash);
    setPixel(f, 9, topY + 1, ...p.sash);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, 7, topY + 1, 2, 2, p.hair);
    setPixel(f, 5, topY + 1, ...p.trim);
    setPixel(f, 6, topY + 1, ...p.trim);
    setPixel(f, 9, topY + 1, ...p.trim);
  } else if (cfg.ageType === 'middle_aged') {
    fillRect(f, 7, topY + 1, 2, 2, p.trim);
  } else {
    fillRect(f, 7, topY + 1, 2, 2, p.hair);
  }

  const hy = topY + 3;
  fillRect(f, 5, hy, 6, 2, p.hair);
  setPixel(f, 6, hy + 1, ...p.hairLight);
  setPixel(f, 9, hy + 1, ...p.hairLight);
  fillRect(f, 4, hy + 2, 8, 5, p.skin);
  fillRect(f, 5, hy + 7, 6, 2, p.skin);
  fillRect(f, 6, hy + 8, 4, 1, p.skinShade);
  fillRect(f, 4, hy + 1, 1, 5, p.hair);
  fillRect(f, 11, hy + 1, 1, 5, p.hair);
  setPixel(f, 5, hy + 2, ...p.hair);
  setPixel(f, 10, hy + 2, ...p.hair);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 3, hy + 3, 1, 7, p.hair);
    fillRect(f, 12, hy + 3, 1, 7, p.hair);
  }
  if (cfg.ageType === 'hero') {
    setPixel(f, 12, hy + 1, ...p.robePrimary);
    setPixel(f, 13, hy + 2, ...p.robePrimary);
    setPixel(f, 14, hy + 3, ...p.robePrimary);
    setPixel(f, 13, hy + 4, ...p.robeShade);
    setPixel(f, 14, hy + 5, ...p.robePrimary);
  }
  if (cfg.ageType === 'elder') {
    fillRect(f, 4, hy + 2, 1, 4, p.hairLight);
    fillRect(f, 11, hy + 2, 1, 4, p.hairLight);
  }

  setPixel(f, 5, hy + 4, ...p.hair);
  setPixel(f, 10, hy + 4, ...p.hair);
  setPixel(f, 6, hy + 5, ...p.eye);
  setPixel(f, 6, hy + 6, ...p.eye);
  setPixel(f, 9, hy + 5, ...p.eye);
  setPixel(f, 9, hy + 6, ...p.eye);

  if (cfg.ageType === 'middle_aged') {
    fillRect(f, 5, hy + 7, 6, 2, p.hair);
    fillRect(f, 6, hy + 9, 4, 1, p.hair);
    setPixel(f, 7, hy + 7, ...p.skinShade);
    setPixel(f, 8, hy + 7, ...p.skinShade);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, 5, hy + 7, 6, 2, p.hair);
    fillRect(f, 6, hy + 9, 4, 3, p.hair);
    fillRect(f, 7, hy + 12, 2, 2, p.hairLight);
  }

  const by = hy + 9;
  const footY = 30;

  if (cfg.ageType === 'hero') {
    fillRect(f, 4, by, 8, 6, p.robePrimary);
    fillRect(f, 4, by, 2, 1, p.trim);
    fillRect(f, 10, by, 2, 1, p.trim);
    setPixel(f, 7, by, ...p.robeInner);
    setPixel(f, 8, by, ...p.robeInner);
    setPixel(f, 7, by + 1, ...p.robeInner);
    setPixel(f, 8, by + 1, ...p.trim);
    setPixel(f, 7, by + 2, ...p.robeInner);
    fillRect(f, 4, by + 4, 8, 2, p.sash);
    fillRect(f, 7, by + 4, 2, 2, p.weaponAccent);
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 2, lArmY, 2, 4, p.robeInner);
    setPixel(f, 3, lArmY + 2, ...p.sash);
    setPixel(f, 3, lArmY + 3, ...p.skin);
    setPixel(f, 2, lArmY + 4, ...p.robeInner);
    fillRect(f, 12, rArmY, 2, 4, p.robeInner);
    setPixel(f, 12, rArmY + 2, ...p.sash);
    setPixel(f, 12, rArmY + 3, ...p.skin);
    setPixel(f, 13, rArmY + 4, ...p.robeInner);
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robeInner);
    fillRect(f, 4, legTop, 2, footY - legTop - 1, p.robePrimary);
    fillRect(f, 10, legTop, 2, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop, p.robePrimary);
    fillRect(f, 7, legTop, 1, 3, p.weaponAccent);
    setPixel(f, 4, footY - 2, ...p.trim);
    setPixel(f, 11, footY - 2, ...p.trim);
    setPixel(f, 7, footY - 1, ...p.trim);
  } else if (cfg.ageType === 'youth') {
    fillRect(f, 5, by, 6, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.sash);
    setPixel(f, 8, by, ...p.sash);
    setPixel(f, 6, by, ...p.trim);
    setPixel(f, 9, by, ...p.trim);
    setPixel(f, 7, by + 1, ...p.trim);
    fillRect(f, 5, by + 4, 6, 1, p.trim);
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 3, lArmY, 2, 3, p.robePrimary);
    setPixel(f, 3, lArmY + 3, ...p.trim);
    setPixel(f, 3, lArmY + 4, ...p.skin);
    fillRect(f, 11, rArmY, 2, 3, p.robePrimary);
    setPixel(f, 12, rArmY + 3, ...p.trim);
    setPixel(f, 12, rArmY + 4, ...p.skin);
    const legTop = by + 6;
    fillRect(f, 5, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 9, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 5, footY - 2, 2, 2, p.sash);
    fillRect(f, 9, footY - 2, 2, 2, p.sash);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 5, by, 6, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.robeInner);
    setPixel(f, 8, by, ...p.robeInner);
    setPixel(f, 5, by, ...p.trim);
    setPixel(f, 10, by, ...p.trim);
    fillRect(f, 6, by + 1, 1, 3, p.trim);
    fillRect(f, 5, by + 4, 6, 2, p.trim);
    setPixel(f, 9, by + 5, ...p.sash);
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 3, lArmY, 2, 5, p.robePrimary);
    setPixel(f, 2, lArmY + 3, ...p.robeShade);
    setPixel(f, 3, lArmY + 5, ...p.skin);
    fillRect(f, 11, rArmY, 2, 5, p.robePrimary);
    setPixel(f, 13, rArmY + 3, ...p.robeShade);
    setPixel(f, 12, rArmY + 5, ...p.skin);
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop - 1, p.robeInner);
    fillRect(f, 5, legTop, 1, footY - legTop - 1, p.trim);
    fillRect(f, 9, legTop + 1, 1, 3, p.sash);
  } else if (isMiddle) {
    fillRect(f, 4, by, 8, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.trim);
    setPixel(f, 8, by, ...p.trim);
    fillRect(f, 4, by, 1, 5, p.trim);
    fillRect(f, 11, by, 1, 5, p.trim);
    fillRect(f, 4, by + 4, 8, 2, p.sash);
    setPixel(f, 5, by + 5, ...p.weaponAccent);
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 2, lArmY, 2, 3, p.robeInner);
    setPixel(f, 2, lArmY + 3, ...p.trim);
    setPixel(f, 2, lArmY + 4, ...p.skin);
    fillRect(f, 12, rArmY, 2, 3, p.robeInner);
    setPixel(f, 13, rArmY + 3, ...p.trim);
    setPixel(f, 13, rArmY + 4, ...p.skin);
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop - 1, p.robeShade);
    fillRect(f, 9, legTop, 1, 4, p.sash);
  } else {
    fillRect(f, 4, by, 8, 6, p.robeInner);
    fillRect(f, 4, by, 2, 6, p.robePrimary);
    fillRect(f, 10, by, 2, 6, p.robePrimary);
    setPixel(f, 6, by + 1, ...p.trim);
    setPixel(f, 9, by + 1, ...p.trim);
    fillRect(f, 5, by + 4, 6, 1, p.sash);
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 2, lArmY, 2, 5, p.robePrimary);
    setPixel(f, 2, lArmY + 4, ...p.trim);
    setPixel(f, 3, lArmY + 5, ...p.skin);
    fillRect(f, 12, rArmY, 2, 5, p.robePrimary);
    setPixel(f, 13, rArmY + 4, ...p.trim);
    setPixel(f, 12, rArmY + 5, ...p.skin);
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robeInner);
    fillRect(f, 4, legTop, 2, footY - legTop - 2, p.robePrimary);
    fillRect(f, 10, legTop, 2, footY - legTop - 2, p.robePrimary);
    fillRect(f, 7, legTop, 1, 3, p.sash);
  }

  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 5, leftFootY - 1, 2, 2, p.boot);
  fillRect(f, 9, rightFootY - 1, 2, 2, p.boot);
  if (leftFootY < footY && rightFootY < footY) {
    setPixel(f, 6, footY, ...p.boot);
    setPixel(f, 9, footY, ...p.boot);
  }

  if (cfg.ageType === 'hero') {
    setPixel(f, 3, by + 3, ...p.weaponAccent);
    setPixel(f, 2, by + 4, ...p.weaponAccent);
    setPixel(f, 2, by + 5, ...p.weaponMetal);
    setPixel(f, 1, by + 6, ...p.weaponMetal);
    setPixel(f, 1, by + 7, ...p.weaponMetal);
    setPixel(f, 1, by + 3, ...p.weaponAccent);
  } else if (cfg.ageType === 'young_adult') {
    setPixel(f, 2, by - 4, ...p.sash);
    setPixel(f, 3, by - 3, ...p.weaponMetal);
    setPixel(f, 4, by - 2, ...p.weaponAccent);
    setPixel(f, 5, by - 1, ...p.weaponMetal);
  } else if (cfg.ageType === 'youth' || isMiddle) {
    setPixel(f, 10, by + 4, ...p.weaponAccent);
    setPixel(f, 11, by + 4, ...p.weaponAccent);
    setPixel(f, 12, by + 5, ...p.weaponMetal);
    setPixel(f, 13, by + 6, ...p.weaponMetal);
    setPixel(f, 14, by + 7, ...p.weaponMetal);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, 2, hy + 5, 1, footY - (hy + 5) - 1, p.weaponMetal);
    setPixel(f, 1, hy + 4, ...p.weaponMetal);
    setPixel(f, 2, hy + 4, ...p.weaponMetal);
    setPixel(f, 3, hy + 8, ...p.weaponMetal);
    setPixel(f, 11, by + 3, ...p.sash);
    setPixel(f, 12, by + 4, ...p.weaponAccent);
    setPixel(f, 13, by + 5, ...p.weaponAccent);
    setPixel(f, 14, by + 6, ...p.weaponAccent);
  }

  return f;
}

function drawUp16x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  step: -1 | 0 | 1
): PixelBuffer {
  const f = createBuffer(16, 32);
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 6 : 3) + bob;

  if (cfg.ageType === 'hero') {
    fillRect(f, 7, topY, 2, 2, p.trim);
    setPixel(f, 5, topY + 1, ...p.trim);
    setPixel(f, 10, topY + 1, ...p.trim);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 7, topY + 1, 2, 2, p.sash);
  } else {
    fillRect(f, 7, topY + 1, 2, 2, p.hair);
  }

  const hy = topY + 3;
  fillRect(f, 4, hy, 8, 9, p.hair);
  fillRect(f, 5, hy + 1, 6, 2, p.hairLight);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 5, hy + 8, 6, 4, p.hair);
    if (cfg.ageType === 'hero') {
      fillRect(f, 6, hy + 3, 1, 7, p.robePrimary);
      fillRect(f, 9, hy + 3, 1, 7, p.robePrimary);
      setPixel(f, 10, hy + 9, ...p.robePrimary);
    }
  }

  const by = hy + 9;
  const footY = 30;
  const bodyW = isMiddle ? 8 : 6;
  const bodyX = isMiddle ? 4 : 5;
  fillRect(f, bodyX, by, bodyW, 6, p.robePrimary);
  fillRect(f, bodyX + 1, by + 1, bodyW - 2, 3, p.robeShade);
  fillRect(f, bodyX, by + 4, bodyW, 2, p.sash);
  if (cfg.ageType === 'hero') {
    fillRect(f, 4, by, 2, 1, p.trim);
    fillRect(f, 10, by, 2, 1, p.trim);
  }

  const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
  const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
  const sleeve = cfg.ageType === 'hero' ? p.robeInner : isMiddle ? p.robeInner : p.robePrimary;
  fillRect(f, bodyX - 2, lArmY, 2, 4, sleeve);
  fillRect(f, bodyX + bodyW, rArmY, 2, 4, sleeve);

  const legTop = by + 6;
  if (isYouth) {
    fillRect(f, 5, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 9, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 5, footY - 2, 2, 2, p.sash);
    fillRect(f, 9, footY - 2, 2, 2, p.sash);
  } else {
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robePrimary);
    fillRect(f, 5, legTop + 1, 6, footY - legTop - 3, p.robeShade);
    if (cfg.ageType === 'hero') {
      setPixel(f, 4, footY - 2, ...p.trim);
      setPixel(f, 11, footY - 2, ...p.trim);
    }
  }

  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 5, leftFootY - 1, 2, 2, p.boot);
  fillRect(f, 9, rightFootY - 1, 2, 2, p.boot);

  if (cfg.ageType === 'young_adult') {
    setPixel(f, 12, by - 4, ...p.sash);
    setPixel(f, 11, by - 3, ...p.weaponAccent);
    for (let i = 0; i < 6; i++) {
      setPixel(f, 10 - Math.floor(i * 0.7), by - 1 + i, ...p.weaponMetal);
    }
  } else if (cfg.ageType === 'elder') {
    fillRect(f, 13, hy + 5, 1, footY - (hy + 5) - 1, p.weaponMetal);
    setPixel(f, 13, hy + 4, ...p.weaponMetal);
    setPixel(f, 14, hy + 4, ...p.weaponMetal);
    setPixel(f, 3, by + 4, ...p.weaponAccent);
    setPixel(f, 2, by + 5, ...p.weaponAccent);
    setPixel(f, 1, by + 6, ...p.weaponAccent);
  } else if (cfg.ageType === 'hero') {
    setPixel(f, 13, rArmY + 3, ...p.weaponAccent);
    setPixel(f, 14, rArmY + 4, ...p.weaponMetal);
    setPixel(f, 14, rArmY + 5, ...p.weaponMetal);
  } else if (cfg.ageType === 'youth' || isMiddle) {
    setPixel(f, 3, by + 4, ...p.weaponAccent);
    setPixel(f, 2, by + 5, ...p.weaponMetal);
    setPixel(f, 1, by + 6, ...p.weaponMetal);
  }

  return f;
}

function drawSide16x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  facing: 'left' | 'right',
  step: -1 | 0 | 1
): PixelBuffer {
  const f = createBuffer(16, 32);
  const isLeft = facing === 'left';
  const dir = isLeft ? -1 : 1;
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 6 : 3) + bob;
  const px = (off: number) => (isLeft ? 7 - off : 8 + off);

  if (cfg.ageType === 'hero') {
    setPixel(f, px(0), topY, ...p.trim);
    setPixel(f, px(0), topY + 1, ...p.weaponAccent);
    setPixel(f, px(-1), topY + 1, ...p.trim);
  } else if (cfg.ageType === 'young_adult') {
    setPixel(f, px(0), topY + 1, ...p.sash);
    setPixel(f, px(-1), topY + 1, ...p.sash);
  } else {
    setPixel(f, px(0), topY + 1, ...p.hair);
    setPixel(f, px(-1), topY + 1, ...p.hair);
  }

  const hy = topY + 3;
  for (let y = 0; y < 9; y++) {
    const maxOff = y >= 7 ? 2 : 3;
    for (let off = -3; off <= maxOff; off++) {
      if (y === 0 && (off === -3 || off === 3)) continue;
      const isHair = off <= -1 || y <= 1;
      setPixel(f, px(off), hy + y, ...(isHair ? p.hair : p.skin));
    }
  }
  setPixel(f, px(-2), hy + 2, ...p.hairLight);
  setPixel(f, px(2), hy + 4, ...p.hair);
  setPixel(f, px(2), hy + 5, ...p.eye);
  setPixel(f, px(2), hy + 6, ...p.eye);
  setPixel(f, px(2), hy + 8, ...p.skinShade);

  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, Math.min(px(-4), px(-5)), hy + 3, 2, 6, p.hair);
    if (cfg.ageType === 'hero') {
      setPixel(f, px(-5), hy + 2, ...p.robePrimary);
      setPixel(f, px(-6), hy + 3, ...p.robePrimary);
      setPixel(f, px(-5), hy + 4, ...p.robeShade);
    }
  }
  if (isMiddle) {
    fillRect(f, Math.min(px(1), px(3)), hy + 7, 3, 2, p.hair);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, Math.min(px(1), px(3)), hy + 7, 3, 4, p.hair);
    setPixel(f, px(2), hy + 11, ...p.hairLight);
  }

  const by = hy + 9;
  const torsoHalf = isMiddle ? 3 : 2;
  for (let y = 0; y < 6; y++) {
    for (let off = -torsoHalf; off <= torsoHalf; off++) {
      setPixel(f, px(off), by + y, ...p.robePrimary);
    }
  }
  setPixel(f, px(torsoHalf), by, ...p.robeInner);
  setPixel(f, px(torsoHalf), by + 1, ...p.trim);
  if (cfg.ageType === 'hero') {
    setPixel(f, px(0), by, ...p.trim);
    setPixel(f, px(-3), by + 2, ...p.robeInner);
    setPixel(f, px(-4), by + 3, ...p.robeInner);
    setPixel(f, px(-4), by + 4, ...p.robeInner);
  }
  for (let off = -torsoHalf; off <= torsoHalf; off++) {
    setPixel(f, px(off), by + 4, ...p.sash);
    setPixel(f, px(off), by + 5, ...p.sash);
  }

  const armSwing = step === 1 ? 1 : step === -1 ? -1 : 0;
  const sleeve = cfg.ageType === 'hero' ? p.robeInner : isMiddle ? p.robeInner : p.robePrimary;
  for (let y = 1; y <= 3; y++) {
    setPixel(f, px(armSwing), by + y, ...sleeve);
    setPixel(f, px(armSwing - 1), by + y, ...p.robeShade);
  }
  setPixel(f, px(armSwing), by + 4, ...(cfg.ageType === 'hero' ? p.sash : p.skin));
  setPixel(f, px(armSwing), by + 5, ...p.skin);

  const legTop = by + 6;
  const footY = 30;
  const skirtCol = isYouth ? p.robeInner : p.robePrimary;
  for (let y = legTop; y < footY - 1; y++) {
    for (let off = -2; off <= 2; off++) {
      setPixel(f, px(off), y, ...(off === -2 ? p.robeShade : skirtCol));
    }
  }

  if (step === 0) {
    fillRect(f, Math.min(px(-1), px(1)), footY - 1, 3, 2, p.boot);
  } else {
    const frontOff = step === 1 ? 2 : 1;
    const backOff = step === 1 ? -2 : -1;
    fillRect(f, Math.min(px(frontOff), px(frontOff - dir)), footY - 1, 2, 2, p.boot);
    fillRect(f, Math.min(px(backOff), px(backOff - dir)), footY - 1, 2, 2, p.boot);
  }

  if (cfg.ageType === 'hero') {
    if (!isLeft) {
      setPixel(f, px(armSwing + 1), by + 4, ...p.weaponAccent);
      setPixel(f, px(armSwing + 2), by + 5, ...p.weaponMetal);
      setPixel(f, px(armSwing + 3), by + 6, ...p.weaponMetal);
      setPixel(f, px(armSwing - 1), by + 5, ...p.weaponAccent);
    } else {
      setPixel(f, px(-3), by + 5, ...p.weaponMetal);
      setPixel(f, px(-4), by + 6, ...p.weaponMetal);
    }
  } else if (cfg.ageType === 'young_adult') {
    setPixel(f, px(-2), by - 2, ...p.sash);
    setPixel(f, px(-3), by - 3, ...p.weaponAccent);
  } else if (cfg.ageType === 'youth' || isMiddle) {
    if (isLeft) {
      setPixel(f, px(-1), by + 4, ...p.weaponAccent);
      setPixel(f, px(-2), by + 5, ...p.weaponMetal);
      setPixel(f, px(-3), by + 6, ...p.weaponMetal);
    } else {
      setPixel(f, px(-2), by + 5, ...p.weaponAccent);
      setPixel(f, px(-3), by + 6, ...p.weaponMetal);
    }
  } else if (cfg.ageType === 'elder') {
    if (!isLeft) {
      fillRect(f, px(armSwing + 1), hy + 5, 1, footY - (hy + 5) - 1, p.weaponMetal);
      setPixel(f, px(armSwing + 2), hy + 4, ...p.weaponMetal);
    } else {
      setPixel(f, px(-1), by + 5, ...p.weaponAccent);
      setPixel(f, px(-2), by + 6, ...p.weaponAccent);
      fillRect(f, px(2), hy + 6, 1, footY - (hy + 6) - 1, p.weaponMetal);
    }
  }

  return f;
}

// ============================================================================
// HIGH-DETAIL SOURCE-PIXELIZED RENDERER (32x32, 32x48, 48x64, 256x256)
// Directly converts untouched Gongbi artwork + preserves fold ink, accessories & 5x5 kinematics!
// ============================================================================

function flipBufferHoriz(buf: PixelBuffer): PixelBuffer {
  const out = createBuffer(buf.width, buf.height);
  for (let y = 0; y < buf.height; y++) {
    for (let x = 0; x < buf.width; x++) {
      const [r, g, b, a] = getPixel(buf, buf.width - 1 - x, y);
      if (a > 0) setPixel(out, x, y, r, g, b, a);
    }
  }
  return out;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Gap-free destination-sampled walk & ready kinematics scaled cleanly to any frame size
 * (body stride bob, alternating smooth leg lift, and sleeve/ribbon sway) with ZERO splits or tears!
 * step: 0 = stand, -1 = left_step, 1 = right_step, 2 = ready/guard (Col 4).
 */
function animatePixelizedWalkFrame(
  standRaw: PixelBuffer,
  step: -1 | 0 | 1 | 2
): PixelBuffer {
  if (step === 0) return cloneBuffer(standRaw);
  const fw = standRaw.width;
  const fh = standRaw.height;
  const out = createBuffer(fw, fh);
  const unit = Math.max(1, Math.round(fh / 80));
  const midX = (fw - 1) / 2;

  for (let y = 0; y < fh; y++) {
    const ny = y / Math.max(1, fh - 1);
    const upperWeight = 1 - smoothstep(0.56, 0.72, ny);
    const sleeveVertWeight =
      smoothstep(0.20, 0.34, ny) * (1 - smoothstep(0.58, 0.70, ny));
    const lowerLegWeight = smoothstep(0.72, 0.86, ny);

    for (let x = 0; x < fw; x++) {
      const distX = Math.abs(x - midX) / Math.max(1, fw * 0.5);
      const sleeveHorizWeight = smoothstep(0.22, 0.42, distX);
      const sideSign = x < midX ? -1 : 1;

      let srcX = x;
      let srcY = y;

      if (step === 2) {
        // Col 4: subtle martial ready dip on upper body + balanced sleeve flare
        const dip = Math.max(1, Math.round(unit * 0.85));
        srcY -= Math.round(dip * upperWeight);
        srcX -= Math.round(sideSign * unit * 0.85 * sleeveVertWeight * sleeveHorizWeight);
      } else {
        // Gentle stride bob + directional sleeve sway
        srcY += Math.round(unit * upperWeight);
        srcX -= Math.round(step * unit * 0.9 * sleeveVertWeight * sleeveHorizWeight);

        // Smoothly lift advancing foot while keeping stride centered & grounded
        const isAdvancingHalf =
          (step === -1 && x < midX - fw * 0.04) ||
          (step === 1 && x > midX + fw * 0.04);
        if (isAdvancingHalf) {
          const halfMask = smoothstep(0.04, 0.14, distX);
          const footLift = Math.max(1, Math.round(unit * 1.15));
          srcY += Math.round(footLift * lowerLegWeight * halfMask);
          srcX -= Math.round(step * unit * 0.5 * lowerLegWeight * halfMask);
        }
      }

      const sx = Math.round(srcX);
      const sy = Math.round(srcY);
      if (sx < 0 || sx >= fw || sy < 0 || sy >= fh) continue;
      const [r, g, b, a] = getPixel(standRaw, sx, sy);
      if (a > 0) setPixel(out, x, y, r, g, b, a);
    }
  }

  return out;
}

interface SilhouetteProfile {
  minY: number;
  maxY: number;
  rowLeft: Int16Array;
  rowRight: Int16Array;
  bodyCenterX: number;
  headCenterX: number;
  headHalfW: number;
  headBottomY: number;
  waistY: number;
  hemBottomY: number;
}

function measureSilhouette(
  buf: PixelBuffer,
  skinRef?: RGB
): SilhouetteProfile {
  const fw = buf.width;
  const fh = buf.height;
  const rowLeft = new Int16Array(fh).fill(-1);
  const rowRight = new Int16Array(fh).fill(-1);
  let minY = fh;
  let maxY = -1;
  let xSum = 0;
  let xCnt = 0;
  let headXSum = 0;
  let headXCnt = 0;

  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      const [, , , a] = getPixel(buf, x, y);
      if (a > 0) {
        if (rowLeft[y] === -1) rowLeft[y] = x;
        rowRight[y] = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (y >= fh * 0.18 && y <= fh * 0.65) {
          xSum += x;
          xCnt++;
        }
        if (y >= fh * 0.04 && y <= fh * 0.18) {
          headXSum += x;
          headXCnt++;
        }
      }
    }
  }

  const resolvedMinY = minY < fh ? minY : Math.round(fh * 0.04);
  const resolvedMaxY = maxY >= 0 ? maxY : fh - 2;
  const totalH = Math.max(20, resolvedMaxY - resolvedMinY);
  let chinY = resolvedMinY + Math.round(totalH * 0.17);
  let measuredHeadHalfW = Math.max(3, Math.round(fw * 0.068));

  if (skinRef) {
    let maxFaceY = -1;
    let minFaceX = fw;
    let maxFaceX = -1;
    for (let y = resolvedMinY; y < resolvedMinY + Math.round(totalH * 0.25); y++) {
      for (let x = Math.floor(fw * 0.30); x <= Math.ceil(fw * 0.70); x++) {
        const [r, g, b, a] = getPixel(buf, x, y);
        if (a === 0) continue;
        const d =
          Math.abs(r - skinRef[0]) +
          Math.abs(g - skinRef[1]) +
          Math.abs(b - skinRef[2]);
        if (d < 95) {
          if (y > maxFaceY) maxFaceY = y;
          if (x < minFaceX) minFaceX = x;
          if (x > maxFaceX) maxFaceX = x;
        }
      }
    }
    if (maxFaceY > resolvedMinY + Math.round(totalH * 0.08)) {
      chinY = maxFaceY + Math.max(1, Math.round(fh * 0.008));
    }
    if (maxFaceX > minFaceX) {
      measuredHeadHalfW = Math.max(
        Math.round(fw * 0.055),
        Math.min(Math.round(fw * 0.085), Math.round((maxFaceX - minFaceX) * 0.62))
      );
    }
  }

  return {
    minY: resolvedMinY,
    maxY: resolvedMaxY,
    rowLeft,
    rowRight,
    bodyCenterX: xCnt > 0 ? Math.round(xSum / xCnt) : Math.floor(fw / 2),
    headCenterX: headXCnt > 0 ? Math.round(headXSum / headXCnt) : Math.floor(fw / 2),
    headHalfW: measuredHeadHalfW,
    headBottomY: chinY,
    waistY: resolvedMinY + Math.round(totalH * 0.44),
    hemBottomY: resolvedMinY + Math.round(totalH * 0.87),
  };
}

/**
 * Helper: evaluate point-to-segment distance squared for smooth anti-aliasing-free thick curves & strokes.
 */
function distToSegmentSq(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): number {
  const vx = x1 - x0;
  const vy = y1 - y0;
  const wx = px - x0;
  const wy = py - y0;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return wx * wx + wy * wy;
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) {
    const dx = px - x1;
    const dy = py - y1;
    return dx * dx + dy * dy;
  }
  const b = c1 / c2;
  const bx = x0 + b * vx;
  const by = y0 + b * vy;
  const dx = px - bx;
  const dy = py - by;
  return dx * dx + dy * dy;
}

function drawRoundedStroke(
  buf: PixelBuffer,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  rgb: RGB
): void {
  const r = Math.max(0.6, radius);
  const rSq = r * r;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
  const maxX = Math.min(buf.width - 1, Math.ceil(Math.max(x0, x1) + r + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
  const maxY = Math.min(buf.height - 1, Math.ceil(Math.max(y0, y1) + r + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (distToSegmentSq(x, y, x0, y0, x1, y1) <= rSq) {
        setPixel(buf, x, y, ...rgb, 255);
      }
    }
  }
}

/**
 * High-Detail Back View (`up`) builder:
 * Starts directly from the portrait-pixelized Gongbi artwork (flip + subtle walk kinematics) so
 * head-to-body ratio, hanging sleeves, shoulder armor, sash ribbons, robe hem folds, and boots match
 * Row 0 1:1 — then transforms face/neck/front V-lapel into the back of the head, high back collar,
 * back fold seam, sash clasp, and back-slung scabbard!
 */
function drawUpHighDetail(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  standDownRaw: PixelBuffer,
  fw: number,
  fh: number,
  step: -1 | 0 | 1 | 2,
  backViewRaw: PixelBuffer | null
): PixelBuffer {
  if (backViewRaw) {
    return animatePixelizedWalkFrame(backViewRaw, step);
  }

  const flipped = flipBufferHoriz(standDownRaw);
  const f = cloneBuffer(flipped);
  const prof = measureSilhouette(flipped, p.skin);
  const hx = prof.headCenterX;
  const cx = prof.bodyCenterX;
  const totalH = Math.max(24, prof.maxY - prof.minY);
  const headH = Math.max(10, prof.headBottomY - prof.minY);
  const crownEndY = prof.minY + Math.round(headH * 0.25);
  const chinY = prof.headBottomY;
  const shoulderY = chinY + Math.max(2, Math.round(totalH * 0.045));
  const waistY = prof.waistY;
  const strokeR = Math.max(0.85, fw / 130);

  const isHero = cfg.ageType === 'hero';
  const isYoungAdult = cfg.ageType === 'young_adult';
  const isElder = cfg.ageType === 'elder';
  const isMiddle = cfg.ageType === 'middle_aged';

  // 1. Replace ONLY existing opaque foreground pixels in face/neck region with contoured back hair
  const hairTopY = crownEndY;
  const hairBotY = chinY + Math.round(totalH * (isHero || isYoungAdult ? 0.14 : 0.02));
  for (let y = hairTopY; y <= Math.min(fh - 2, hairBotY); y++) {
    const ht = (y - hairTopY) / Math.max(1, hairBotY - hairTopY);
    const skullW =
      y <= chinY
        ? prof.headHalfW * (0.85 + Math.sin(ht * Math.PI * 0.85) * 0.22)
        : prof.headHalfW * (1.0 - Math.max(0, (y - chinY) / Math.max(1, hairBotY - chinY)) * 0.35);
    const centerX = Math.round(hx + (cx - hx) * Math.min(1, ht * 0.45));

    for (let dx = -Math.ceil(skullW); dx <= Math.ceil(skullW); dx++) {
      const x = centerX + dx;
      if (x < 1 || x >= fw - 1) continue;
      const [pr, pg, pb, pa] = getPixel(flipped, x, y);
      if (pa === 0) continue;
      const isSkinOrEye =
        Math.abs(pr - p.skin[0]) + Math.abs(pg - p.skin[1]) + Math.abs(pb - p.skin[2]) < 110 ||
        Math.abs(pr - p.skinShade[0]) + Math.abs(pg - p.skinShade[1]) + Math.abs(pb - p.skinShade[2]) < 100 ||
        (pr < 80 && pg < 80 && pb < 80);

      const shouldFillHair =
        y <= chinY
          ? isSkinOrEye || Math.abs(dx) <= skullW * 0.72
          : isSkinOrEye;

      if (shouldFillHair) {
        const u = dx / Math.max(1, skullW);
        const strand = Math.sin(u * 13 + ht * 2.2);
        const sheen = ht > 0.16 && ht < 0.44 && Math.abs(u) < 0.58;
        const col =
          strand > 0.62
            ? tintRgb(p.hair, 0.72)
            : sheen
              ? p.hairLight
              : Math.abs(u) > 0.80
                ? tintRgb(p.hair, 0.80)
                : p.hair;
        setPixel(f, x, y, ...col, 255);
      }
    }
  }

  // 2. Replace front chest V-lapel & exposed neck/inner robe with continuous high back collar + back robe fold
  const chestTop = Math.max(chinY, shoulderY - Math.round(totalH * 0.02));
  const chestBot = Math.min(fh - 2, waistY - Math.max(2, Math.round(totalH * 0.04)));
  for (let y = chestTop; y <= chestBot; y++) {
    const ct = (y - chestTop) / Math.max(1, chestBot - chestTop);
    const span = Math.round(prof.headHalfW * (1.25 - ct * 0.45));
    for (let dx = -span; dx <= span; dx++) {
      const x = cx + dx;
      if (x < 1 || x >= fw - 1) continue;
      const [pr, pg, pb, pa] = getPixel(f, x, y);
      if (pa === 0) continue;
      // Preserve back hair cascade for hero & young_adult over upper back
      if ((isHero || isYoungAdult) && y <= hairBotY && Math.abs(dx) <= prof.headHalfW * 0.82) continue;

      const isExposedSkin =
        Math.abs(pr - p.skin[0]) + Math.abs(pg - p.skin[1]) + Math.abs(pb - p.skin[2]) < 110 ||
        Math.abs(pr - p.skinShade[0]) + Math.abs(pg - p.skinShade[1]) + Math.abs(pb - p.skinShade[2]) < 100;
      const isInnerLapel =
        !isElder &&
        Math.abs(dx) <= prof.headHalfW * 0.9 &&
        Math.abs(pr - p.robeInner[0]) + Math.abs(pg - p.robeInner[1]) + Math.abs(pb - p.robeInner[2]) < 75;

      if (isExposedSkin || isInnerLapel || Math.abs(dx) <= prof.headHalfW * 0.72) {
        if (ct <= 0.14) {
          setPixel(f, x, y, ...(ct <= 0.06 ? p.trim : p.robeShade), 255);
        } else {
          const isCenterSeam = Math.abs(dx) <= Math.max(0, Math.round(fw / 220));
          const foldShade = Math.sin((dx / Math.max(1, span)) * 7 + ct * 2) > 0.55;
          setPixel(
            f,
            x,
            y,
            ...(isCenterSeam ? tintRgb(p.robeShade, 0.72) : foldShade ? p.robeShade : p.robePrimary),
            255
          );
        }
      }
    }
  }

  // 3. Tint front belt buckle into back sash knot + slightly deepen front lower-hem highlights to back folds
  const knotR = Math.max(2, Math.round(fw * 0.022));
  fillEllipse(f, cx, waistY, Math.round(knotR * 1.15), knotR, p.sash);
  fillEllipse(f, cx, waistY, Math.max(1, Math.round(knotR * 0.55)), Math.max(1, Math.round(knotR * 0.55)), p.weaponAccent);

  // Back-slung scabbard for Young Adult / Middle Aged / Youth / Hero
  if (isYoungAdult) {
    drawRoundedStroke(
      f,
      cx + fw * 0.10,
      chinY,
      cx - fw * 0.12,
      waistY + totalH * 0.15,
      strokeR * 1.25,
      p.weaponMetal
    );
    fillEllipse(f, Math.round(cx + fw * 0.08), Math.round(chinY + headH * 0.15), Math.round(strokeR * 1.8), Math.round(strokeR * 1.5), p.weaponAccent);
  } else if (isMiddle || cfg.ageType === 'youth') {
    drawRoundedStroke(
      f,
      cx - fw * 0.06,
      waistY + totalH * 0.02,
      cx - fw * 0.17,
      waistY + totalH * 0.24,
      strokeR * 1.15,
      p.weaponMetal
    );
  }

  // Apply identical smooth gap-free walk/ready kinematics as Row 0!
  return animatePixelizedWalkFrame(f, step);
}

/**
 * True per-pixel 256x256 (and 32..64px) Side Profile (`left`/`right`) renderer.
 * Calibrated to portrait-matched 1:6.5 Gongbi proportions, slender jawline & neck, crossed lapel,
 * draped hanging sleeves, pleated robe, and grounded trousers-into-boot silhouettes (zero floating boots!).
 */
function drawSideHighDetail(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  facing: 'left' | 'right',
  step: -1 | 0 | 1 | 2,
  fw: number,
  fh: number,
  sideSourceRaw: PixelBuffer | null,
  standDownRaw: PixelBuffer | null
): PixelBuffer {
  if (sideSourceRaw) {
    const nativeDir = cfg.sideNativeFacing ?? 'right';
    const oriented = facing === nativeDir ? sideSourceRaw : flipBufferHoriz(sideSourceRaw);
    return animatePixelizedWalkFrame(oriented, step);
  }

  const f = createBuffer(fw, fh);
  const dir = facing === 'left' ? -1 : 1;
  const cx = Math.floor(fw / 2);
  const unit = Math.max(1, Math.round(fh / 80));
  const strokeR = Math.max(0.85, fw / 135);

  const prof = standDownRaw ? measureSilhouette(standDownRaw, p.skin) : null;
  const bob = step === 2 ? Math.max(1, Math.round(unit * 0.85)) : step !== 0 ? -unit : 0;
  const topY = Math.max(3, (prof ? prof.minY : Math.round(fh * 0.04)) + bob);
  const totalH = prof ? Math.max(24, prof.maxY - prof.minY) : Math.round(fh * 0.90);
  const headH = prof
    ? Math.max(10, prof.headBottomY - prof.minY)
    : Math.round(totalH * 0.165);
  const headTopY = topY + Math.round(headH * 0.16);
  const chinY = topY + headH;
  const shoulderY = chinY + Math.max(2, Math.round(totalH * 0.032));
  const waistY = topY + (prof ? prof.waistY - prof.minY : Math.round(totalH * 0.44));
  const hemY = Math.min(
    fh - Math.max(6, Math.round(fh * 0.075)),
    topY + (prof ? prof.hemBottomY - prof.minY : Math.round(totalH * 0.87))
  );
  const footBotY = fh - 2;

  const isYouth = cfg.ageType === 'youth';
  const isYoungAdult = cfg.ageType === 'young_adult';
  const isMiddle = cfg.ageType === 'middle_aged';
  const isElder = cfg.ageType === 'elder';

  // Exact Gongbi head proportion anchored to portrait width (~fw * 0.068)
  const headRx = prof ? prof.headHalfW : fw * 0.068;

  // 1. Hair crown / topknot + hairpin (seated directly onto cranium)
  const bunX = cx - dir * Math.round(headRx * 0.15);
  const bunY = headTopY + Math.max(1, Math.round(headH * 0.02));
  const bunRx = Math.max(2, Math.round(headRx * 0.44));
  const bunRy = Math.max(2, Math.round(headH * 0.14));
  fillEllipse(f, bunX, bunY, bunRx, bunRy, isYoungAdult ? p.sash : p.hair);
  if (isYoungAdult) {
    drawRoundedStroke(f, bunX - headRx * 0.72, bunY, bunX + headRx * 0.72, bunY, Math.max(0.65, strokeR * 0.7), p.trim);
  }

  // 2. Sculpted 3/4 Gongbi Profile Head (slender jawline, delicate brow/eye, smooth ear lock)
  const faceCenterY = (headTopY + chinY) * 0.5;
  const faceRy = Math.max(5, (chinY - headTopY) * 0.52);
  for (let y = Math.max(0, headTopY); y <= chinY; y++) {
    const ny = (y - faceCenterY) / faceRy;
    if (Math.abs(ny) > 1.02) continue;
    const baseSpan = Math.sqrt(Math.max(0, 1 - ny * ny)) * headRx;
    const noseBump = ny > 0.0 && ny < 0.34 ? headRx * 0.14 * Math.sin((ny / 0.34) * Math.PI) : 0;
    const backSpan = baseSpan * (ny > 0.38 ? 0.78 : 1.02);
    const frontSpan = baseSpan * (ny > 0.55 ? 0.84 : 1.0) + noseBump;

    for (let u = -Math.ceil(backSpan); u <= Math.ceil(frontSpan); u++) {
      const x = cx + u * dir;
      if (x < 1 || x >= fw - 1) continue;
      const hairline =
        ny < -0.34 ||
        u < -headRx * 0.10 ||
        (ny < -0.05 && u < headRx * 0.28);
      let col = hairline
        ? u < -headRx * 0.32 && ny < 0.18
          ? p.hairLight
          : p.hair
        : ny > 0.72 || u < headRx * 0.06
          ? p.skinShade
          : p.skin;
      if (!hairline && ny > -0.15 && ny < -0.05 && u > headRx * 0.34 && u < headRx * 0.78) {
        col = p.hair;
      } else if (!hairline && ny >= 0.02 && ny <= 0.14 && u > headRx * 0.42 && u < headRx * 0.68) {
        col = p.eye;
      }
      setPixel(f, x, y, ...col, 255);
    }
  }

  // Beard / Mustache for Middle Aged & Elder
  if (isMiddle || isElder) {
    const bLen = isElder ? headH * 0.68 : headH * 0.28;
    for (let dy = 0; dy <= bLen; dy++) {
      const bt = dy / Math.max(1, bLen);
      const bW = Math.max(1.5, headRx * 0.48 * (1 - bt * 0.65));
      const y = Math.round(chinY - headH * 0.12 + dy);
      for (let off = 0; off <= bW; off++) {
        const x = Math.round(cx + (headRx * 0.25 + off) * dir);
        const strand = Math.sin(off * 1.4 + dy * 0.22) > 0.5;
        setPixel(f, x, y, ...(strand ? p.hairLight : p.hair), 255);
      }
    }
  }

  // Flowing back hair cascade for Young Adult
  if (isYoungAdult) {
    const tailBot = shoulderY + totalH * 0.18;
    for (let y = Math.round(faceCenterY); y <= tailBot; y++) {
      const tt = (y - faceCenterY) / Math.max(1, tailBot - faceCenterY);
      const waveX = Math.sin(tt * 3.2) * fw * 0.012;
      const w = Math.max(2, headRx * (0.72 - tt * 0.34));
      for (let i = 0; i <= w; i++) {
        const x = Math.round(cx - dir * (headRx * 0.62 + i) + dir * waveX);
        setPixel(f, x, y, ...(i % 4 === 0 ? p.hairLight : p.hair), 255);
      }
    }
  }

  // 3. Slender Neck + Contoured Torso Profile + Crossed Lapel + Waist Sash
  const torsoBackBase = -fw * (isMiddle ? 0.088 : 0.075);
  const torsoFrontBase = fw * (isMiddle ? 0.084 : 0.072);
  for (let y = chinY; y <= waistY + Math.round(totalH * 0.025); y++) {
    const wt = (y - chinY) / Math.max(1, waistY - chinY);
    const isNeck = y < shoulderY;
    const chestTaper = wt < 0.28 ? wt / 0.28 : 1 - Math.sin(wt * Math.PI) * 0.12;
    const x0 = Math.round(isNeck ? -headRx * 0.35 : torsoBackBase * (0.78 + chestTaper * 0.24));
    const x1 = Math.round(isNeck ? headRx * 0.42 : torsoFrontBase * (0.78 + chestTaper * 0.24));
    for (let u = x0; u <= x1; u++) {
      const x = cx + u * dir;
      const isBelt = wt >= 0.85;
      const isCollar = !isNeck && wt <= 0.30 && u >= x1 - headRx * 0.55;
      const isTrim = !isNeck && wt <= 0.36 && u >= x1 - headRx * 0.72 && u < x1 - headRx * 0.52;
      const foldLine = !isNeck && Math.sin((u / Math.max(1, fw * 0.06)) * 4 + wt * 2.5) > 0.72;
      const isBackShade = u <= x0 + headRx * 0.35 || foldLine;
      const col = isNeck
        ? p.skinShade
        : isBelt
          ? p.sash
          : isCollar
            ? p.robeInner
            : isTrim
              ? p.trim
              : isBackShade
                ? p.robeShade
                : p.robePrimary;
      setPixel(f, x, y, ...col, 255);
    }
  }

  // 4. Draped Lower Robe + Grounded Trousers & Articulated Boots (seamless ankle connection!)
  const strideSep = step === 0 || step === 2 ? 0 : fw * 0.045;
  for (let y = waistY + Math.round(totalH * 0.02); y < hemY; y++) {
    const lt = (y - waistY) / Math.max(1, hemY - waistY);
    const flare = lt * fw * (isYouth ? 0.032 : 0.062) + strideSep * lt * 0.65;
    const x0 = Math.round(torsoBackBase - flare);
    const x1 = Math.round(torsoFrontBase + flare * 0.85);
    const baseSkirt = isYouth ? p.robeInner : p.robePrimary;
    for (let u = x0; u <= x1; u++) {
      const x = cx + u * dir;
      const fold =
        Math.sin((u / Math.max(1, fw * 0.085)) * 5.2 + lt * 1.6) > 0.60 ||
        u <= x0 + headRx * 0.3;
      const legWrap = isYouth && lt >= 0.82;
      const col = legWrap
        ? p.sash
        : fold
          ? isYouth
            ? tintRgb(p.robeInner, 0.78)
            : p.robeShade
          : baseSkirt;
      setPixel(f, x, y, ...col, 255);
    }
  }

  // Continuous trouser/shin shafts bridging hemY down directly into boots (zero floating gap!)
  const legTopJoin = Math.max(waistY + 4, hemY - Math.round(fh * 0.035));
  const bootTopY = footBotY - Math.max(4, Math.round(fh * 0.048));
  const drawLegAndBoot = (footOffsetU: number, footLiftPx: number, isBackLeg: boolean) => {
    const legCol = isBackLeg ? tintRgb(p.robeInner, 0.76) : p.robeInner;
    const bootCol = isBackLeg ? tintRgb(p.boot, 0.82) : p.boot;
    const ankleBotY = bootTopY - footLiftPx + 2;
    for (let y = legTopJoin; y <= ankleBotY; y++) {
      const lt = (y - legTopJoin) / Math.max(1, ankleBotY - legTopJoin);
      const uMid = footOffsetU * lt;
      const halfLeg = Math.max(2, headRx * 0.42);
      for (let du = -Math.round(halfLeg); du <= Math.round(halfLeg); du++) {
        setPixel(f, Math.round(cx + (uMid + du) * dir), y, ...(isYouth ? p.sash : legCol), 255);
      }
    }
    // Articulated Gongbi boot (ankle cuff + forward toe)
    const bx = Math.round(cx + footOffsetU * dir);
    const byBot = footBotY - footLiftPx;
    const bH = byBot - (bootTopY - footLiftPx);
    fillEllipse(f, bx, Math.round(byBot - bH * 0.5), Math.max(3, Math.round(headRx * 0.48)), Math.max(2, Math.round(bH * 0.52)), bootCol);
    fillEllipse(
      f,
      Math.round(bx + dir * headRx * 0.34),
      byBot - Math.max(2, Math.round(bH * 0.25)),
      Math.max(3, Math.round(headRx * 0.44)),
      Math.max(2, Math.round(bH * 0.28)),
      bootCol
    );
  };

  const liftPx = Math.max(2, Math.round(fh * 0.015));
  if (step === 0 || step === 2) {
    drawLegAndBoot(-fw * 0.012, 0, true);
    drawLegAndBoot(fw * 0.018, 0, false);
  } else {
    const frontU = step === 1 ? fw * 0.048 : -fw * 0.036;
    const backU = step === 1 ? -fw * 0.042 : fw * 0.048;
    drawLegAndBoot(backU, step === -1 ? liftPx : 0, true);
    drawLegAndBoot(frontU, step === 1 ? liftPx : 0, false);
  }

  // 5. Forearm / Draped Wide Hanging Sleeve + Hand
  const armSwing = step === 1 ? fw * 0.036 : step === -1 ? -fw * 0.036 : step === 2 ? fw * 0.02 : 0;
  const sleeveStart = shoulderY + Math.round(totalH * 0.02);
  const sleeveEnd = waistY + Math.round(totalH * 0.06);
  const sleeveCol = isMiddle ? p.robeInner : p.robePrimary;
  for (let y = sleeveStart; y <= sleeveEnd; y++) {
    const st = (y - sleeveStart) / Math.max(1, sleeveEnd - sleeveStart);
    const armShift = armSwing * st;
    const halfS =
      fw * (isYouth || isMiddle ? 0.030 : 0.028 + st * 0.032);
    for (let dx = -Math.round(halfS); dx <= Math.round(halfS); dx++) {
      const x = Math.round(cx + (dx + armShift) * dir);
      const isCuff = (isYouth || isMiddle) && st >= 0.78;
      const isShade = dx < -halfS * 0.35;
      const col = isCuff ? p.trim : isShade ? p.robeShade : sleeveCol;
      setPixel(f, x, y, ...col, 255);
    }
  }
  fillEllipse(
    f,
    Math.round(cx + armSwing * dir),
    sleeveEnd + Math.max(2, Math.round(fh * 0.012)),
    Math.max(2, Math.round(headRx * 0.32)),
    Math.max(2, Math.round(headRx * 0.30)),
    p.skin
  );

  // 6. Canon Weapons (smooth scaled curves & hilts)
  if (isYoungAdult) {
    drawRoundedStroke(
      f,
      cx - dir * fw * 0.045,
      chinY + totalH * 0.02,
      cx - dir * fw * 0.16,
      waistY + totalH * 0.09,
      strokeR * 1.15,
      p.weaponMetal
    );
    fillEllipse(f, Math.round(cx - dir * fw * 0.065), Math.round(chinY + totalH * 0.04), Math.round(strokeR * 1.8), Math.round(strokeR * 1.4), p.weaponAccent);
  } else if (isElder) {
    const staffBaseX = cx + dir * (facing === 'left' ? fw * 0.095 : armSwing + fw * 0.095);
    const staffTopY = chinY + totalH * 0.03;
    const staffBotY = footBotY - fh * 0.015;
    let prevX = staffBaseX;
    let prevY = staffTopY;
    for (let i = 1; i <= 14; i++) {
      const tt = i / 14;
      const cy = staffTopY + (staffBotY - staffTopY) * tt;
      const cxCur = staffBaseX + Math.sin(tt * Math.PI * 2.2) * fw * 0.014 * dir;
      drawRoundedStroke(f, prevX, prevY, cxCur, cy, strokeR * 1.05, p.weaponMetal);
      prevX = cxCur;
      prevY = cy;
    }
    fillEllipse(f, Math.round(staffBaseX), Math.round(staffTopY - fh * 0.012), Math.round(strokeR * 2), Math.round(strokeR * 1.6), p.weaponMetal);
    drawRoundedStroke(
      f,
      cx - dir * fw * 0.03,
      waistY,
      cx - dir * fw * 0.17,
      hemY - fh * 0.02,
      strokeR * 1.1,
      p.weaponAccent
    );
  } else {
    drawRoundedStroke(
      f,
      cx + dir * armSwing,
      waistY,
      cx + dir * (armSwing - fw * 0.16),
      waistY + totalH * 0.20,
      strokeR * 1.1,
      p.weaponMetal
    );
    fillEllipse(f, Math.round(cx + dir * armSwing), waistY, Math.round(strokeR * 1.8), Math.round(strokeR * 1.6), p.weaponAccent);
  }

  return f;
}

/**
 * Renders Row 4 (Action / Combat / Technique 5-frame sequence).
 * For Jian Qingxuan: directly pixelizes all 4 actual Gongbi action figures from action_sheet.jpg + portrait salute!
 * For Sword Disciples: renders 5 dynamic martial sword/staff stances with curved Qi arcs at full 256x256 precision.
 */
function drawActionHighDetail(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  standDownRaw: PixelBuffer | null,
  actionIdx: number,
  fw: number,
  fh: number,
  heroPoses: PixelBuffer[],
  disciplePoses: { guard: PixelBuffer | null; slash: PixelBuffer | null; side: PixelBuffer | null }
): PixelBuffer {
  if (cfg.ageType === 'hero' && heroPoses.length > 0) {
    if (actionIdx < heroPoses.length) {
      return cloneBuffer(heroPoses[actionIdx]);
    }
    if (standDownRaw) {
      return animatePixelizedWalkFrame(standDownRaw, 2);
    }
  }

  if (disciplePoses.guard && disciplePoses.slash) {
    if (actionIdx === 0) {
      const windup = disciplePoses.side ?? standDownRaw;
      if (windup) return animatePixelizedWalkFrame(windup, 2);
    }
    if (actionIdx === 1) {
      return cloneBuffer(disciplePoses.guard);
    }
    if (actionIdx === 2) {
      return cloneBuffer(disciplePoses.slash);
    }
    if (actionIdx === 3) {
      return animatePixelizedWalkFrame(disciplePoses.slash, 1);
    }
    if (actionIdx === 4 && standDownRaw) {
      return cloneBuffer(standDownRaw);
    }
  }

  const stepPose: -1 | 0 | 1 | 2 =
    actionIdx === 1 ? -1 : actionIdx === 2 || actionIdx === 3 ? 1 : 2;
  const f =
    actionIdx === 0 || actionIdx === 4
      ? standDownRaw
        ? animatePixelizedWalkFrame(standDownRaw, actionIdx === 4 ? 0 : 2)
        : drawSideHighDetail(cfg, p, 'right', stepPose, fw, fh, disciplePoses.side, standDownRaw)
      : drawSideHighDetail(cfg, p, 'right', stepPose, fw, fh, disciplePoses.side, standDownRaw);

  const strokeR = Math.max(1.0, fw / 115);
  const cx = fw * 0.5;
  const handX = cx + fw * 0.06;
  const handY = fh * 0.46;

  if (actionIdx === 1) {
    drawRoundedStroke(f, handX, handY, handX - fw * 0.18, handY - fh * 0.18, strokeR * 1.15, p.weaponMetal);
    fillEllipse(f, Math.round(handX), Math.round(handY), Math.round(strokeR * 1.8), Math.round(strokeR * 1.8), p.weaponAccent);
  } else if (actionIdx === 2) {
    drawRoundedStroke(f, handX, handY, handX + fw * 0.24, handY - fh * 0.06, strokeR * 1.2, p.weaponMetal);
    let px = cx + fw * 0.15;
    let py = fh * 0.25;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      const nx = cx + fw * (0.15 + Math.sin(t * Math.PI) * 0.18);
      const ny = fh * (0.25 + t * 0.42);
      drawRoundedStroke(f, px, py, nx, ny, strokeR * (1.15 - Math.abs(t - 0.5) * 0.65), i % 2 === 0 ? p.weaponMetal : p.weaponAccent);
      px = nx;
      py = ny;
    }
  } else if (actionIdx === 3) {
    drawRoundedStroke(f, handX, handY + fh * 0.03, handX + fw * 0.22, handY + fh * 0.13, strokeR * 1.15, p.weaponMetal);
    fillEllipse(f, Math.round(handX), Math.round(handY + fh * 0.03), Math.round(strokeR * 1.8), Math.round(strokeR * 1.8), p.weaponAccent);
  }

  return f;
}

function drawAction16x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  actionIdx: number
): PixelBuffer {
  const step: -1 | 0 | 1 = actionIdx === 1 ? -1 : actionIdx === 2 || actionIdx === 3 ? 1 : 0;
  const f =
    actionIdx === 0 || actionIdx === 4
      ? drawDown16x32(cfg, p, step)
      : drawSide16x32(cfg, p, 'right', step);
  if (actionIdx === 2) {
    setPixel(f, 13, 14, ...p.weaponMetal);
    setPixel(f, 14, 15, ...p.weaponAccent);
    setPixel(f, 14, 16, ...p.weaponAccent);
    setPixel(f, 13, 17, ...p.weaponMetal);
  }
  return f;
}

function buildCharacterSpriteFramesTres(
  id: string,
  frameW: number,
  frameH: number
): string {
  const texPath = `res://assets/characters/${id}/${id}.png`;
  const lines: string[] = [];
  lines.push(`[gd_resource type="SpriteFrames" load_steps=${1 + CHAR_COLS * CHAR_ROWS + 1} format=3]`);
  lines.push('');
  lines.push(`[ext_resource type="Texture2D" path="${texPath}" id="1_sheet"]`);
  lines.push('');

  const rowNames: CharacterRowKey[] = ['down', 'left', 'right', 'up', 'action'];
  for (let r = 0; r < CHAR_ROWS; r++) {
    for (let c = 0; c < CHAR_COLS; c++) {
      lines.push(`[sub_resource type="AtlasTexture" id="AtlasTexture_${rowNames[r]}_${c}"]`);
      lines.push('atlas = ExtResource("1_sheet")');
      lines.push(`region = Rect2(${c * frameW}, ${r * frameH}, ${frameW}, ${frameH})`);
      lines.push('');
    }
  }

  lines.push('[resource]');
  const animBlocks: string[] = [];
  const dirs: Direction[] = ['down', 'left', 'right', 'up'];
  for (const d of dirs) {
    animBlocks.push(`{
"frames": [{
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_0")
}],
"loop": true,
"name": &"idle_${d}",
"speed": 5.0
}`);
    animBlocks.push(`{
"frames": [{
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_0")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_1")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_2")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_3")
}],
"loop": true,
"name": &"walk_${d}",
"speed": 8.0
}`);
    animBlocks.push(`{
"frames": [{
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_4")
}],
"loop": true,
"name": &"ready_${d}",
"speed": 5.0
}`);
  }

  animBlocks.push(`{
"frames": [{
"duration": 1.0,
"texture": SubResource("AtlasTexture_action_0")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_action_1")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_action_2")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_action_3")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_action_4")
}],
"loop": false,
"name": &"action",
"speed": 10.0
}`);

  lines.push(`animations = [${animBlocks.join(', ')}]`);
  lines.push('');
  return lines.join('\n');
}

function snapFrameBaselineAndCenter(frame: PixelBuffer, centerFeetHoriz = true): PixelBuffer {
  const fw = frame.width;
  const fh = frame.height;
  const outlined = applyTintedOutline(frame, 0.34);

  let maxOpaqueY = -1;
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      if (outlined.data[(y * fw + x) * 4 + 3] === 255 && y > maxOpaqueY) {
        maxOpaqueY = y;
      }
    }
  }

  let shifted = outlined;
  if (maxOpaqueY >= 0 && maxOpaqueY !== fh - 1) {
    const shiftY = fh - 1 - maxOpaqueY;
    const tmp = createBuffer(fw, fh);
    blitBuffer(tmp, outlined, 0, shiftY);
    shifted = enforceBinaryAlpha(tmp);
  }

  if (!centerFeetHoriz) {
    return enforceBinaryAlpha(shifted);
  }

  // Compute bottom foot centroid and gently nudge horizontally so both symmetric and wide-stride poses center cleanly
  const expectedCenter = (fw - 1) / 2;
  let xSum = 0;
  let xCnt = 0;
  const scanBand = Math.max(2, Math.round(fh * 0.03));
  for (let y = fh - scanBand; y <= fh - 1; y++) {
    for (let x = 0; x < fw; x++) {
      if (shifted.data[(y * fw + x) * 4 + 3] === 255) {
        xSum += x;
        xCnt++;
      }
    }
  }
  if (xCnt > 0) {
    const avgX = xSum / xCnt;
    const deltaX = Math.round(expectedCenter - avgX);
    const maxNudge = Math.max(6, Math.round(fw * 0.28));
    if (Math.abs(deltaX) >= 2 && Math.abs(deltaX) <= maxNudge) {
      const centered = createBuffer(fw, fh);
      blitBuffer(centered, shifted, deltaX, 0);
      return enforceBinaryAlpha(centered);
    }
  }

  return enforceBinaryAlpha(shifted);
}

export interface ConvertedCharacterResult {
  id: string;
  name: string;
  role: string;
  sourcePath: string;
  frameWidth: number;
  frameHeight: number;
  cols: number;
  rows: number;
  detailMode: CharacterDetailMode;
  sheet: PixelBuffer;
  paletteHex: string[];
  extractedFromOriginal: RGB[];
  tresContent: string;
}

export async function convertPilotCharacter(
  cfg: PilotCharacterConfig,
  detailMode: CharacterDetailMode = '256x256'
): Promise<ConvertedCharacterResult> {
  const { fw, fh } = getCharacterFrameDims(detailMode);
  const url = `/api/original?path=${encodeURIComponent(cfg.sourcePath)}`;
  const actionUrl = cfg.actionSheetPath
    ? `/api/original?path=${encodeURIComponent(cfg.actionSheetPath)}`
    : null;
  const backUrl = cfg.backViewPath
    ? `/api/original?path=${encodeURIComponent(cfg.backViewPath)}`
    : null;
  const turnUrl = cfg.turnaroundSheetPath
    ? `/api/original?path=${encodeURIComponent(cfg.turnaroundSheetPath)}`
    : null;
  const sampleMaxDim = fw >= 128 ? 512 : 384;

  const [
    extracted,
    origBmp,
    pose0Bmp,
    pose1Bmp,
    pose2Bmp,
    pose3Bmp,
    directBackBmp,
    turnSideBmp,
    turnBackBmp,
    turnSlashBmp,
    turnGuardBmp,
  ] = await Promise.all([
    extractPaletteFromOriginalUrl(url, 14),
    loadOriginalForeground(url, {
      maxDim: sampleMaxDim,
      stripWhiteBg: true,
      keepLargestComponent: true,
    }),
    actionUrl
      ? loadOriginalForeground(actionUrl, {
          crop: { x0: 0.01, y0: 0.01, x1: 0.45, y1: 0.49 },
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    actionUrl
      ? loadOriginalForeground(actionUrl, {
          crop: { x0: 0.48, y0: 0.01, x1: 0.99, y1: 0.49 },
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    actionUrl
      ? loadOriginalForeground(actionUrl, {
          crop: { x0: 0.01, y0: 0.50, x1: 0.47, y1: 0.99 },
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: false,
        })
      : Promise.resolve(null),
    actionUrl
      ? loadOriginalForeground(actionUrl, {
          crop: { x0: 0.50, y0: 0.50, x1: 0.99, y1: 0.99 },
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    backUrl
      ? loadOriginalForeground(backUrl, {
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.side,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.back,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.actionSlash,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: cfg.ageType === 'young_adult' || cfg.ageType === 'middle_aged',
        })
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.actionGuard,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        })
      : Promise.resolve(null),
  ]);

  const calibratedPalette = sampleCalibratedPalette(cfg, origBmp);
  const sheet = createBuffer(CHAR_COLS * fw, CHAR_ROWS * fh);
  const dirs: Direction[] = ['down', 'left', 'right', 'up'];

  const isSourcePixelized = detailMode !== '16x32';
  const padX = Math.max(2, Math.round(fw * 0.02));
  const padTop = Math.max(1, Math.round(fh * 0.015));
  const padBot = Math.max(1, Math.round(fh * 0.01));

  const pixelizeClean = (bmp: OriginalForegroundBitmap | null): PixelBuffer | null => {
    if (!isSourcePixelized || !bmp) return null;
    const raw = pixelizeForegroundWithInkDetail(bmp, fw, fh, {
      padLeft: padX,
      padRight: padX,
      padTop,
      padBottom: padBot,
      coverageThreshold: 0.34,
      inkContrastStrength: 0.44,
      fillInteriorGaps: true,
    });
    // Pre-quantize painterly wash into clean 15-color clusters prior to outline/walk transforms
    return quantizeBuffer(enforceBinaryAlpha(raw), 15);
  };

  const standDownRaw = pixelizeClean(origBmp);
  const heroActionPoses = [pose0Bmp, pose1Bmp, pose2Bmp, pose3Bmp]
    .map((b) => pixelizeClean(b))
    .filter((b): b is PixelBuffer => b !== null);
  const backViewRaw = pixelizeClean(directBackBmp ?? turnBackBmp);
  const sideSourceRaw = heroActionPoses[0] ?? pixelizeClean(turnSideBmp);
  const discipleActionPoses = {
    side: pixelizeClean(turnSideBmp),
    guard: pixelizeClean(turnGuardBmp),
    slash: pixelizeClean(turnSlashBmp),
  };

  const renderDirStep = (dir: Direction, step: -1 | 0 | 1 | 2): PixelBuffer => {
    let raw: PixelBuffer;
    if (!isSourcePixelized) {
      const clampedStep: -1 | 0 | 1 = step === 2 ? 0 : step;
      if (dir === 'down') raw = drawDown16x32(cfg, calibratedPalette, clampedStep);
      else if (dir === 'up') raw = drawUp16x32(cfg, calibratedPalette, clampedStep);
      else raw = drawSide16x32(cfg, calibratedPalette, dir, clampedStep);
    } else if (dir === 'down' && standDownRaw) {
      raw = animatePixelizedWalkFrame(standDownRaw, step);
    } else if (dir === 'up' && standDownRaw) {
      raw = drawUpHighDetail(cfg, calibratedPalette, standDownRaw, fw, fh, step, backViewRaw);
    } else {
      raw = drawSideHighDetail(
        cfg,
        calibratedPalette,
        dir === 'left' || dir === 'right' ? dir : 'right',
        step,
        fw,
        fh,
        sideSourceRaw,
        standDownRaw
      );
    }
    return snapFrameBaselineAndCenter(raw);
  };

  // Rows 0..3: down, left, right, up across 5 columns (0: stand, 1: left_step, 2: stand, 3: right_step, 4: ready)
  for (let r = 0; r < dirs.length; r++) {
    const dir = dirs[r];
    const standFrame = renderDirStep(dir, 0);
    const leftStepFrame = renderDirStep(dir, -1);
    const rightStepFrame = renderDirStep(dir, 1);
    const readyFrame = renderDirStep(dir, 2);

    blitBuffer(sheet, standFrame, 0 * fw, r * fh);
    blitBuffer(sheet, leftStepFrame, 1 * fw, r * fh);
    blitBuffer(sheet, cloneBuffer(standFrame), 2 * fw, r * fh);
    blitBuffer(sheet, rightStepFrame, 3 * fw, r * fh);
    blitBuffer(sheet, readyFrame, 4 * fw, r * fh);
  }

  // Row 4: 5-frame Action / Technique row
  for (let c = 0; c < CHAR_COLS; c++) {
    const rawAct = !isSourcePixelized
      ? drawAction16x32(cfg, calibratedPalette, c)
      : drawActionHighDetail(
          cfg,
          calibratedPalette,
          standDownRaw,
          c,
          fw,
          fh,
          heroActionPoses,
          discipleActionPoses
        );
    const snappedAct = snapFrameBaselineAndCenter(rawAct, false);
    blitBuffer(sheet, snappedAct, c * fw, 4 * fh);
  }

  const finalSheet = quantizeBuffer(enforceBinaryAlpha(sheet), 16);

  // Guarantee stand[0] === stand[2] pixel-for-pixel after quantization on movement rows 0..3
  for (let r = 0; r < dirs.length; r++) {
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const srcIdx = ((r * fh + y) * finalSheet.width + (0 * fw + x)) * 4;
        const dstIdx = ((r * fh + y) * finalSheet.width + (2 * fw + x)) * 4;
        finalSheet.data[dstIdx] = finalSheet.data[srcIdx];
        finalSheet.data[dstIdx + 1] = finalSheet.data[srcIdx + 1];
        finalSheet.data[dstIdx + 2] = finalSheet.data[srcIdx + 2];
        finalSheet.data[dstIdx + 3] = finalSheet.data[srcIdx + 3];
      }
    }
  }

  const info = inspectBuffer(finalSheet);

  return {
    id: cfg.id,
    name: cfg.name,
    role: cfg.role,
    sourcePath: cfg.sourcePath,
    frameWidth: fw,
    frameHeight: fh,
    cols: CHAR_COLS,
    rows: CHAR_ROWS,
    detailMode,
    sheet: finalSheet,
    paletteHex: info.hexPalette,
    extractedFromOriginal: extracted,
    tresContent: buildCharacterSpriteFramesTres(cfg.id, fw, fh),
  };
}

export async function convertAllPilotCharacters(
  detailMode: CharacterDetailMode = '256x256'
): Promise<ConvertedCharacterResult[]> {
  const results: ConvertedCharacterResult[] = [];
  for (const cfg of PILOT_CHARACTER_CONFIGS) {
    results.push(await convertPilotCharacter(cfg, detailMode));
  }
  return results;
}

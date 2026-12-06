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

export type CharacterDetailMode = '256x256';

export const CHAR_COLS = 8; // 8-frame seamless human gait cycle per direction (0: idle/neutral, 1..7: continuous stride)
export const CHAR_ROWS = 4; // 0: down, 1: left, 2: right, 3: up (4-row directional sheet)

export type Direction = 'down' | 'left' | 'right' | 'up';
export type CharacterRowKey = Direction;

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
  batch?: 'pilot' | 'remaining';
  sourcePath: string;
  actionSheetPath?: string;
  actionCrop?: NormalizedCropBox;
  backViewPath?: string;
  turnaroundSheetPath?: string;
  sideNativeFacing?: 'left' | 'right';
  turnaroundCrops?: {
    side: NormalizedCropBox;
    back: NormalizedCropBox;
  };
  frontCrop?: NormalizedCropBox;
  backCrop?: NormalizedCropBox;
  coatMaskMode?:
    | 'hero_blue'
    | 'jade_lotus_white'
    | 'young_adult'
    | 'middle_aged'
    | 'youth'
    | 'azure_cloud_white'
    | 'azure_cloud_navy';
  sideFlipSourceFirst?: boolean;
  legColorMode?: 'sash' | 'trouser';
  weaponOverShoulder?: boolean;
  backSlungSword?: boolean;
  elderHeldSword?: boolean;
  preservePaletteColors?: boolean;
  ageType: 'youth' | 'young_adult' | 'middle_aged' | 'elder' | 'hero';
  palette: CharacterPaletteSpec;
}

export const PILOT_CHARACTER_CONFIGS: PilotCharacterConfig[] = [
  {
    id: 'jian_qingxuan',
    name: 'Jian Qingxuan',
    role: 'Protagonist · Azure Sword Heir',
    batch: 'pilot',
    sourcePath: 'assets/02_protagonists/male_lin_qingxuan/portrait.jpg',
    actionSheetPath: 'assets/02_protagonists/male_lin_qingxuan/action_sheet.jpg',
    backViewPath: 'src/latest_assets/characters/jian_qingxuan.png',
    backCrop: { x0: 0.005, y0: 0.605, x1: 0.195, y1: 0.795 },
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
    sourcePath: 'src/latest_assets/characters/sword_disciple_youth.png',
    frontCrop: { x0: 0.005, y0: 0.005, x1: 0.195, y1: 0.195 },
    turnaroundSheetPath: 'src/latest_assets/characters/sword_disciple_youth.png',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.005, y0: 0.405, x1: 0.195, y1: 0.595 },
      back: { x0: 0.005, y0: 0.605, x1: 0.195, y1: 0.795 },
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
    sourcePath: 'src/latest_assets/characters/sword_disciple_young_adult.png',
    frontCrop: { x0: 0.005, y0: 0.005, x1: 0.195, y1: 0.195 },
    turnaroundSheetPath: 'src/latest_assets/characters/sword_disciple_young_adult.png',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.005, y0: 0.405, x1: 0.195, y1: 0.595 },
      back: { x0: 0.005, y0: 0.605, x1: 0.195, y1: 0.795 },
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
    sourcePath: 'src/latest_assets/characters/sword_disciple_middle_aged.png',
    frontCrop: { x0: 0.005, y0: 0.005, x1: 0.195, y1: 0.195 },
    turnaroundSheetPath: 'src/latest_assets/characters/sword_disciple_middle_aged.png',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.005, y0: 0.405, x1: 0.195, y1: 0.595 },
      back: { x0: 0.005, y0: 0.605, x1: 0.195, y1: 0.795 },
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
    sourcePath: 'src/latest_assets/characters/sword_disciple_elder.png',
    frontCrop: { x0: 0.005, y0: 0.005, x1: 0.195, y1: 0.195 },
    turnaroundSheetPath: 'src/latest_assets/characters/sword_disciple_elder.png',
    sideNativeFacing: 'right',
    turnaroundCrops: {
      side: { x0: 0.005, y0: 0.405, x1: 0.195, y1: 0.595 },
      back: { x0: 0.005, y0: 0.605, x1: 0.195, y1: 0.795 },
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

export const REMAINING_CHARACTER_CONFIGS: PilotCharacterConfig[] = [
  {
    id: 'su_lanqing',
    name: 'Su Lanqing',
    role: 'Protagonist · Jade Lotus Swordswoman',
    batch: 'remaining',
    sourcePath: 'assets/02_protagonists/female_su_lanqing/portrait.jpg',
    actionSheetPath: 'assets/02_protagonists/female_su_lanqing/action_sheet.jpg',
    actionCrop: { x0: 0.01, y0: 0.01, x1: 0.435, y1: 0.495 },
    sideNativeFacing: 'right',
    coatMaskMode: 'jade_lotus_white',
    preservePaletteColors: true,
    ageType: 'hero',
    palette: {
      skin: [244, 218, 200],
      skinShade: [208, 174, 154],
      hair: [36, 40, 44],
      hairLight: [78, 86, 92],
      eye: [34, 38, 44],
      robePrimary: [232, 236, 224],
      robeShade: [184, 198, 188],
      robeInner: [88, 106, 122],
      trim: [88, 156, 152],
      sash: [74, 124, 126],
      weaponMetal: [202, 234, 236],
      weaponAccent: [108, 206, 194],
      boot: [54, 64, 78],
    },
  },
  {
    id: 'azure_cloud_youth',
    name: 'Azure Cloud Disciple (Youth)',
    role: 'Azure Cloud Junior Initiate (C017)',
    batch: 'remaining',
    sourcePath: 'assets/06_characters/01_human_cultivators/azure_cloud_sword/C017_male_youth.png',
    coatMaskMode: 'youth',
    legColorMode: 'trouser',
    weaponOverShoulder: true,
    preservePaletteColors: true,
    ageType: 'youth',
    palette: {
      skin: [242, 210, 190],
      skinShade: [204, 166, 144],
      hair: [78, 62, 48],
      hairLight: [116, 94, 74],
      eye: [42, 38, 36],
      robePrimary: [234, 232, 224],
      robeShade: [186, 184, 174],
      robeInner: [226, 224, 214],
      trim: [142, 168, 138],
      sash: [122, 148, 118],
      weaponMetal: [174, 138, 98],
      weaponAccent: [128, 94, 62],
      boot: [72, 68, 64],
    },
  },
  {
    id: 'azure_cloud_young_adult',
    name: 'Azure Cloud Disciple (Young Adult)',
    role: 'Azure Cloud Inner-Sect Swordsman (C018)',
    batch: 'remaining',
    sourcePath: 'assets/06_characters/01_human_cultivators/azure_cloud_sword/C018_male_young_adult.png',
    coatMaskMode: 'azure_cloud_white',
    sideFlipSourceFirst: true,
    preservePaletteColors: true,
    ageType: 'young_adult',
    palette: {
      skin: [240, 212, 194],
      skinShade: [202, 168, 148],
      hair: [76, 62, 54],
      hairLight: [118, 98, 86],
      eye: [44, 38, 38],
      robePrimary: [232, 238, 238],
      robeShade: [182, 198, 202],
      robeInner: [222, 226, 228],
      trim: [124, 186, 184],
      sash: [72, 114, 122],
      weaponMetal: [198, 214, 222],
      weaponAccent: [108, 164, 168],
      boot: [54, 64, 78],
    },
  },
  {
    id: 'azure_cloud_middle_aged',
    name: 'Azure Cloud Disciple (Middle Aged)',
    role: 'Azure Cloud Senior Instructor (C019)',
    batch: 'remaining',
    sourcePath: 'assets/06_characters/01_human_cultivators/azure_cloud_sword/C019_male_middle_aged.png',
    coatMaskMode: 'azure_cloud_navy',
    backSlungSword: true,
    preservePaletteColors: true,
    ageType: 'middle_aged',
    palette: {
      skin: [228, 188, 160],
      skinShade: [188, 144, 118],
      hair: [52, 46, 44],
      hairLight: [86, 78, 74],
      eye: [38, 34, 36],
      robePrimary: [74, 82, 108],
      robeShade: [50, 56, 78],
      robeInner: [168, 194, 186],
      trim: [152, 182, 174],
      sash: [62, 66, 74],
      weaponMetal: [148, 154, 160],
      weaponAccent: [116, 106, 86],
      boot: [52, 54, 64],
    },
  },
  {
    id: 'azure_cloud_elder',
    name: 'Azure Cloud Disciple (Elder)',
    role: 'Azure Cloud Pavilion Elder (C020)',
    batch: 'remaining',
    sourcePath: 'assets/06_characters/01_human_cultivators/azure_cloud_sword/C020_male_elder.png',
    elderHeldSword: true,
    preservePaletteColors: true,
    ageType: 'elder',
    palette: {
      skin: [236, 204, 182],
      skinShade: [198, 160, 138],
      hair: [232, 236, 236],
      hairLight: [184, 192, 192],
      eye: [54, 58, 64],
      robePrimary: [218, 232, 226],
      robeShade: [172, 192, 184],
      robeInner: [156, 184, 174],
      trim: [138, 152, 148],
      sash: [176, 198, 190],
      weaponMetal: [196, 206, 208],
      weaponAccent: [142, 118, 76],
      boot: [118, 126, 128],
    },
  },
];

export const ALL_CHARACTER_CONFIGS: PilotCharacterConfig[] = [
  ...PILOT_CHARACTER_CONFIGS,
  ...REMAINING_CHARACTER_CONFIGS,
];

export function getCharacterFrameDims(_mode: CharacterDetailMode = '256x256'): { fw: number; fh: number } {
  return { fw: 256, fh: 256 };
}

function sampleCalibratedPalette(
  cfg: PilotCharacterConfig,
  bmp: OriginalForegroundBitmap | null
): CharacterPaletteSpec {
  if (!bmp || cfg.preservePaletteColors) return cfg.palette;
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
// HIGH-DETAIL 256x256 SOURCE-PIXELIZED RENDERER
// Directly converts untouched Gongbi artwork + preserves fold ink, accessories & human gait!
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
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface WalkPhasePose {
  // Normalized -1..+1 horizontal foot offset relative to center stride
  nearPos: number;
  farPos: number;
  // Normalized 0..1 vertical foot lift above floor
  nearLift: number;
  farLift: number;
  // Normalized -1..+1 torso bob (+ rises on passing, - lowers on contact)
  bodyBob: number;
  // Normalized -1..+1 arm/sleeve counter-swing
  armSwing: number;
}

// 8-frame human gait cycle: Col 0 = calm neutral stance, Cols 1..7 = continuous full 2-step cycle
const HUMAN_WALK_POSES: readonly WalkPhasePose[] = [
  { nearPos: 0.22, farPos: -0.22, nearLift: 0.00, farLift: 0.00, bodyBob: 0.00, armSwing: 0.00 },
  { nearPos: 0.65, farPos: -0.50, nearLift: 0.65, farLift: 0.00, bodyBob: 0.45, armSwing: -0.55 },
  { nearPos: 1.00, farPos: -0.92, nearLift: 0.00, farLift: 0.00, bodyBob: -0.55, armSwing: -1.00 },
  { nearPos: 0.48, farPos: -0.35, nearLift: 0.00, farLift: 0.68, bodyBob: 0.25, armSwing: -0.45 },
  { nearPos: -0.05, farPos: 0.12, nearLift: 0.00, farLift: 0.92, bodyBob: 0.55, armSwing: 0.10 },
  { nearPos: -0.55, farPos: 0.65, nearLift: 0.00, farLift: 0.65, bodyBob: 0.45, armSwing: 0.55 },
  { nearPos: -0.92, farPos: 1.00, nearLift: 0.00, farLift: 0.00, bodyBob: -0.55, armSwing: 1.00 },
  { nearPos: -0.35, farPos: 0.48, nearLift: 0.68, farLift: 0.00, bodyBob: 0.25, armSwing: 0.45 },
];

function getAlphaBounds(buf: PixelBuffer): { minY: number; maxY: number; minX: number; maxX: number } {
  let minY = buf.height;
  let maxY = -1;
  let minX = buf.width;
  let maxX = -1;
  for (let y = 0; y < buf.height; y++) {
    for (let x = 0; x < buf.width; x++) {
      if (buf.data[(y * buf.width + x) * 4 + 3] > 0) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  return {
    minY: minY < buf.height ? minY : 0,
    maxY: maxY >= 0 ? maxY : buf.height - 1,
    minX: minX < buf.width ? minX : 0,
    maxX: maxX >= 0 ? maxX : buf.width - 1,
  };
}

function findLegSplitX(buf: PixelBuffer, minY: number, maxY: number): number {
  const fw = buf.width;
  const totalH = Math.max(16, maxY - minY);
  const scanTop = Math.max(0, minY + Math.round(totalH * 0.78));
  const scanBot = Math.min(buf.height - 1, maxY - 1);

  let xSum = 0;
  let xCnt = 0;
  for (let y = minY + Math.round(totalH * 0.28); y <= minY + Math.round(totalH * 0.52); y++) {
    for (let x = 0; x < fw; x++) {
      if (buf.data[(y * fw + x) * 4 + 3] > 0) {
        xSum += x;
        xCnt++;
      }
    }
  }
  const bodyCenter = xCnt > 0 ? xSum / xCnt : fw * 0.5;
  const lo = Math.max(1, Math.round(bodyCenter - fw * 0.14));
  const hi = Math.min(fw - 2, Math.round(bodyCenter + fw * 0.14));

  let bestX = Math.round(bodyCenter);
  let bestScore = Infinity;
  for (let x = lo; x <= hi; x++) {
    let colOpaque = 0;
    for (let y = scanTop; y <= scanBot; y++) {
      if (buf.data[(y * fw + x) * 4 + 3] > 0) colOpaque++;
    }
    const centerPenalty = Math.abs(x - bodyCenter) * 0.22;
    const score = colOpaque + centerPenalty;
    if (score < bestScore) {
      bestScore = score;
      bestX = x;
    }
  }
  return bestX;
}

/**
 * Animates Front/Back human walking across 8 seamless phases:
 * keeps each boot completely solid & undeformed across its entire width (never shearing inner vs outer edges),
 * smoothly compresses only the shin above the boot on lift, adds subtle arm/sleeve swing and torso bob.
 */
function animateFrontBackHumanWalkFrame(
  standRaw: PixelBuffer,
  col: number
): PixelBuffer {
  const pose = HUMAN_WALK_POSES[col % HUMAN_WALK_POSES.length];
  if (col === 0) return cloneBuffer(standRaw);

  const fw = standRaw.width;
  const fh = standRaw.height;
  const out = createBuffer(fw, fh);
  const { minY, maxY } = getAlphaBounds(standRaw);
  const totalH = Math.max(20, maxY - minY);
  const splitX = findLegSplitX(standRaw, minY, maxY);

  const shoulderY = minY + totalH * 0.28;
  const hipY = minY + totalH * 0.58;
  const bootTopY = Math.min(maxY - Math.max(2, Math.round(fh * 0.035)), minY + totalH * 0.87);

  // Detect whether lower garment is an Elder floor-length closed robe covering legs at splitX
  let splitOpaqueAtAnkle = 0;
  for (let y = Math.round(minY + totalH * 0.78); y <= Math.round(bootTopY); y++) {
    if (standRaw.data[(y * fw + splitX) * 4 + 3] > 0) splitOpaqueAtAnkle++;
  }
  const hasClosedHem =
    splitOpaqueAtAnkle >= Math.max(3, Math.round((bootTopY - (minY + totalH * 0.78)) * 0.7));

  const bobAmp = Math.max(1, fh * 0.011);
  const liftAmp = hasClosedHem ? Math.max(1.5, fh * 0.022) : Math.max(2, fh * 0.036);
  const swingHorizAmp = Math.max(1, fw * 0.014);
  const hipSway = pose.armSwing * Math.max(0.8, fw * 0.007);

  const leftLift = pose.nearLift * liftAmp;
  const rightLift = pose.farLift * liftAmp;
  const bobOffset = pose.bodyBob * bobAmp;
  // Subtle stride contact heel weight emphasis so Col 2 vs Col 6 remain distinct even when both feet touch ground
  const leftPlantShift = pose.nearLift === 0 && pose.farLift === 0 ? pose.nearPos * 0.75 : 0;
  const rightPlantShift = pose.nearLift === 0 && pose.farLift === 0 ? pose.farPos * 0.75 : 0;

  for (let y = 0; y < fh; y++) {
    const upperW = 1 - smoothstep(hipY, bootTopY, y);
    const armVertW =
      smoothstep(shoulderY, shoulderY + totalH * 0.14, y) *
      (1 - smoothstep(hipY, hipY + totalH * 0.12, y));
    // Smooth leg compression only from hip down to bootTopY; below bootTopY lift stays flat at 1.0 (solid boot!)
    const legLiftProfile = hasClosedHem
      ? smoothstep(bootTopY - totalH * 0.03, bootTopY + 1, y)
      : smoothstep(hipY + totalH * 0.06, bootTopY, y);

    for (let x = 0; x < fw; x++) {
      const distFromSplit = Math.abs(x - splitX) / Math.max(1, fw * 0.5);
      const isArmCol = smoothstep(0.16, 0.32, distFromSplit);
      const isLeftHalf = x < splitX;

      let srcY = y + bobOffset * upperW;
      let srcX = x - hipSway * upperW;

      // Subtle opposite arm/sleeve swing
      if (armVertW > 0 && isArmCol > 0) {
        const armDir = isLeftHalf ? 1 : -1;
        srcY -= pose.armSwing * armDir * bobAmp * 1.05 * armVertW * isArmCol;
        srcX -= pose.armSwing * swingHorizAmp * 0.55 * armVertW * isArmCol;
      }

      // Lift left vs right foot rigidly as a solid boot block (zero inner-edge shear!)
      const sideLift = isLeftHalf ? leftLift : rightLift;
      const sideShift = isLeftHalf ? leftPlantShift : rightPlantShift;
      if (legLiftProfile > 0 && (x !== splitX || !hasClosedHem)) {
        if (sideLift > 0) srcY += sideLift * legLiftProfile;
        if (sideShift !== 0) srcY += sideShift * legLiftProfile;
      }

      const sx = Math.round(srcX);
      const sy = Math.round(srcY);
      if (sx < 0 || sx >= fw || sy < 0 || sy >= fh) continue;
      const [r, g, b, a] = getPixel(standRaw, sx, sy);
      if (a > 0) setPixel(out, x, y, r, g, b, a);
    }
  }
  fillSmallEnclosedHolesInBuffer(out, 24);
  return out;
}

function fillSmallEnclosedHolesInBuffer(buf: PixelBuffer, maxHoleArea: number): void {
  const w = buf.width;
  const h = buf.height;
  const ext = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const pushExt = (x: number, y: number) => {
    const p = y * w + x;
    if (!ext[p] && buf.data[p * 4 + 3] === 0) {
      ext[p] = 1;
      q[qTail++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    pushExt(x, 0);
    pushExt(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushExt(0, y);
    pushExt(w - 1, y);
  }
  while (qHead < qTail) {
    const p = q[qHead++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) pushExt(x - 1, y);
    if (x + 1 < w) pushExt(x + 1, y);
    if (y > 0) pushExt(x, y - 1);
    if (y + 1 < h) pushExt(x, y + 1);
  }

  const vis = new Uint8Array(w * h);
  for (let sy = 1; sy < h - 1; sy++) {
    for (let sx = 1; sx < w - 1; sx++) {
      const sp = sy * w + sx;
      if (buf.data[sp * 4 + 3] !== 0 || ext[sp] || vis[sp]) continue;
      const comp: number[] = [sp];
      vis[sp] = 1;
      let ch = 0;
      while (ch < comp.length) {
        const cp = comp[ch++];
        const cx = cp % w;
        const cy = (cp - cx) / w;
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const np = ny * w + nx;
          if (!vis[np] && !ext[np] && buf.data[np * 4 + 3] === 0) {
            vis[np] = 1;
            comp.push(np);
          }
        }
      }
      if (comp.length <= maxHoleArea) {
        let remaining = comp.slice();
        for (let pass = 0; pass < 10 && remaining.length > 0; pass++) {
          const nextRem: number[] = [];
          const updates: Array<{ x: number; y: number; r: number; g: number; b: number }> = [];
          for (const cp of remaining) {
            const cx = cp % w;
            const cy = (cp - cx) / w;
            let sr = 0;
            let sg = 0;
            let sb = 0;
            let cnt = 0;
            for (const [dx, dy] of [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ] as const) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
              const ni = (ny * w + nx) * 4;
              if (buf.data[ni + 3] > 0) {
                sr += buf.data[ni];
                sg += buf.data[ni + 1];
                sb += buf.data[ni + 2];
                cnt++;
              }
            }
            if (cnt > 0) {
              updates.push({
                x: cx,
                y: cy,
                r: Math.round(sr / cnt),
                g: Math.round(sg / cnt),
                b: Math.round(sb / cnt),
              });
            } else {
              nextRem.push(cp);
            }
          }
          for (const u of updates) {
            setPixel(buf, u.x, u.y, u.r, u.g, u.b, 255);
          }
          remaining = nextRem;
        }
      }
    }
  }
}

/**
 * Dual-Keyframe Whole-Limb Side Human Walk Animator (`col = 0..7` at 256×256):
 * 1) Extracts strictly contiguous horizontal leg tubes (NO per-pixel color thresholds -> zero black coat holes or confetti).
 * 2) Never slices the boot from the shin at the ankle — each limb rotates as one continuous, solid whole limb
 *    around the hip socket.
 * 3) Matches natural leading-limb geometry (`frontLegSrc`) to whichever leg is stepping forward and natural
 *    trailing-limb geometry (`backLegSrc`) to whichever leg is pushing off behind (with realistic depth shading
 *    on the far leg), capping max rotation to <= 13 degrees so ankles & boots stay 100% anatomically unbroken!
 */
function animateSideHumanWalkFrame(
  sideRawRight: PixelBuffer,
  col: number,
  ageType: PilotCharacterConfig['ageType'] = 'hero',
  coatMaskMode?: PilotCharacterConfig['coatMaskMode'],
  elderHeldSword = false
): PixelBuffer {
  const pose = HUMAN_WALK_POSES[col % HUMAN_WALK_POSES.length];
  const fw = sideRawRight.width;
  const fh = sideRawRight.height;
  const { minY, maxY } = getAlphaBounds(sideRawRight);
  const totalH = Math.max(20, maxY - minY);
  const isElderRobe = ageType === 'elder';

  const shoulderY = Math.round(minY + totalH * 0.25);
  const hipY = Math.round(
    minY + totalH * (isElderRobe ? 0.88 : ageType === 'youth' ? 0.585 : 0.56)
  );
  const ankleRefY = Math.min(
    maxY - Math.max(4, Math.round(fh * 0.045)),
    Math.round(minY + totalH * 0.895)
  );
  const splitX = findLegSplitX(sideRawRight, minY, maxY);

  const bobAmp = Math.max(1, fh * 0.011);
  const bodyBobY = Math.round(pose.bodyBob * bobAmp);

  // Measure horizontal body torso center around waist/hip
  let hipXSum = 0;
  let hipXCnt = 0;
  for (let y = Math.round(minY + totalH * 0.42); y <= Math.round(minY + totalH * 0.56); y++) {
    for (let x = 0; x < fw; x++) {
      if (sideRawRight.data[(y * fw + x) * 4 + 3] > 0) {
        hipXSum += x;
        hipXCnt++;
      }
    }
  }
  const torsoCenterX = hipXCnt > 0 ? hipXSum / hipXCnt : splitX;

  // Special clean handling for Elder floor-length closed robes + intact front wooden staff
  if (isElderRobe) {
    // Lower robe hem cut right onto peeking shoes so the blue inner robe hem itself stays 100% solid
    const robeHemY = Math.min(
      maxY - Math.max(3, Math.round(fh * 0.030)),
      Math.round(minY + totalH * 0.945)
    );
    // Find clean transparent gap column immediately to the left of Elder's wooden staff (scan right -> left)
    let staffGapX = fw;
    if (!elderHeldSword) {
      const scanLo = Math.max(0, Math.round(splitX + fw * 0.05));
      const scanHi = Math.min(fw - 1, Math.round(splitX + fw * 0.28));
      let seenStaff = false;
      let bestColCount = Infinity;
      for (let x = scanHi; x >= scanLo; x--) {
        let colCount = 0;
        for (let y = Math.round(minY + totalH * 0.72); y <= maxY - 1; y++) {
          if (sideRawRight.data[(y * fw + x) * 4 + 3] > 0) colCount++;
        }
        if (colCount > 0) {
          seenStaff = true;
        } else if (seenStaff) {
          staffGapX = x;
          break;
        }
        if (seenStaff && colCount < bestColCount) {
          bestColCount = colCount;
          staffGapX = x;
        }
      }
    }

    const torsoBuf = createBuffer(fw, fh);
    const backBootBuf = createBuffer(fw, fh);
    const frontBootBuf = createBuffer(fw, fh);

    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const [r, g, b, a] = getPixel(sideRawRight, x, y);
        if (a === 0) continue;
        const isFrontStaff = x >= staffGapX;
        if (y < robeHemY || isFrontStaff) {
          setPixel(torsoBuf, x, y, r, g, b, a);
        } else if (x < splitX) {
          setPixel(backBootBuf, x, y, r, g, b, a);
        } else {
          setPixel(frontBootBuf, x, y, r, g, b, a);
        }
      }
    }

    // Extend boots 4px up under robeHemY so upward bodyBobY never opens a horizontal slit under the robe hem
    const hemExt = Math.max(3, Math.round(fh * 0.016));
    for (const bBuf of [backBootBuf, frontBootBuf]) {
      for (let x = 0; x < fw; x++) {
        const [r, g, b, a] = getPixel(bBuf, x, robeHemY);
        if (a === 0) continue;
        for (let dy = 1; dy <= hemExt; dy++) {
          const yy = robeHemY - dy;
          if (yy >= 0 && getPixel(bBuf, x, yy)[3] === 0) {
            setPixel(bBuf, x, yy, r, g, b, a);
          }
        }
      }
    }

    const out = createBuffer(fw, fh);
    const strideShift = fw * 0.030;
    const liftAmpElder = Math.max(1.5, fh * 0.020);
    blitBuffer(
      out,
      backBootBuf,
      Math.round(pose.farPos * strideShift),
      Math.round(-pose.farLift * liftAmpElder)
    );
    blitBuffer(
      out,
      frontBootBuf,
      Math.round(pose.nearPos * strideShift),
      Math.round(-pose.nearLift * liftAmpElder)
    );
    for (let y = 0; y < fh; y++) {
      const hemT = smoothstep(hipY - totalH * 0.18, maxY, y);
      const swayX = pose.armSwing * fw * 0.010 * hemT;
      for (let x = 0; x < fw; x++) {
        const sx = Math.round(x - swayX);
        const sy = Math.round(y - bodyBobY * (1 - hemT * 0.45));
        if (sx < 0 || sx >= fw || sy < 0 || sy >= fh) continue;
        const [r, g, b, a] = getPixel(torsoBuf, sx, sy);
        if (a > 0) setPixel(out, x, y, r, g, b, a);
      }
    }
    return out;
  }

  // Measure ankle centroids & foot bounding boxes on each side of splitX
  let backAnkleSum = 0, backAnkleCnt = 0;
  let frontAnkleSum = 0, frontAnkleCnt = 0;
  let backFootMinX = fw, backFootMaxX = -1;
  let frontFootMinX = fw, frontFootMaxX = -1;

  for (let y = ankleRefY - Math.max(3, Math.round(fh * 0.02)); y <= maxY; y++) {
    for (let x = 0; x < fw; x++) {
      if (sideRawRight.data[(y * fw + x) * 4 + 3] === 0) continue;
      const inAnkleBand = y <= ankleRefY + 2;
      if (x < splitX) {
        if (x < backFootMinX) backFootMinX = x;
        if (x > backFootMaxX) backFootMaxX = x;
        if (inAnkleBand) {
          backAnkleSum += x;
          backAnkleCnt++;
        }
      } else {
        if (x < frontFootMinX) frontFootMinX = x;
        if (x > frontFootMaxX) frontFootMaxX = x;
        if (inAnkleBand) {
          frontAnkleSum += x;
          frontAnkleCnt++;
        }
      }
    }
  }

  const backAnkleX = backAnkleCnt > 0 ? backAnkleSum / backAnkleCnt : splitX - fw * 0.08;
  const frontAnkleX = frontAnkleCnt > 0 ? frontAnkleSum / frontAnkleCnt : splitX + fw * 0.08;
  const midFeetX = (backAnkleX + frontAnkleX) * 0.5;
  const hipX = Math.round(midFeetX * 0.65 + torsoCenterX * 0.35);

  const backHipX = hipX - fw * 0.012;
  const frontHipX = hipX + fw * 0.012;
  const legLen = Math.max(12, ankleRefY - hipY);

  // Build intact Coat + Scabbard + Sword overlay mask (protecting ALL coat folds, silver embroidery,
  // hanging hands/sleeves, and weapons so legs NEVER tear holes out of coats or swords!)
  const coatSwordOverlay = new Uint8Array(fw * fh);
  const bootZoneTop = Math.round(minY + totalH * 0.78);
  const middleCoatMaxY = Math.round(minY + totalH * 0.875);
  const coatLimitY =
    ageType === 'young_adult'
      ? Math.max(ankleRefY + 2, Math.round(minY + totalH * 0.925))
      : ageType === 'middle_aged'
        ? middleCoatMaxY
        : coatMaskMode === 'jade_lotus_white'
          ? Math.round(minY + totalH * 0.875)
          : Math.round(minY + totalH * 0.865);

  if (ageType === 'hero' || ageType === 'young_adult' || ageType === 'middle_aged') {
    const rawOverlay = new Uint8Array(fw * fh);
    const isJadeLotus = coatMaskMode === 'jade_lotus_white';
    const isAzureWhite = coatMaskMode === 'azure_cloud_white';
    const isAzureNavy = coatMaskMode === 'azure_cloud_navy';
    for (let y = hipY; y <= coatLimitY; y++) {
      for (let x = 0; x < fw; x++) {
        const i = (y * fw + x) * 4;
        if (sideRawRight.data[i + 3] === 0) continue;
        const r = sideRawRight.data[i];
        const g = sideRawRight.data[i + 1];
        const b = sideRawRight.data[i + 2];
        const luma = r * 0.299 + g * 0.587 + b * 0.114;

        if (isAzureWhite) {
          const isTealTrim = (g - r >= 8 || b - r >= 10) && luma >= 96;
          const isWhiteRobe = y < Math.round(minY + totalH * 0.895) && luma >= 152;
          const isSideSword = y >= hipY && x > splitX + fw * 0.11 && luma >= 120;
          if (isTealTrim || isWhiteRobe || isSideSword) rawOverlay[y * fw + x] = 1;
        } else if (isAzureNavy) {
          const isNavyCoat = y < middleCoatMaxY && b >= r + 4 && luma < 145;
          const isOuterSword = y < middleCoatMaxY && (x < backHipX - fw * 0.045 || x > splitX + fw * 0.11);
          if (isNavyCoat || isOuterSword) rawOverlay[y * fw + x] = 1;
        } else if (isJadeLotus) {
          const isTealTrim = (g - r >= 12 || b - r >= 16) && luma >= 92;
          const isCreamCoat = y < coatLimitY - 2 && luma >= 186 && Math.abs(r - b) < 30;
          const isSwordBlade = y >= hipY && b - r >= 6 && luma >= 165;
          if (isTealTrim || isCreamCoat || isSwordBlade) rawOverlay[y * fw + x] = 1;
        } else if (ageType === 'hero') {
          const isCyanSword = g - r >= 10 && b - r >= 8 && luma >= 96;
          const isBlueCoat = y < bootZoneTop + 8 && b - r >= 28 && luma >= 32 && luma <= 156;
          if (isCyanSword || isBlueCoat) rawOverlay[y * fw + x] = 1;
        } else if (ageType === 'young_adult') {
          const isGreenCoat = g - r >= 6 && g >= b - 1 && luma >= 48 && luma <= 218;
          const isGoldTassel = r - b >= 20 && g - b >= 12;
          if (isGreenCoat || isGoldTassel) rawOverlay[y * fw + x] = 1;
        } else {
          const isWarmBrownCoat = y < middleCoatMaxY && r - b >= 6 && luma >= 40 && luma <= 195;
          const isRearScabbard = x < backHipX - fw * 0.045 && y < middleCoatMaxY;
          if (isWarmBrownCoat || isRearScabbard) rawOverlay[y * fw + x] = 1;
        }
      }
    }

    // Flood-fill from coat seeds through adjacent coat embroidery, trims & dark folds (stopping at trousers & leather boots!)
    coatSwordOverlay.set(rawOverlay);
    const fq = new Int32Array(fw * fh);
    let fqHead = 0;
    let fqTail = 0;
    for (let y = hipY; y <= coatLimitY; y++) {
      for (let x = 0; x < fw; x++) {
        const idx = y * fw + x;
        if (coatSwordOverlay[idx]) fq[fqTail++] = idx;
      }
    }
    const inkProtectLimit =
      ageType === 'young_adult' || isJadeLotus || isAzureWhite
        ? coatLimitY
        : ageType === 'middle_aged'
          ? middleCoatMaxY
          : bootZoneTop + 8;
    while (fqHead < fqTail) {
      const p = fq[fqHead++];
      const px = p % fw;
      const py = (p - px) / fw;
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ] as const) {
        const nx = px + dx;
        const ny = py + dy;
        if (nx < 0 || nx >= fw || ny < hipY || ny > inkProtectLimit) continue;
        const np = ny * fw + nx;
        if (coatSwordOverlay[np]) continue;
        const ni = np * 4;
        if (sideRawRight.data[ni + 3] === 0) continue;
        const r = sideRawRight.data[ni];
        const g = sideRawRight.data[ni + 1];
        const b = sideRawRight.data[ni + 2];
        const luma = r * 0.299 + g * 0.587 + b * 0.114;

        // Never flood onto trousers or lower leather boots
        if (isAzureWhite) {
          const isBootDark = ny >= bootZoneTop - 4 && luma < 105;
          if (isBootDark) continue;
          if (luma >= 132 || g - r >= 8 || ny < bootZoneTop - 4) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        } else if (isAzureNavy) {
          const isMintTrouser = luma >= 146 && g >= r;
          const isBootDark = ny >= bootZoneTop - 2 && luma < 78;
          if (isMintTrouser || isBootDark) continue;
          if (b >= r + 2 || luma < 126) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        } else if (isJadeLotus) {
          const isSlateTrouser = luma >= 72 && luma <= 156 && b - r >= 4 && b - r <= 34 && Math.abs(g - r) <= 20;
          const isBootDark = ny >= bootZoneTop - 2 && luma < 74;
          if (isSlateTrouser || isBootDark) continue;
          if (luma >= 175 || g - r >= 12 || b - r >= 18 || luma < 78) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        } else if (ageType === 'hero') {
          const isTrouserWhite = luma >= 162 && b - r < 28;
          const isBootDark = ny >= bootZoneTop - 2 && luma < 72 && b - r < 16;
          if (isTrouserWhite || isBootDark) continue;
          if (b - r >= 18 || luma < 110) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        } else if (ageType === 'young_adult') {
          const inRearCoatFlare = nx < backFootMinX + 4 && ny < coatLimitY - 2;
          const isTrouserWhite = !inRearCoatFlare && luma >= 204 && g - r < 8;
          const isBootDark = ny >= bootZoneTop - 2 && luma < 76;
          if (isTrouserWhite || isBootDark) continue;
          if (inRearCoatFlare || g - r >= 6 || luma < 126) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        } else {
          const isBlueTrouser = b > r + 4 && luma > 92;
          const isBootDark = ny >= bootZoneTop - 2 && luma < 72;
          if (isBlueTrouser || isBootDark) continue;
          if (r >= b - 2 || luma < 120) {
            coatSwordOverlay[np] = 1;
            fq[fqTail++] = np;
          }
        }
      }
    }
  } else if (ageType === 'youth') {
    const rawScab = new Uint8Array(fw * fh);
    const scabMaxY = Math.round(minY + totalH * 0.72);
    for (let y = hipY; y <= scabMaxY; y++) {
      for (let x = 0; x < Math.round(backHipX - fw * 0.035); x++) {
        const i = (y * fw + x) * 4;
        if (sideRawRight.data[i + 3] === 0) continue;
        const r = sideRawRight.data[i];
        const g = sideRawRight.data[i + 1];
        const b = sideRawRight.data[i + 2];
        const luma = r * 0.299 + g * 0.587 + b * 0.114;
        if (r - b >= 10 && luma < 185) {
          rawScab[y * fw + x] = 1;
        }
      }
    }
    coatSwordOverlay.set(rawScab);
    for (let pass = 0; pass < 2; pass++) {
      const snap = new Uint8Array(coatSwordOverlay);
      for (let y = hipY; y <= scabMaxY + 2; y++) {
        for (let x = 1; x < Math.round(backHipX - fw * 0.025); x++) {
          const idx = y * fw + x;
          if (snap[idx]) continue;
          const i = idx * 4;
          if (sideRawRight.data[i + 3] === 0) continue;
          const luma =
            sideRawRight.data[i] * 0.299 +
            sideRawRight.data[i + 1] * 0.587 +
            sideRawRight.data[i + 2] * 0.114;
          if (luma > 135) continue;
          if (
            snap[(y - 1) * fw + x] ||
            snap[(y + 1) * fw + x] ||
            snap[y * fw + (x - 1)] ||
            snap[y * fw + (x + 1)]
          ) {
            coatSwordOverlay[idx] = 1;
          }
        }
      }
    }
  }

  // Extract strictly vertically-connected leg tube masks from ankle upward (never jumping air gaps onto coats or hands!)
  const backMask = new Uint8Array(fw * fh);
  const frontMask = new Uint8Array(fw * fh);
  const backRowRight = new Int16Array(fh).fill(-1);

  const traceContiguousLegMask = (
    mask: Uint8Array,
    ankleX: number,
    hipCx: number,
    footMinX: number,
    footMaxX: number,
    isBack: boolean
  ) => {
    const sideMinX = isBack ? Math.max(0, footMinX - 3) : Math.max(splitX, footMinX - 3);
    const sideMaxX = isBack ? Math.min(splitX - 1, footMaxX + 3) : Math.min(fw - 1, footMaxX + 3);

    let prevL = sideMaxX;
    let prevR = sideMinX;
    for (let y = ankleRefY; y <= maxY; y++) {
      for (let x = sideMinX; x <= sideMaxX; x++) {
        if (sideRawRight.data[(y * fw + x) * 4 + 3] > 0) {
          mask[y * fw + x] = 1;
          if (y === ankleRefY) {
            if (x < prevL) prevL = x;
            if (x > prevR) prevR = x;
          }
          if (isBack && x > backRowRight[y]) backRowRight[y] = x;
        }
      }
    }
    if (prevR < prevL) {
      prevL = Math.max(0, Math.round(ankleX - fw * 0.04));
      prevR = Math.min(fw - 1, Math.round(ankleX + fw * 0.04));
    }

    for (let y = ankleRefY - 1; y >= hipY; y--) {
      const t = Math.max(0, Math.min(1, (y - hipY) / legLen));
      const axisX = Math.round(hipCx + (ankleX - hipCx) * t);
      const baseW = ageType === 'hero' ? 0.125 : ageType === 'youth' ? 0.105 : 0.100;
      const maxHalfW = Math.round(fw * (baseW - t * 0.025));

      const clampL = isBack
        ? Math.max(0, axisX - maxHalfW)
        : Math.max(
            y >= bootZoneTop ? splitX : Math.max(splitX - Math.round(fw * 0.03), backRowRight[y] >= 0 ? backRowRight[y] + 2 : splitX),
            axisX - maxHalfW
          );
      const clampR = isBack
        ? Math.min(y >= bootZoneTop ? splitX - 1 : splitX + 2, axisX + maxHalfW)
        : Math.min(fw - 1, axisX + maxHalfW);

      // Find runs on row y that overlap [prevL - 4, prevR + 4] without crossing empty air!
      const ovL = Math.max(clampL, prevL - 4);
      const ovR = Math.min(clampR, prevR + 4);
      let seedRuns: Array<[number, number]> = [];
      let curStart = -1;
      for (let x = clampL; x <= clampR; x++) {
        const opaque = sideRawRight.data[(y * fw + x) * 4 + 3] > 0;
        if (opaque && curStart === -1) curStart = x;
        if ((!opaque || x === clampR) && curStart !== -1) {
          const curEnd = opaque && x === clampR ? x : x - 1;
          if (curEnd >= ovL && curStart <= ovR) {
            seedRuns.push([curStart, curEnd]);
          }
          curStart = -1;
        }
      }

      if (seedRuns.length === 0) {
        // Fallback near axisX only if no overlap existed on this row
        for (let off = 0; off <= Math.round(fw * 0.045); off++) {
          for (const cx of [axisX - off, axisX + off]) {
            if (cx >= clampL && cx <= clampR && sideRawRight.data[(y * fw + cx) * 4 + 3] > 0 && !coatSwordOverlay[y * fw + cx]) {
              let rl = cx;
              while (rl > clampL && sideRawRight.data[(y * fw + rl - 1) * 4 + 3] > 0) rl--;
              let rr = cx;
              while (rr < clampR && sideRawRight.data[(y * fw + rr + 1) * 4 + 3] > 0) rr++;
              seedRuns = [[rl, rr]];
              break;
            }
          }
          if (seedRuns.length > 0) break;
        }
      }

      if (seedRuns.length === 0) continue;

      let rowMin = fw;
      let rowMax = -1;
      for (const [rl, rr] of seedRuns) {
        let lTrim = rl;
        while (lTrim <= rr && coatSwordOverlay[y * fw + lTrim]) lTrim++;
        let rTrim = rr;
        while (rTrim >= lTrim && coatSwordOverlay[y * fw + rTrim]) rTrim--;
        if (lTrim <= rTrim) {
          for (let x = lTrim; x <= rTrim; x++) {
            mask[y * fw + x] = 1;
          }
          if (lTrim < rowMin) rowMin = lTrim;
          if (rTrim > rowMax) rowMax = rTrim;
        }
      }
      if (rowMax >= rowMin) {
        prevL = rowMin;
        prevR = rowMax;
        if (isBack && rowMax > backRowRight[y]) backRowRight[y] = rowMax;
      }
    }
  };

  traceContiguousLegMask(backMask, backAnkleX, backHipX, backFootMinX, backFootMaxX, true);
  traceContiguousLegMask(frontMask, frontAnkleX, frontHipX, frontFootMinX, frontFootMaxX, false);

  const torsoBuf = createBuffer(fw, fh);
  const backLegSrc = createBuffer(fw, fh);
  const frontLegSrc = createBuffer(fw, fh);

  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      const [r, g, b, a] = getPixel(sideRawRight, x, y);
      if (a === 0) continue;
      const idx = y * fw + x;
      if (coatSwordOverlay[idx]) {
        setPixel(torsoBuf, x, y, r, g, b, a);
      } else if (backMask[idx]) {
        setPixel(backLegSrc, x, y, r, g, b, a);
      } else if (frontMask[idx]) {
        setPixel(frontLegSrc, x, y, r, g, b, a);
      } else {
        setPixel(torsoBuf, x, y, r, g, b, a);
      }
    }
  }

  // Remove only 1-2px isolated dust specks left in torsoBuf inside the open leg zone below hipY + 6
  for (let y = hipY + 6; y < maxY; y++) {
    for (let x = 1; x < fw - 1; x++) {
      const idx = y * fw + x;
      if (coatSwordOverlay[idx]) continue;
      const [, , , a] = getPixel(torsoBuf, x, y);
      if (a === 0) continue;
      let neigh = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < fw && ny >= 0 && ny < fh && getPixel(torsoBuf, nx, ny)[3] > 0) {
            neigh++;
          }
        }
      }
      if (neigh <= 2) {
        setPixel(torsoBuf, x, y, 0, 0, 0, 0);
      }
    }
  }

  // Reconstruct 100% solid leg silhouettes underneath coat/sword overlays so rotation NEVER reveals cutouts!
  const legFillMaxY = Math.min(maxY - 1, Math.max(ankleRefY, coatLimitY + 2));
  const fillLegOcclusionsAndExtend = (
    legBuf: PixelBuffer,
    legMask: Uint8Array,
    cxHip: number,
    ankleX: number
  ) => {
    const envL = new Int16Array(fh).fill(-1);
    const envR = new Int16Array(fh).fill(-1);
    const rowWidth = new Int16Array(fh).fill(0);

    for (let y = hipY; y <= legFillMaxY; y++) {
      let minX = fw;
      let maxX = -1;
      for (let x = 0; x < fw; x++) {
        const idx = y * fw + x;
        if (legBuf.data[idx * 4 + 3] > 0 || legMask[idx]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
      if (maxX >= minX) {
        envL[y] = minX;
        envR[y] = maxX;
        rowWidth[y] = maxX - minX + 1;
      }
    }

    const thighSampleWidths: number[] = [];
    const thighY0 = Math.round(hipY + legLen * 0.25);
    const thighY1 = Math.round(hipY + legLen * 0.65);
    for (let y = thighY0; y <= thighY1; y++) {
      if (rowWidth[y] > 0) thighSampleWidths.push(rowWidth[y]);
    }
    thighSampleWidths.sort((a, b) => a - b);
    const refThighW =
      thighSampleWidths.length > 0
        ? thighSampleWidths[Math.floor(thighSampleWidths.length * 0.6)]
        : Math.round(fw * 0.11);

    for (let y = hipY; y <= legFillMaxY; y++) {
      const t = (y - hipY) / legLen;
      const axisX = cxHip + (ankleX - cxHip) * t;
      const minExpectedHalf = t < 0.72 ? Math.max(4, Math.round(refThighW * 0.44)) : Math.max(3, Math.round(fw * 0.032));
      if (envL[y] === -1) {
        envL[y] = Math.max(0, Math.round(axisX - minExpectedHalf));
        envR[y] = Math.min(fw - 1, Math.round(axisX + minExpectedHalf));
      } else if (t < 0.72) {
        const targetL = Math.max(0, Math.round(axisX - minExpectedHalf));
        const targetR = Math.min(fw - 1, Math.round(axisX + minExpectedHalf));
        if (envL[y] > targetL) envL[y] = targetL;
        if (envR[y] < targetR) envR[y] = targetR;
      }
    }

    for (let y = hipY; y <= legFillMaxY; y++) {
      const l = envL[y];
      const r = envR[y];
      if (l < 0 || r < l) continue;
      let hasAny = false;
      for (let x = l; x <= r; x++) {
        if (legBuf.data[(y * fw + x) * 4 + 3] > 0) {
          hasAny = true;
          break;
        }
      }
      if (!hasAny) continue;

      for (let x = l; x <= r; x++) {
        if (legBuf.data[(y * fw + x) * 4 + 3] > 0) continue;
        let lx = x - 1;
        while (lx >= 0 && legBuf.data[(y * fw + lx) * 4 + 3] === 0) lx--;
        let rx = x + 1;
        while (rx < fw && legBuf.data[(y * fw + rx) * 4 + 3] === 0) rx++;
        const pickX =
          lx >= 0 && rx < fw
            ? x - lx <= rx - x
              ? lx
              : rx
            : lx >= 0
              ? lx
              : rx;
        if (pickX >= 0 && pickX < fw && legBuf.data[(y * fw + pickX) * 4 + 3] > 0) {
          const [pr, pg, pb] = getPixel(legBuf, pickX, y);
          setPixel(legBuf, x, y, pr, pg, pb, 255);
        }
      }
    }

    for (let y = legFillMaxY; y >= hipY; y--) {
      const l = envL[y];
      const r = envR[y];
      if (l < 0 || r < l) continue;
      let hasAny = false;
      for (let x = l; x <= r; x++) {
        if (legBuf.data[(y * fw + x) * 4 + 3] > 0) {
          hasAny = true;
          break;
        }
      }
      if (hasAny) continue;
      let srcY = -1;
      for (let dy = 1; dy <= fh; dy++) {
        if (y + dy <= legFillMaxY && legBuf.data[((y + dy) * fw + Math.round((l + r) * 0.5)) * 4 + 3] > 0) {
          srcY = y + dy;
          break;
        }
        if (y - dy >= hipY && legBuf.data[((y - dy) * fw + Math.round((l + r) * 0.5)) * 4 + 3] > 0) {
          srcY = y - dy;
          break;
        }
      }
      if (srcY >= 0) {
        const refL = envL[srcY] >= 0 ? envL[srcY] : l;
        const refR = envR[srcY] >= 0 ? envR[srcY] : r;
        const refMid = (refL + refR) * 0.5;
        const curMid = (l + r) * 0.5;
        for (let x = l; x <= r; x++) {
          const sx = Math.max(refL, Math.min(refR, Math.round(x - curMid + refMid)));
          const [pr, pg, pb, pa] = getPixel(legBuf, sx, srcY);
          if (pa > 0) setPixel(legBuf, x, y, pr, pg, pb, 255);
        }
      }
    }

    const extRows = Math.max(6, Math.round(fh * 0.032));
    for (let x = Math.max(0, Math.round(cxHip - fw * 0.12)); x <= Math.min(fw - 1, Math.round(cxHip + fw * 0.12)); x++) {
      const [r, g, b, a] = getPixel(legBuf, x, hipY);
      if (a === 0) continue;
      for (let dy = 1; dy <= extRows; dy++) {
        const yy = hipY - dy;
        if (yy >= 0 && getPixel(legBuf, x, yy)[3] === 0) {
          setPixel(legBuf, x, yy, r, g, b, a);
        }
      }
    }
  };
  fillLegOcclusionsAndExtend(backLegSrc, backMask, backHipX, backAnkleX);
  fillLegOcclusionsAndExtend(frontLegSrc, frontMask, frontHipX, frontAnkleX);

  const thetaNativeBack = Math.atan2(backAnkleX - backHipX, legLen);
  const thetaNativeFront = Math.atan2(frontAnkleX - frontHipX, legLen);
  const liftAmp = Math.max(2, fh * 0.044);

  // Rotate an ENTIRE intact limb (thigh + knee + shin + boot together as one unbroken solid piece!)
  const renderWholeLimb = (
    legSrc: PixelBuffer,
    srcHipX: number,
    srcAnkleX: number,
    dstHipX: number,
    targetAngle: number,
    liftPx: number,
    depthShade = 1.0
  ): PixelBuffer => {
    const legOut = createBuffer(fw, fh);
    const dstHipY = hipY + bodyBobY;
    const srcHipY = hipY;
    const srcAnkleY = ankleRefY;

    const dstAnkleX = dstHipX + Math.sin(targetAngle) * legLen;
    const dstAnkleY = srcAnkleY - liftPx;

    const vx0 = srcAnkleX - srcHipX;
    const vy0 = srcAnkleY - srcHipY;
    const vx1 = dstAnkleX - dstHipX;
    const vy1 = dstAnkleY - dstHipY;
    const len0Sq = Math.max(1e-4, vx0 * vx0 + vy0 * vy0);
    const aMat = (vx0 * vx1 + vy0 * vy1) / len0Sq;
    const bMat = (vx0 * vy1 - vy0 * vx1) / len0Sq;
    const det = Math.max(1e-4, aMat * aMat + bMat * bMat);

    // Sample entire limb (hip all the way down to bottom of sole) using ONE continuous conformal transform!
    for (let y = Math.max(0, Math.floor(dstHipY - 6)); y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const dx = x - dstHipX;
        const dy = y - dstHipY;
        const sx = Math.round(srcHipX + (aMat * dx + bMat * dy) / det);
        const sy = Math.round(srcHipY + (-bMat * dx + aMat * dy) / det);
        if (sx < 0 || sx >= fw || sy < 0 || sy >= fh) continue;
        const [r, g, b, a] = getPixel(legSrc, sx, sy);
        if (a > 0) {
          if (depthShade < 0.999) {
            setPixel(
              legOut,
              x,
              y,
              Math.round(r * depthShade),
              Math.round(g * depthShade),
              Math.round(b * depthShade),
              a
            );
          } else {
            setPixel(legOut, x, y, r, g, b, a);
          }
        }
      }
    }
    fillSmallEnclosedHolesInBuffer(legOut, 120);
    return legOut;
  };

  interface LimbFramePlan {
    nearSrc: 'front' | 'back';
    farSrc: 'front' | 'back';
    nearAngle: number;
    farAngle: number;
    nearLift: number;
    farLift: number;
    nearShade: number;
    farShade: number;
  }

  const maxLead = Math.min(0.27, Math.max(0.18, Math.abs(thetaNativeFront)));
  const maxTrail = Math.min(0.27, Math.max(0.18, Math.abs(thetaNativeBack)));
  const col0Spread = ageType === 'youth' ? 0.52 : 0.35;
  const plans: LimbFramePlan[] = [
    { nearSrc: 'front', farSrc: 'back', nearAngle: maxLead * col0Spread, farAngle: -maxTrail * col0Spread, nearLift: 0, farLift: 0, nearShade: 1.0, farShade: 0.94 },
    { nearSrc: 'front', farSrc: 'back', nearAngle: maxLead * 0.72, farAngle: -maxTrail * 0.56, nearLift: 0.62, farLift: 0, nearShade: 1.0, farShade: 0.92 },
    { nearSrc: 'front', farSrc: 'back', nearAngle: thetaNativeFront, farAngle: thetaNativeBack, nearLift: 0, farLift: 0, nearShade: 1.0, farShade: 0.96 },
    { nearSrc: 'front', farSrc: 'back', nearAngle: maxLead * 0.42, farAngle: -maxTrail * 0.42, nearLift: 0, farLift: 0.68, nearShade: 1.0, farShade: 0.90 },
    { nearSrc: 'front', farSrc: 'back', nearAngle: maxLead * 0.14, farAngle: -maxTrail * 0.12, nearLift: 0, farLift: 0.96, nearShade: 1.0, farShade: 0.88 },
    { nearSrc: 'back', farSrc: 'front', nearAngle: -maxTrail * 0.56, farAngle: maxLead * 0.72, nearLift: 0, farLift: 0.62, nearShade: 1.0, farShade: 0.86 },
    { nearSrc: 'back', farSrc: 'front', nearAngle: thetaNativeBack, farAngle: thetaNativeFront, nearLift: 0, farLift: 0, nearShade: 1.0, farShade: 0.86 },
    { nearSrc: 'back', farSrc: 'front', nearAngle: -maxTrail * 0.42, farAngle: maxLead * 0.42, nearLift: 0.68, farLift: 0, nearShade: 1.0, farShade: 0.88 },
  ];

  const plan = plans[col % plans.length];

  const getSrcInfo = (kind: 'front' | 'back') =>
    kind === 'front'
      ? { buf: frontLegSrc, hipX: frontHipX, ankleX: frontAnkleX }
      : { buf: backLegSrc, hipX: backHipX, ankleX: backAnkleX };

  const farInfo = getSrcInfo(plan.farSrc);
  const nearInfo = getSrcInfo(plan.nearSrc);

  const renderedFarLeg = renderWholeLimb(
    farInfo.buf,
    farInfo.hipX,
    farInfo.ankleX,
    hipX - fw * 0.010,
    plan.farAngle,
    plan.farLift * liftAmp,
    plan.farShade
  );
  const renderedNearLeg = renderWholeLimb(
    nearInfo.buf,
    nearInfo.hipX,
    nearInfo.ankleX,
    hipX + fw * 0.010,
    plan.nearAngle,
    plan.nearLift * liftAmp,
    plan.nearShade
  );

  // Upper body bob + gentle sleeve/arm counter-swing + smooth continuous lower coat sway
  const renderedTorso = createBuffer(fw, fh);
  const armSwayAmp = fw * 0.018;
  for (let y = 0; y < fh; y++) {
    const sleeveW =
      smoothstep(shoulderY, shoulderY + totalH * 0.14, y) *
      (1 - smoothstep(hipY - totalH * 0.05, hipY + totalH * 0.03, y));
    const coatFlutterW = smoothstep(hipY + totalH * 0.04, maxY, y);
    for (let x = 0; x < fw; x++) {
      const distCenter = Math.abs(x - hipX) / Math.max(1, fw * 0.28);
      const armMask = smoothstep(0.12, 0.36, distCenter);
      const swayShift = pose.armSwing * armSwayAmp * sleeveW * armMask;
      const coatSway = pose.armSwing * fw * 0.007 * coatFlutterW;
      const sx = Math.round(x - swayShift - coatSway);
      const sy = Math.round(y - bodyBobY);
      if (sx < 0 || sx >= fw || sy < 0 || sy >= fh) continue;
      const [r, g, b, a] = getPixel(torsoBuf, sx, sy);
      if (a > 0) setPixel(renderedTorso, x, y, r, g, b, a);
    }
  }
  fillSmallEnclosedHolesInBuffer(renderedTorso, 16);

  // Far leg always under Near leg, and intact torso/coat/sword cleanly on top!
  const out = createBuffer(fw, fh);
  blitBuffer(out, renderedFarLeg, 0, 0);
  blitBuffer(out, renderedNearLeg, 0, 0);
  blitBuffer(out, renderedTorso, 0, 0);

  // Close any remaining enclosed hollow between rotated trouser & overlapping coat/sword/wrist above boots
  // (plus tiny <= 24px pinholes anywhere in the lower body, without filling large open gaps between separate boots)
  {
    const ext = new Uint8Array(fw * fh);
    const q = new Int32Array(fw * fh);
    let qh = 0;
    let qt = 0;
    const pe = (x: number, y: number) => {
      const p = y * fw + x;
      if (!ext[p] && out.data[p * 4 + 3] === 0) {
        ext[p] = 1;
        q[qt++] = p;
      }
    };
    for (let x = 0; x < fw; x++) {
      pe(x, 0);
      pe(x, fh - 1);
    }
    for (let y = 0; y < fh; y++) {
      pe(0, y);
      pe(fw - 1, y);
    }
    while (qh < qt) {
      const p = q[qh++];
      const x = p % fw;
      const y = (p - x) / fw;
      if (x > 0) pe(x - 1, y);
      if (x + 1 < fw) pe(x + 1, y);
      if (y > 0) pe(x, y - 1);
      if (y + 1 < fh) pe(x, y + 1);
    }
    const vis = new Uint8Array(fw * fh);
    const fillZoneMinY = Math.max(1, hipY - 8);
    const fillZoneMaxY = Math.min(fh - 2, Math.max(ankleRefY, coatLimitY + 2));
    for (let sy = fillZoneMinY; sy <= maxY - 1; sy++) {
      for (let sx = 1; sx < fw - 1; sx++) {
        const sp = sy * fw + sx;
        if (out.data[sp * 4 + 3] !== 0 || ext[sp] || vis[sp]) continue;
        const comp: number[] = [sp];
        vis[sp] = 1;
        let ch = 0;
        let compMaxY = sy;
        while (ch < comp.length) {
          const cp = comp[ch++];
          const cx = cp % fw;
          const cy = (cp - cx) / fw;
          if (cy > compMaxY) compMaxY = cy;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < 0 || nx >= fw || ny < 0 || ny >= fh) continue;
            const np = ny * fw + nx;
            if (!vis[np] && !ext[np] && out.data[np * 4 + 3] === 0) {
              vis[np] = 1;
              comp.push(np);
            }
          }
        }
        const inUpperGarmentZone = compMaxY <= fillZoneMaxY;
        const shouldFill = inUpperGarmentZone ? comp.length <= 750 : comp.length <= 24;
        if (!shouldFill) continue;
        // Fill cleanly from neighboring leg/garment pixels (prefer brighter trouser color when touching coat/sword)
        let remaining = comp.slice();
        for (let pass = 0; pass < 24 && remaining.length > 0; pass++) {
          const nextRem: number[] = [];
          const updates: Array<{ x: number; y: number; r: number; g: number; b: number }> = [];
          for (const cp of remaining) {
            const cx = cp % fw;
            const cy = (cp - cx) / fw;
            let bestR = 0, bestG = 0, bestB = 0, bestScore = -1, cnt = 0;
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || nx >= fw || ny < 0 || ny >= fh) continue;
              const ni = (ny * fw + nx) * 4;
              if (out.data[ni + 3] > 0) {
                const nr = out.data[ni], ng = out.data[ni + 1], nb = out.data[ni + 2];
                const nl = nr * 0.3 + ng * 0.59 + nb * 0.11;
                // Prefer lighter trouser/lining pixel when available next to coat/sword edge
                const score = inUpperGarmentZone ? nl : 1;
                if (cnt === 0 || score > bestScore) {
                  bestR = nr; bestG = ng; bestB = nb; bestScore = score;
                }
                cnt++;
              }
            }
            if (cnt > 0) updates.push({ x: cx, y: cy, r: bestR, g: bestG, b: bestB });
            else nextRem.push(cp);
          }
          for (const u of updates) setPixel(out, u.x, u.y, u.r, u.g, u.b, 255);
          remaining = nextRem;
        }
      }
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
  walkCol: number,
  backViewRaw: PixelBuffer | null
): PixelBuffer {
  if (backViewRaw) {
    return animateFrontBackHumanWalkFrame(backViewRaw, walkCol);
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

  // Measure actual detected face oval center per row so back hair follows the exact cranium/jaw contour cleanly
  let faceXSum = 0;
  let faceXCnt = 0;
  for (let y = crownEndY; y <= chinY; y++) {
    for (let x = Math.max(1, hx - Math.round(prof.headHalfW * 1.4)); x <= Math.min(fw - 2, hx + Math.round(prof.headHalfW * 1.4)); x++) {
      const [pr, pg, pb, pa] = getPixel(flipped, x, y);
      if (pa === 0) continue;
      const dSkin = Math.min(
        Math.abs(pr - p.skin[0]) + Math.abs(pg - p.skin[1]) + Math.abs(pb - p.skin[2]),
        Math.abs(pr - p.skinShade[0]) + Math.abs(pg - p.skinShade[1]) + Math.abs(pb - p.skinShade[2])
      );
      if (dSkin < 110) {
        faceXSum += x;
        faceXCnt++;
      }
    }
  }
  const faceCx = faceXCnt > 0 ? Math.round(faceXSum / faceXCnt) : hx;

  // 1. Replace ONLY actual face/skin/eye/mouth/beard pixels inside the head contour with contoured back hair
  const hairTopY = crownEndY;
  const hairBotY = chinY + Math.max(2, Math.round(totalH * 0.015));
  for (let y = hairTopY; y <= Math.min(fh - 2, hairBotY); y++) {
    const ht = (y - hairTopY) / Math.max(1, hairBotY - hairTopY);
    const inCranium = y <= chinY;
    const craniumT = inCranium ? (y - hairTopY) / Math.max(1, chinY - hairTopY) : 1;
    const skullW = prof.headHalfW * (inCranium ? 0.78 + Math.sin(craniumT * Math.PI) * 0.24 : 0.65);

    for (let dx = -Math.ceil(skullW); dx <= Math.ceil(skullW); dx++) {
      const x = faceCx + dx;
      if (x < 1 || x >= fw - 1) continue;
      const [pr, pg, pb, pa] = getPixel(flipped, x, y);
      if (pa === 0) continue;

      const dSkin = Math.min(
        Math.abs(pr - p.skin[0]) + Math.abs(pg - p.skin[1]) + Math.abs(pb - p.skin[2]),
        Math.abs(pr - p.skinShade[0]) + Math.abs(pg - p.skinShade[1]) + Math.abs(pb - p.skinShade[2])
      );
      const luma = pr * 0.299 + pg * 0.587 + pb * 0.114;
      const isWhiteHighlight = pr > 205 && pg > 205 && pb > 205;
      const isEyeOrBrow =
        inCranium &&
        (!isWhiteHighlight || isElder) &&
        ((isElder && luma < 178 && craniumT >= 0.14 && craniumT <= 0.65) ||
          (!isElder && pr < 96 && pg < 96 && pb < 96)) &&
        Math.abs(dx) <= skullW * 0.68 &&
        craniumT >= 0.16;
      const isBeard =
        (isMiddle || isElder) &&
        y > chinY - headH * 0.30 &&
        Math.abs(dx) <= skullW * 0.48 &&
        (inCranium || !(isWhiteHighlight && isMiddle));
      const isFacePixel = dSkin < 125 || isEyeOrBrow || isBeard;

      if (isFacePixel) {
        const u = dx / Math.max(1, skullW);
        const strand = Math.sin(u * 10 + ht * 2.2);
        const sheen = ht > 0.16 && ht < 0.44 && Math.abs(u) < 0.50;
        const col = isElder
          ? sheen
            ? p.hair
            : strand > 0.65
              ? mixRgb(p.hair, p.hairLight, 0.5)
              : p.hair
          : strand > 0.62
            ? tintRgb(p.hair, 0.80)
            : sheen
              ? p.hairLight
              : p.hair;
        setPixel(f, x, y, ...col, 255);
      }
    }
  }

  // Softly taper back hair ponytail/tress ONLY over central back neck for long-haired protagonists / young_adult
  if (isHero || isYoungAdult) {
    const tailBotY = Math.min(fh - 2, chinY + Math.round(totalH * 0.08));
    for (let y = chinY; y <= tailBotY; y++) {
      const tt = (y - chinY) / Math.max(1, tailBotY - chinY);
      const halfTail = Math.round(prof.headHalfW * 0.48 * (1 - tt * 0.55));
      for (let dx = -halfTail; dx <= halfTail; dx++) {
        const x = faceCx + dx;
        if (x < 1 || x >= fw - 1) continue;
        if (getPixel(f, x, y)[3] === 0) continue;
        const strand = Math.sin((dx / Math.max(1, halfTail)) * 6 + tt * 3);
        setPixel(f, x, y, ...(strand > 0.4 ? p.hairLight : p.hair), 255);
      }
    }
  }

  // 2. Replace front chest V-lapel & exposed neck/inner robe/lower chin beard with continuous high back collar + back robe fold
  const chestTop = Math.max(chinY - Math.round(headH * 0.06), shoulderY - Math.round(totalH * 0.035));
  const chestBot = Math.min(fh - 2, waistY - Math.max(2, Math.round(totalH * 0.04)));
  for (let y = chestTop; y <= chestBot; y++) {
    const ct = (y - chestTop) / Math.max(1, chestBot - chestTop);
    const span = Math.round(prof.headHalfW * (1.05 - ct * 0.35));
    for (let dx = -span; dx <= span; dx++) {
      const x = faceCx + dx;
      if (x < 1 || x >= fw - 1) continue;
      const [pr, pg, pb, pa] = getPixel(f, x, y);
      if (pa === 0) continue;
      if ((isHero || isYoungAdult) && y <= chinY + Math.round(totalH * 0.08)) {
        const tt = (y - chinY) / Math.max(1, Math.round(totalH * 0.08));
        if (Math.abs(dx) <= prof.headHalfW * 0.48 * (1 - tt * 0.55)) continue;
      }

      const isExposedSkin =
        Math.abs(pr - p.skin[0]) + Math.abs(pg - p.skin[1]) + Math.abs(pb - p.skin[2]) < 115 ||
        Math.abs(pr - p.skinShade[0]) + Math.abs(pg - p.skinShade[1]) + Math.abs(pb - p.skinShade[2]) < 105;
      const isInnerLapel =
        !isElder &&
        Math.abs(dx) <= prof.headHalfW * 0.72 &&
        Math.abs(pr - p.robeInner[0]) + Math.abs(pg - p.robeInner[1]) + Math.abs(pb - p.robeInner[2]) < 65;
      const isLingeringChinBeard =
        (isMiddle || isElder) &&
        y > chinY &&
        y <= chestTop + Math.round(totalH * 0.14) &&
        Math.abs(dx) <= prof.headHalfW * 0.42 &&
        (Math.abs(pr - p.hair[0]) + Math.abs(pg - p.hair[1]) + Math.abs(pb - p.hair[2]) < 75 ||
          Math.abs(pr - p.hairLight[0]) + Math.abs(pg - p.hairLight[1]) + Math.abs(pb - p.hairLight[2]) < 75);

      if (isExposedSkin || isInnerLapel || isLingeringChinBeard) {
        if (ct <= 0.14) {
          setPixel(f, x, y, ...(ct <= 0.06 ? p.trim : p.robeShade), 255);
        } else {
          const isCenterSeam = Math.abs(dx) <= Math.max(0, Math.round(fw / 220));
          const foldShade = Math.sin((dx / Math.max(1, span)) * 7 + ct * 2) > 0.55;
          setPixel(
            f,
            x,
            y,
            ...(isCenterSeam ? tintRgb(p.robeShade, 0.76) : foldShade ? p.robeShade : p.robePrimary),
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

  // Apply identical smooth gap-free 8-phase human walk kinematics as Row 0
  return animateFrontBackHumanWalkFrame(f, walkCol);
}

/**
 * Synthesizes a cohesive, 100%-uniform 256x256 3/4 right-facing base sprite directly from `standDownRaw`
 * for characters that do not ship a separate turnaround sheet — preserving full Gongbi brushwork, robes,
 * outlines, hair texture, and weapon detail while rotating torso & face cleanly into a 3/4 side stance.
 */
function synthesizeSideFromPortrait(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  standDownRaw: PixelBuffer
): PixelBuffer {
  const fw = standDownRaw.width;
  const fh = standDownRaw.height;
  const base = cfg.sideFlipSourceFirst ? flipBufferHoriz(standDownRaw) : cloneBuffer(standDownRaw);
  const prof = measureSilhouette(base, p.skin);
  const { minY, maxY } = getAlphaBounds(base);
  const totalH = Math.max(20, maxY - minY);
  const splitX = findLegSplitX(base, minY, maxY);
  const bodyCx = prof.bodyCenterX;
  const headCx = prof.headCenterX;
  const chinY = prof.headBottomY;
  const waistY = prof.waistY;
  const out = createBuffer(fw, fh);

  const isElder = cfg.ageType === 'elder';

  for (let y = minY; y <= maxY; y++) {
    let rowL = fw;
    let rowR = -1;
    for (let x = 0; x < fw; x++) {
      if (base.data[(y * fw + x) * 4 + 3] > 0) {
        if (x < rowL) rowL = x;
        if (x > rowR) rowR = x;
      }
    }
    if (rowR < rowL) continue;

    if (y <= chinY) {
      // 3/4 Right-Turned Head Projection: preserve full painted face, eyes, beard & hair curls
      const leftSpan = Math.max(2, headCx - rowL);
      const rightSpan = Math.max(2, rowR - headCx);
      const outL = Math.round(headCx - leftSpan * 0.80);
      const outR = Math.round(headCx + rightSpan * 0.90);

      for (let x = Math.max(1, outL); x <= Math.min(fw - 2, outR); x++) {
        const dx = x - headCx;
        const tOut = (x - outL) / Math.max(1, outR - outL);
        let sx = Math.round(rowL + tOut * (rowR - rowL));

        // Gently rotate inner features (+20% headHalfW) toward the right while keeping silhouette edges intact
        const edgeFade = Math.min(1, Math.min(x - outL, outR - x) / Math.max(2, prof.headHalfW * 0.30));
        const shiftPx = Math.round(prof.headHalfW * 0.22 * edgeFade);
        const shiftedX = sx - shiftPx;

        let [r, g, b, a] = getPixel(base, Math.max(rowL, Math.min(rowR, shiftedX)), y);
        if (a === 0) {
          [r, g, b, a] = getPixel(base, sx, y);
        }
        if (a === 0) continue;

        // If rotating shifted left/rear skin forward, fill revealed rear-left temple smoothly with hair
        if (dx < -prof.headHalfW * 0.14 && edgeFade > 0.25) {
          const dSkin = Math.min(
            Math.abs(r - p.skin[0]) + Math.abs(g - p.skin[1]) + Math.abs(b - p.skin[2]),
            Math.abs(r - p.skinShade[0]) + Math.abs(g - p.skinShade[1]) + Math.abs(b - p.skinShade[2])
          );
          const isDarkEye = r < 96 && g < 96 && b < 96 && y > prof.minY + (chinY - prof.minY) * 0.30;
          if (dSkin < 115 || isDarkEye) {
            const strand = ((x + y) % 5 === 0) ? p.hairLight : p.hair;
            r = strand[0];
            g = strand[1];
            b = strand[2];
          }
        }
        setPixel(out, x, y, r, g, b, 255);
      }
      continue;
    }

    // Torso / Robes / Legs: subtle 3/4 side stance silhouette compression + depth separation
    const isLowerLeg = !isElder && y > waistY + Math.round(totalH * 0.12);
    const scaleL = isLowerLeg ? 0.78 : 0.76;
    const scaleR = isLowerLeg ? 0.90 : 0.90;
    const forwardNudge = Math.round(fw * 0.012);
    const outL = Math.round(bodyCx - (bodyCx - rowL) * scaleL + forwardNudge);
    const outR = Math.round(bodyCx + (rowR - bodyCx) * scaleR + forwardNudge);

    for (let x = Math.max(1, outL); x <= Math.min(fw - 2, outR); x++) {
      const dxOut = x - (bodyCx + forwardNudge);
      const sxFloat =
        dxOut < 0
          ? bodyCx + dxOut / scaleL
          : bodyCx + dxOut / scaleR;
      const sx = Math.max(rowL, Math.min(rowR, Math.round(sxFloat)));
      let [r, g, b, a] = getPixel(base, sx, y);
      if (a === 0) continue;

      // Subtle trailing-side depth shading on far left sleeve/leg edge
      if (sx < splitX - fw * 0.04 && y > chinY + Math.round(totalH * 0.08)) {
        const shaded = tintRgb([r, g, b], 0.92);
        r = shaded[0];
        g = shaded[1];
        b = shaded[2];
      }
      setPixel(out, x, y, r, g, b, 255);
    }
  }

  fillSmallEnclosedHolesInBuffer(out, 20);
  return enforceBinaryAlpha(out);
}

/**
 * True per-pixel 256x256 (and 32..64px) Side Profile (`left`/`right`) renderer across 8 seamless human walk phases.
 */
function drawSideHighDetail(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  facing: 'left' | 'right',
  walkCol: number,
  fw: number,
  fh: number,
  sideSourceRaw: PixelBuffer | null,
  standDownRaw: PixelBuffer | null
): PixelBuffer {
  if (sideSourceRaw) {
    const nativeDir = cfg.sideNativeFacing ?? 'right';
    const orientedRight = nativeDir === 'right' ? sideSourceRaw : flipBufferHoriz(sideSourceRaw);
    const walkedRight = animateSideHumanWalkFrame(
      orientedRight,
      walkCol,
      cfg.ageType,
      cfg.coatMaskMode,
      !!cfg.elderHeldSword
    );
    return facing === 'right' ? walkedRight : flipBufferHoriz(walkedRight);
  }

  const pose = HUMAN_WALK_POSES[walkCol % HUMAN_WALK_POSES.length];
  const f = createBuffer(fw, fh);
  const dir = facing === 'left' ? -1 : 1;
  const cx = Math.floor(fw / 2);
  const unit = Math.max(1, Math.round(fh / 80));
  const strokeR = Math.max(0.85, fw / 135);

  const prof = standDownRaw ? measureSilhouette(standDownRaw, p.skin) : null;
  const bob = Math.round(-pose.bodyBob * unit);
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
  const effectiveHemY = isElder
    ? footBotY - Math.max(4, Math.round(fh * 0.036))
    : isYouth
      ? Math.min(hemY, waistY + Math.round(totalH * 0.14))
      : hemY;

  // Exact Gongbi head proportion anchored to portrait width (~fw * 0.068)
  const headRx = prof ? prof.headHalfW : fw * 0.068;

  // 1. Hair crown / topknot + hairpin (seated directly onto cranium)
  const bunX = cx - dir * Math.round(headRx * 0.15);
  const bunY = headTopY + Math.max(1, Math.round(headH * 0.02));
  const bunRx = Math.max(2, Math.round(headRx * 0.44));
  const bunRy = Math.max(2, Math.round(headH * 0.14));
  fillEllipse(f, bunX, bunY, bunRx, bunRy, isYoungAdult ? p.sash : p.hair);
  if (isYoungAdult || isElder) {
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

  // Flowing back hair cascade + ribbon for Young Adult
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
  const torsoBackBase = -fw * (isMiddle ? 0.088 : isElder ? 0.085 : 0.075);
  const torsoFrontBase = fw * (isMiddle ? 0.084 : isElder ? 0.082 : 0.072);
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

  // 4. Draped Lower Robe + Grounded Trousers & Articulated Boots (seamless ankle connection across 8 walk phases)
  const legTopJoin = Math.max(waistY + 4, effectiveHemY - Math.round(fh * 0.035));
  const bootTopY = footBotY - Math.max(4, Math.round(fh * 0.048));
  const useSashPants = isYouth && cfg.legColorMode !== 'trouser';
  const drawLegAndBoot = (footOffsetU: number, footLiftPx: number, isBackLeg: boolean) => {
    const legCol = isBackLeg ? tintRgb(p.robeInner, 0.76) : p.robeInner;
    const bootCol = isBackLeg ? tintRgb(p.boot, 0.82) : p.boot;
    const ankleBotY = bootTopY - footLiftPx + 2;
    if (!isElder) {
      for (let y = legTopJoin; y <= ankleBotY; y++) {
        const lt = (y - legTopJoin) / Math.max(1, ankleBotY - legTopJoin);
        const uMid = footOffsetU * lt;
        const halfLeg = Math.max(2, headRx * 0.42);
        for (let du = -Math.round(halfLeg); du <= Math.round(halfLeg); du++) {
          setPixel(f, Math.round(cx + (uMid + du) * dir), y, ...(useSashPants ? p.sash : legCol), 255);
        }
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

  const liftMaxPx = isElder ? Math.max(2, Math.round(fh * 0.024)) : Math.max(2, Math.round(fh * 0.042));
  const frontU = pose.nearPos * fw * (isElder ? 0.040 : 0.072);
  const backU = pose.farPos * fw * (isElder ? 0.040 : 0.072);
  drawLegAndBoot(backU, Math.round(pose.farLift * liftMaxPx), true);
  drawLegAndBoot(frontU, Math.round(pose.nearLift * liftMaxPx), false);

  const strideSep = Math.abs(pose.nearPos - pose.farPos) * fw * 0.045;
  for (let y = waistY + Math.round(totalH * 0.02); y < effectiveHemY; y++) {
    const lt = (y - waistY) / Math.max(1, effectiveHemY - waistY);
    const flare = lt * fw * (isYouth ? 0.032 : isElder ? 0.072 : 0.062) + strideSep * lt * (isElder ? 0.28 : 0.65);
    const x0 = Math.round(torsoBackBase - flare);
    const x1 = Math.round(torsoFrontBase + flare * 0.85);
    const baseSkirt = isYouth ? p.robePrimary : p.robePrimary;
    for (let u = x0; u <= x1; u++) {
      const x = cx + u * dir;
      const fold =
        Math.sin((u / Math.max(1, fw * 0.085)) * 5.2 + lt * 1.6) > 0.60 ||
        u <= x0 + headRx * 0.3;
      const hemTrim = (isElder || isMiddle || isYoungAdult) && lt >= 0.92;
      const col = hemTrim
        ? p.trim
        : fold
          ? p.robeShade
          : baseSkirt;
      setPixel(f, x, y, ...col, 255);
    }
  }

  // Flowing sash ribbon for Young Adult & Elder
  if (isYoungAdult) {
    const ribLen = totalH * 0.34;
    const armShiftRib = pose.armSwing * fw * 0.022;
    drawRoundedStroke(
      f,
      cx - dir * fw * 0.055,
      waistY + 2,
      cx - dir * (fw * 0.13 + armShiftRib * 0.4),
      waistY + ribLen,
      strokeR * 1.15,
      p.trim
    );
  }

  // 5. Forearm / Draped Wide Hanging Sleeve + Hand
  const armSwing = pose.armSwing * fw * 0.042;
  const sleeveStart = shoulderY + Math.round(totalH * 0.02);
  const sleeveEnd = waistY + Math.round(totalH * (isElder ? 0.14 : 0.06));
  const sleeveCol = isMiddle ? p.robeInner : p.robePrimary;
  for (let y = sleeveStart; y <= sleeveEnd; y++) {
    const st = (y - sleeveStart) / Math.max(1, sleeveEnd - sleeveStart);
    const armShift = armSwing * st;
    const halfS =
      fw * (isYouth || isMiddle ? 0.030 : isElder ? 0.032 + st * 0.045 : 0.028 + st * 0.032);
    for (let dx = -Math.round(halfS); dx <= Math.round(halfS); dx++) {
      const x = Math.round(cx + (dx + armShift) * dir);
      const isCuff = (isYouth || isMiddle || isElder) && st >= 0.80;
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
  if (cfg.weaponOverShoulder) {
    drawRoundedStroke(
      f,
      cx - dir * fw * 0.12,
      chinY - headH * 0.16,
      cx + dir * fw * 0.13,
      shoulderY + headH * 0.10,
      strokeR * 1.15,
      p.weaponMetal
    );
    fillEllipse(
      f,
      Math.round(cx + dir * fw * 0.055),
      Math.round(shoulderY + headH * 0.02),
      Math.round(strokeR * 1.6),
      Math.round(strokeR * 1.6),
      p.weaponAccent
    );
  } else if (cfg.backSlungSword) {
    drawRoundedStroke(
      f,
      cx - dir * fw * 0.13,
      chinY - headH * 0.25,
      cx + dir * fw * 0.09,
      hemY - fh * 0.05,
      strokeR * 1.25,
      p.weaponMetal
    );
    fillEllipse(
      f,
      Math.round(cx - dir * fw * 0.095),
      Math.round(chinY - headH * 0.05),
      Math.round(strokeR * 1.9),
      Math.round(strokeR * 1.5),
      p.weaponAccent
    );
  } else if (isYoungAdult) {
    drawRoundedStroke(
      f,
      cx + dir * armSwing,
      waistY + totalH * 0.03,
      cx + dir * (armSwing + fw * 0.15),
      waistY + totalH * 0.24,
      strokeR * 1.1,
      p.weaponMetal
    );
    fillEllipse(
      f,
      Math.round(cx + dir * armSwing),
      Math.round(waistY + totalH * 0.03),
      Math.round(strokeR * 1.8),
      Math.round(strokeR * 1.5),
      p.weaponAccent
    );
  } else if (isElder) {
    const staffBaseX = cx + dir * (armSwing + fw * 0.038);
    if (cfg.elderHeldSword) {
      const hiltY = shoulderY + totalH * 0.16;
      const tipY = footBotY - fh * 0.02;
      drawRoundedStroke(f, staffBaseX, hiltY, staffBaseX, tipY, strokeR * 1.15, p.weaponMetal);
      drawRoundedStroke(f, staffBaseX, hiltY - headH * 0.42, staffBaseX, hiltY, strokeR * 1.25, p.weaponAccent);
      drawRoundedStroke(f, staffBaseX - fw * 0.022, hiltY, staffBaseX + fw * 0.022, hiltY, strokeR * 1.1, p.weaponAccent);
    } else {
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
    }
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

  return applyTintedOutline(f, 0.36);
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

  const rowNames: CharacterRowKey[] = ['down', 'left', 'right', 'up'];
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
    const walkFrameEntries = Array.from(
      { length: CHAR_COLS },
      (_, c) => `{
"duration": 1.0,
"texture": SubResource("AtlasTexture_${d}_${c}")
}`
    ).join(', ');
    animBlocks.push(`{
"frames": [${walkFrameEntries}],
"loop": true,
"name": &"walk_${d}",
"speed": 10.0
}`);
  }

  lines.push(`animations = [${animBlocks.join(', ')}]`);
  lines.push('');
  return lines.join('\n');
}

function measureBottomCenterDeltaX(frame: PixelBuffer): number {
  const fw = frame.width;
  const fh = frame.height;
  const expectedCenter = (fw - 1) / 2;
  let xSum = 0;
  let xCnt = 0;
  const scanBand = Math.max(2, Math.round(fh * 0.04));
  for (let y = fh - scanBand; y <= fh - 1; y++) {
    for (let x = 0; x < fw; x++) {
      if (frame.data[(y * fw + x) * 4 + 3] === 255) {
        xSum += x;
        xCnt++;
      }
    }
  }
  if (xCnt === 0) return 0;
  const deltaX = Math.round(expectedCenter - xSum / xCnt);
  const maxNudge = Math.max(6, Math.round(fw * 0.28));
  return Math.abs(deltaX) >= 1 && Math.abs(deltaX) <= maxNudge ? deltaX : 0;
}

function snapFrameBaselineWithAnchor(
  frame: PixelBuffer,
  fixedDeltaX: number,
  addOutline = false
): PixelBuffer {
  const fw = frame.width;
  const fh = frame.height;
  const outlined = addOutline ? applyTintedOutline(frame, 0.38) : enforceBinaryAlpha(frame);

  let maxOpaqueY = -1;
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      if (outlined.data[(y * fw + x) * 4 + 3] === 255 && y > maxOpaqueY) {
        maxOpaqueY = y;
      }
    }
  }

  const shiftY = maxOpaqueY >= 0 && maxOpaqueY !== fh - 1 ? fh - 1 - maxOpaqueY : 0;
  if (shiftY === 0 && fixedDeltaX === 0) {
    return enforceBinaryAlpha(outlined);
  }
  const tmp = createBuffer(fw, fh);
  blitBuffer(tmp, outlined, fixedDeltaX, shiftY);
  return enforceBinaryAlpha(tmp);
}

export interface ConvertedCharacterResult {
  id: string;
  name: string;
  role: string;
  batch?: 'pilot' | 'remaining';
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
  const sampleMaxDim = 768;
  const maxPalette = 32;

  const [
    extracted,
    origBmp,
    pose0Bmp,
    directBackBmp,
    turnSideBmp,
    turnBackBmp,
  ] = await Promise.all([
    extractPaletteFromOriginalUrl(url, Math.min(24, maxPalette - 2)),
    loadOriginalForeground(url, {
      crop: cfg.frontCrop,
      maxDim: sampleMaxDim,
      stripWhiteBg: true,
      keepLargestComponent: true,
    }),
    actionUrl
      ? loadOriginalForeground(actionUrl, {
          crop: cfg.actionCrop ?? { x0: 0.01, y0: 0.01, x1: 0.45, y1: 0.49 },
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        }).catch(() => null)
      : Promise.resolve(null),
    backUrl
      ? loadOriginalForeground(backUrl, {
          crop: cfg.backCrop,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        }).catch(() => null)
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.side,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        }).catch(() => null)
      : Promise.resolve(null),
    turnUrl && cfg.turnaroundCrops
      ? loadOriginalForeground(turnUrl, {
          crop: cfg.turnaroundCrops.back,
          maxDim: sampleMaxDim,
          stripWhiteBg: true,
          keepLargestComponent: true,
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const calibratedPalette = sampleCalibratedPalette(cfg, origBmp);
  const sheet = createBuffer(CHAR_COLS * fw, CHAR_ROWS * fh);
  const dirs: Direction[] = ['down', 'left', 'right', 'up'];

  const addExternalOutline = false;
  const padX = Math.max(2, Math.round(fw * 0.02));
  const padTop = Math.max(1, Math.round(fh * 0.015));
  const padBot = Math.max(1, Math.round(fh * 0.01));

  const pixelizeClean = (bmp: OriginalForegroundBitmap | null): PixelBuffer | null => {
    if (!bmp) return null;
    const raw = pixelizeForegroundWithInkDetail(bmp, fw, fh, {
      padLeft: padX,
      padRight: padX,
      padTop,
      padBottom: padBot,
      coverageThreshold: 0.35,
      inkContrastStrength: 0.24,
      fillInteriorGaps: true,
    });
    return quantizeBuffer(enforceBinaryAlpha(raw), maxPalette - 1);
  };

  const standDownRaw = pixelizeClean(origBmp);
  const backViewRaw = pixelizeClean(directBackBmp ?? turnBackBmp);
  const sideSourceRaw =
    pixelizeClean(pose0Bmp) ??
    pixelizeClean(turnSideBmp) ??
    (standDownRaw ? synthesizeSideFromPortrait(cfg, calibratedPalette, standDownRaw) : null);

  const renderDirRaw = (dir: Direction, walkCol: number): PixelBuffer => {
    if (dir === 'down' && standDownRaw) {
      return animateFrontBackHumanWalkFrame(standDownRaw, walkCol);
    }
    if (dir === 'up' && standDownRaw) {
      return drawUpHighDetail(cfg, calibratedPalette, standDownRaw, fw, fh, walkCol, backViewRaw);
    }
    return drawSideHighDetail(
      cfg,
      calibratedPalette,
      dir === 'left' || dir === 'right' ? dir : 'right',
      walkCol,
      fw,
      fh,
      sideSourceRaw,
      standDownRaw
    );
  };

  // Rows 0..3: down, left, right, up across 8 seamless human-walk columns (0: idle stand, 1..7: continuous stride loop)
  for (let r = 0; r < dirs.length; r++) {
    const dir = dirs[r];
    const col0Raw = renderDirRaw(dir, 0);
    const col0SnappedBaseline = snapFrameBaselineWithAnchor(col0Raw, 0, addExternalOutline);
    const anchorDeltaX = measureBottomCenterDeltaX(col0SnappedBaseline);

    for (let c = 0; c < CHAR_COLS; c++) {
      const raw = c === 0 ? col0Raw : renderDirRaw(dir, c);
      const snapped = snapFrameBaselineWithAnchor(raw, anchorDeltaX, addExternalOutline);
      blitBuffer(sheet, snapped, c * fw, r * fh);
    }
  }

  const finalSheet = quantizeBuffer(enforceBinaryAlpha(sheet), maxPalette);

  const info = inspectBuffer(finalSheet);

  return {
    id: cfg.id,
    name: cfg.name,
    role: cfg.role,
    batch: cfg.batch ?? 'pilot',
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

export async function convertAllRemainingCharacters(
  detailMode: CharacterDetailMode = '256x256'
): Promise<ConvertedCharacterResult[]> {
  const results: ConvertedCharacterResult[] = [];
  for (const cfg of REMAINING_CHARACTER_CONFIGS) {
    results.push(await convertPilotCharacter(cfg, detailMode));
  }
  return results;
}

export async function convertAllCharacters(
  detailMode: CharacterDetailMode = '256x256'
): Promise<ConvertedCharacterResult[]> {
  const results: ConvertedCharacterResult[] = [];
  for (const cfg of ALL_CHARACTER_CONFIGS) {
    results.push(await convertPilotCharacter(cfg, detailMode));
  }
  return results;
}

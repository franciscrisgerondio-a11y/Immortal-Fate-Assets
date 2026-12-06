import {
  RGB,
  PixelBuffer,
  OriginalForegroundBitmap,
  createBuffer,
  cloneBuffer,
  setPixel,
  fillRect,
  drawLine,
  blitBuffer,
  applyTintedOutline,
  quantizeBuffer,
  enforceBinaryAlpha,
  extractPaletteFromOriginalUrl,
  loadOriginalForeground,
  sampleOriginalRegionDominantRgb,
  mixRgb,
  tintRgb,
  inspectBuffer,
} from './pixelCore';

export type CharacterDetailMode = '16x32' | '32x32';

export const CHAR_FRAME_W = 16;
export const CHAR_FRAME_H = 32;
export const CHAR_COLS = 4; // 0: stand, 1: left_step, 2: stand (identical to 0), 3: right_step
export const CHAR_ROWS = 4; // 0: down, 1: left, 2: right, 3: up

export type Direction = 'down' | 'left' | 'right' | 'up';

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
  ageType: 'youth' | 'young_adult' | 'middle_aged' | 'elder' | 'hero';
  palette: CharacterPaletteSpec;
}

export const PILOT_CHARACTER_CONFIGS: PilotCharacterConfig[] = [
  {
    id: 'jian_qingxuan',
    name: 'Jian Qingxuan',
    role: 'Protagonist · Azure Sword Heir',
    sourcePath: 'assets/02_protagonists/male_lin_qingxuan/portrait.jpg',
    ageType: 'hero',
    palette: {
      skin: [242, 216, 196],
      skinShade: [206, 172, 148],
      hair: [34, 38, 48],
      hairLight: [72, 84, 110],
      eye: [34, 42, 58],
      robePrimary: [62, 86, 128],     // Azure-indigo outer robe
      robeShade: [42, 58, 92],
      robeInner: [216, 232, 227],     // Mist-celadon inner coat & wide sleeves
      trim: [190, 204, 218],          // Silver cloud-scroll trim & crown
      sash: [96, 70, 56],             // Brown leather belt & bracers
      weaponMetal: [178, 234, 242],   // Ice-jade spirit blade
      weaponAccent: [92, 208, 220],   // Jade dragon guard & cyan tassel
      boot: [44, 48, 56],
    },
  },
  {
    id: 'sword_disciple_youth',
    name: 'Sword Disciple (Youth)',
    role: 'Junior Outer-Sect Initiate (C001)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C001_male_youth.png',
    ageType: 'youth',
    palette: {
      skin: [241, 214, 192],
      skinShade: [204, 170, 146],
      hair: [38, 36, 34],
      hairLight: [76, 70, 66],
      eye: [34, 34, 38],
      robePrimary: [218, 213, 198],   // Warm cream tunic
      robeShade: [178, 172, 156],
      robeInner: [98, 114, 122],      // Slate-blue cropped trousers
      trim: [122, 125, 108],          // Olive collar trim
      sash: [228, 224, 214],          // White leg wraps & collar underlayer
      weaponMetal: [176, 180, 184],   // Iron training blade
      weaponAccent: [126, 96, 68],    // Wood hilt & scabbard
      boot: [64, 60, 56],
    },
  },
  {
    id: 'sword_disciple_young_adult',
    name: 'Sword Disciple (Young Adult)',
    role: 'Inner-Sect Scholar Swordsman (C002)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C002_male_young_adult.png',
    ageType: 'young_adult',
    palette: {
      skin: [242, 217, 198],
      skinShade: [206, 174, 152],
      hair: [32, 34, 40],
      hairLight: [66, 72, 84],
      eye: [32, 36, 44],
      robePrimary: [164, 204, 186],   // Pale jade-celadon scholar robe
      robeShade: [118, 160, 142],
      robeInner: [236, 240, 236],     // White inner collar & lower skirt
      trim: [74, 110, 96],            // Deep jade trim & belt
      sash: [206, 172, 98],           // Gold crown & hanging belt tassel
      weaponMetal: [128, 166, 158],   // Jade-wrapped scabbard
      weaponAccent: [212, 178, 102],  // Gold guard & pommel
      boot: [46, 66, 62],
    },
  },
  {
    id: 'sword_disciple_middle_aged',
    name: 'Sword Disciple (Middle Aged)',
    role: 'Senior Martial Instructor (C003)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C003_male_middle_aged.png',
    ageType: 'middle_aged',
    palette: {
      skin: [228, 192, 164],
      skinShade: [188, 148, 120],
      hair: [36, 34, 34],
      hairLight: [70, 64, 62],
      eye: [34, 32, 34],
      robePrimary: [86, 78, 72],      // Charcoal-brown sleeveless vest/coat
      robeShade: [58, 52, 48],
      robeInner: [98, 110, 126],      // Slate-blue rolled sleeves
      trim: [170, 150, 120],          // Tan collar lapel & wrist wraps
      sash: [168, 74, 60],            // Cinnabar-red waist sash
      weaponMetal: [158, 164, 170],   // Broad iron sword
      weaponAccent: [134, 102, 74],   // Brass guard & leather belt pouch
      boot: [46, 44, 46],
    },
  },
  {
    id: 'sword_disciple_elder',
    name: 'Sword Disciple (Elder)',
    role: 'Pavilion Elder (C004)',
    sourcePath: 'assets/06_characters/01_human_cultivators/sword_disciple/C004_male_elder.png',
    ageType: 'elder',
    palette: {
      skin: [236, 206, 184],
      skinShade: [198, 162, 140],
      hair: [234, 238, 242],          // Silver-white hair & long beard
      hairLight: [182, 190, 202],
      eye: [48, 54, 64],
      robePrimary: [234, 237, 240],   // Flowing white outer Daoist cloak
      robeShade: [184, 192, 204],
      robeInner: [82, 96, 118],       // Deep slate inner robe
      trim: [122, 136, 158],          // Slate cloak border
      sash: [196, 206, 218],          // Silver-white waist sash
      weaponMetal: [116, 84, 58],     // Gnarled crooked wooden staff
      weaponAccent: [74, 92, 114],    // Dark-slate scabbard with brass chape
      boot: [52, 56, 66],
    },
  },
];

/**
 * Adapts the character's tonal palette directly to dominant colors sampled from
 * the untouched original portrait/card bitmap so pixel shades stay faithful to source art.
 */
function sampleCalibratedPalette(
  cfg: PilotCharacterConfig,
  bmp: OriginalForegroundBitmap | null
): CharacterPaletteSpec {
  if (!bmp) return cfg.palette;
  const p = { ...cfg.palette };

  // Sample chest/robe area & hair area directly from original foreground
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
// HIGH-DETAIL 16x32 PIXEL-SCULPTED RENDERER (Zero boxy rectangles, rich Gongbi motifs)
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

  // --- Hair Ornament / Topknot ---
  if (cfg.ageType === 'hero') {
    setPixel(f, 7, topY, ...p.trim);
    setPixel(f, 8, topY, ...p.trim);
    setPixel(f, 7, topY + 1, ...p.weaponAccent); // jade gem
    setPixel(f, 8, topY + 1, ...p.trim);
    setPixel(f, 5, topY + 1, ...p.trim); // silver hairpin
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

  // --- Tapered Gen 4/5 Head + Flowing Gongbi Hair ---
  const hy = topY + 3;
  fillRect(f, 5, hy, 6, 2, p.hair);
  setPixel(f, 6, hy + 1, ...p.hairLight);
  setPixel(f, 9, hy + 1, ...p.hairLight);
  // Forehead + cheekbones (8px wide) tapering to 6px chin!
  fillRect(f, 4, hy + 2, 8, 5, p.skin);
  fillRect(f, 5, hy + 7, 6, 2, p.skin);
  fillRect(f, 6, hy + 8, 4, 1, p.skinShade);
  // Temple hair & long side locks
  fillRect(f, 4, hy + 1, 1, 5, p.hair);
  fillRect(f, 11, hy + 1, 1, 5, p.hair);
  setPixel(f, 5, hy + 2, ...p.hair); // curved bangs
  setPixel(f, 10, hy + 2, ...p.hair);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 3, hy + 3, 1, 7, p.hair);
    fillRect(f, 12, hy + 3, 1, 7, p.hair);
  }
  if (cfg.ageType === 'hero') {
    // Twin trailing azure hair ribbons fluttering right!
    setPixel(f, 12, hy + 1, ...p.robePrimary);
    setPixel(f, 13, hy + 2, ...p.robePrimary);
    setPixel(f, 14, hy + 3, ...p.robePrimary);
    setPixel(f, 13, hy + 4, ...p.robeShade);
    setPixel(f, 14, hy + 5, ...p.robePrimary);
  }
  if (cfg.ageType === 'elder') {
    // Silver temple locks + long pointed white beard
    fillRect(f, 4, hy + 2, 1, 4, p.hairLight);
    fillRect(f, 11, hy + 2, 1, 4, p.hairLight);
  }

  // Eyes & eyebrows
  setPixel(f, 5, hy + 4, ...p.hair);
  setPixel(f, 10, hy + 4, ...p.hair);
  setPixel(f, 6, hy + 5, ...p.eye);
  setPixel(f, 6, hy + 6, ...p.eye);
  setPixel(f, 9, hy + 5, ...p.eye);
  setPixel(f, 9, hy + 6, ...p.eye);

  // Beards (sculpted, not blocky)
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

  // --- Torso, Layered Collar & Robes ---
  const by = hy + 9;
  const footY = 30; // Strict anchor so outline sits at y=31

  if (cfg.ageType === 'hero') {
    // Azure shoulder mantles with silver cloud trim + pale mist-celadon cross-collar inner coat
    fillRect(f, 4, by, 8, 6, p.robePrimary);
    fillRect(f, 4, by, 2, 1, p.trim); // left silver cloud shoulder trim
    fillRect(f, 10, by, 2, 1, p.trim); // right silver cloud shoulder trim
    setPixel(f, 7, by, ...p.robeInner);
    setPixel(f, 8, by, ...p.robeInner);
    setPixel(f, 7, by + 1, ...p.robeInner);
    setPixel(f, 8, by + 1, ...p.trim);
    setPixel(f, 7, by + 2, ...p.robeInner);
    // Brown leather belt + cyan jade Bi medallion
    fillRect(f, 4, by + 4, 8, 2, p.sash);
    fillRect(f, 7, by + 4, 2, 2, p.weaponAccent);
    // Wide mist-celadon sleeves + brown leather bracers
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 2, lArmY, 2, 4, p.robeInner);
    setPixel(f, 3, lArmY + 2, ...p.sash); // brown bracer
    setPixel(f, 3, lArmY + 3, ...p.skin);
    setPixel(f, 2, lArmY + 4, ...p.robeInner); // draping sleeve hem
    fillRect(f, 12, rArmY, 2, 4, p.robeInner);
    setPixel(f, 12, rArmY + 2, ...p.sash);
    setPixel(f, 12, rArmY + 3, ...p.skin);
    setPixel(f, 13, rArmY + 4, ...p.robeInner);
    // Split azure coat panels revealing mist trousers + silver cloud hem + hanging cyan tassel!
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robeInner);
    fillRect(f, 4, legTop, 2, footY - legTop - 1, p.robePrimary);
    fillRect(f, 10, legTop, 2, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop, p.robePrimary); // center flap
    fillRect(f, 7, legTop, 1, 3, p.weaponAccent); // cyan tassel
    setPixel(f, 4, footY - 2, ...p.trim);
    setPixel(f, 11, footY - 2, ...p.trim);
    setPixel(f, 7, footY - 1, ...p.trim);
  } else if (cfg.ageType === 'youth') {
    // Cream tunic + olive V-collar trim + puffy slate trousers + white leg wraps
    fillRect(f, 5, by, 6, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.sash);
    setPixel(f, 8, by, ...p.sash);
    setPixel(f, 6, by, ...p.trim);
    setPixel(f, 9, by, ...p.trim);
    setPixel(f, 7, by + 1, ...p.trim);
    fillRect(f, 5, by + 4, 6, 1, p.trim); // belt
    // Puffy cuffed sleeves + wraps
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 3, lArmY, 2, 3, p.robePrimary);
    setPixel(f, 3, lArmY + 3, ...p.trim);
    setPixel(f, 3, lArmY + 4, ...p.skin);
    fillRect(f, 11, rArmY, 2, 3, p.robePrimary);
    setPixel(f, 12, rArmY + 3, ...p.trim);
    setPixel(f, 12, rArmY + 4, ...p.skin);
    // Slate trousers + white leg wraps
    const legTop = by + 6;
    fillRect(f, 5, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 9, legTop, 2, footY - legTop - 2, p.robeInner);
    fillRect(f, 5, footY - 2, 2, 2, p.sash); // white leg wraps
    fillRect(f, 9, footY - 2, 2, 2, p.sash);
  } else if (cfg.ageType === 'young_adult') {
    // Layered pale jade scholar robe + darker jade trim + hanging gold belt tassel
    fillRect(f, 5, by, 6, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.robeInner); // crisp white collar
    setPixel(f, 8, by, ...p.robeInner);
    setPixel(f, 5, by, ...p.trim);
    setPixel(f, 10, by, ...p.trim);
    fillRect(f, 6, by + 1, 1, 3, p.trim);
    fillRect(f, 5, by + 4, 6, 2, p.trim); // jade belt
    setPixel(f, 9, by + 5, ...p.sash); // gold pendant
    // Wide flowing scholar sleeves
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 3, lArmY, 2, 5, p.robePrimary);
    setPixel(f, 2, lArmY + 3, ...p.robeShade);
    setPixel(f, 3, lArmY + 5, ...p.skin);
    fillRect(f, 11, rArmY, 2, 5, p.robePrimary);
    setPixel(f, 13, rArmY + 3, ...p.robeShade);
    setPixel(f, 12, rArmY + 5, ...p.skin);
    // Split flowing scholar robe + white under-skirt + gold tassel
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop - 1, p.robeInner);
    fillRect(f, 5, legTop, 1, footY - legTop - 1, p.trim);
    fillRect(f, 9, legTop + 1, 1, 3, p.sash); // gold waist tassel
  } else if (isMiddle) {
    // Broad muscular build: charcoal sleeveless vest + tan lapels + slate sleeves + cinnabar sash
    fillRect(f, 4, by, 8, 6, p.robePrimary);
    setPixel(f, 7, by, ...p.trim);
    setPixel(f, 8, by, ...p.trim);
    fillRect(f, 4, by, 1, 5, p.trim); // vest lapel border
    fillRect(f, 11, by, 1, 5, p.trim);
    fillRect(f, 4, by + 4, 8, 2, p.sash); // cinnabar sash
    setPixel(f, 5, by + 5, ...p.weaponAccent); // leather belt pouch
    // Rolled slate sleeves + tan wrist wraps
    const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
    const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
    fillRect(f, 2, lArmY, 2, 3, p.robeInner);
    setPixel(f, 2, lArmY + 3, ...p.trim);
    setPixel(f, 2, lArmY + 4, ...p.skin);
    fillRect(f, 12, rArmY, 2, 3, p.robeInner);
    setPixel(f, 13, rArmY + 3, ...p.trim);
    setPixel(f, 13, rArmY + 4, ...p.skin);
    // Split long heavy coat + hanging red sash end
    const legTop = by + 6;
    fillRect(f, 4, legTop, 8, footY - legTop - 1, p.robePrimary);
    fillRect(f, 7, legTop, 2, footY - legTop - 1, p.robeShade);
    fillRect(f, 9, legTop, 1, 4, p.sash); // hanging cinnabar ribbon
  } else {
    // Elder: pure-white flowing outer cloak with slate borders over deep slate inner robe + silver tie
    fillRect(f, 4, by, 8, 6, p.robeInner);
    fillRect(f, 4, by, 2, 6, p.robePrimary);
    fillRect(f, 10, by, 2, 6, p.robePrimary);
    setPixel(f, 6, by + 1, ...p.trim);
    setPixel(f, 9, by + 1, ...p.trim);
    fillRect(f, 5, by + 4, 6, 1, p.sash); // silver waist sash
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

  // --- Walk Stride Boots (anchored strictly so lowest opaque pixel outline hits y=31!) ---
  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 5, leftFootY - 1, 2, 2, p.boot);
  fillRect(f, 9, rightFootY - 1, 2, 2, p.boot);
  if (leftFootY < footY && rightFootY < footY) {
    setPixel(f, 6, footY, ...p.boot);
    setPixel(f, 9, footY, ...p.boot);
  }

  // --- Signature Weapons / Staff ---
  if (cfg.ageType === 'hero') {
    // Spirit Jian angled down-left in right hand + dragon jade guard + cyan tassel
    setPixel(f, 3, by + 3, ...p.weaponAccent);
    setPixel(f, 2, by + 4, ...p.weaponAccent);
    setPixel(f, 2, by + 5, ...p.weaponMetal);
    setPixel(f, 1, by + 6, ...p.weaponMetal);
    setPixel(f, 1, by + 7, ...p.weaponMetal);
    setPixel(f, 1, by + 3, ...p.weaponAccent); // flowing sword tassel
  } else if (cfg.ageType === 'young_adult') {
    // Ornate gold-guarded Jian diagonally over right shoulder (viewer's left!)
    setPixel(f, 2, by - 4, ...p.sash); // pommel
    setPixel(f, 3, by - 3, ...p.weaponMetal);
    setPixel(f, 4, by - 2, ...p.weaponAccent); // gold guard
    setPixel(f, 5, by - 1, ...p.weaponMetal);
  } else if (cfg.ageType === 'youth' || isMiddle) {
    // Sword at left hip (viewer's right) angled backward
    setPixel(f, 10, by + 4, ...p.weaponAccent);
    setPixel(f, 11, by + 4, ...p.weaponAccent);
    setPixel(f, 12, by + 5, ...p.weaponMetal);
    setPixel(f, 13, by + 6, ...p.weaponMetal);
    setPixel(f, 14, by + 7, ...p.weaponMetal);
  } else if (cfg.ageType === 'elder') {
    // Gnarled wooden staff in right hand (x=2) with burl top, stopping at y=28 so y=30..31 stays pure centered boots
    fillRect(f, 2, hy + 5, 1, footY - (hy + 5) - 1, p.weaponMetal);
    setPixel(f, 1, hy + 4, ...p.weaponMetal);
    setPixel(f, 2, hy + 4, ...p.weaponMetal);
    setPixel(f, 3, hy + 8, ...p.weaponMetal); // natural wooden crook
    // Dark slate scabbard at left hip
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

  // Hair Ornament / Topknot
  if (cfg.ageType === 'hero') {
    fillRect(f, 7, topY, 2, 2, p.trim);
    setPixel(f, 5, topY + 1, ...p.trim);
    setPixel(f, 10, topY + 1, ...p.trim);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 7, topY + 1, 2, 2, p.sash);
  } else {
    fillRect(f, 7, topY + 1, 2, 2, p.hair);
  }

  // Back of Head
  const hy = topY + 3;
  fillRect(f, 4, hy, 8, 9, p.hair);
  fillRect(f, 5, hy + 1, 6, 2, p.hairLight);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 5, hy + 8, 6, 4, p.hair);
    if (cfg.ageType === 'hero') {
      // Twin azure hair ribbons trailing down back
      fillRect(f, 6, hy + 3, 1, 7, p.robePrimary);
      fillRect(f, 9, hy + 3, 1, 7, p.robePrimary);
      setPixel(f, 10, hy + 9, ...p.robePrimary);
    }
  }

  // Back Torso + Sash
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

  // Back Arms & Sleeves
  const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
  const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
  const sleeve = cfg.ageType === 'hero' ? p.robeInner : isMiddle ? p.robeInner : p.robePrimary;
  fillRect(f, bodyX - 2, lArmY, 2, 4, sleeve);
  fillRect(f, bodyX + bodyW, rArmY, 2, 4, sleeve);

  // Lower Coat / Trousers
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

  // Boots
  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 5, leftFootY - 1, 2, 2, p.boot);
  fillRect(f, 9, rightFootY - 1, 2, 2, p.boot);

  // Anatomically mirrored Back Weapons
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

  // Crown / Hairpin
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

  // Head Profile (tapered chin & brow)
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
  setPixel(f, px(2), hy + 4, ...p.hair); // brow
  setPixel(f, px(2), hy + 5, ...p.eye);
  setPixel(f, px(2), hy + 6, ...p.eye);
  setPixel(f, px(2), hy + 8, ...p.skinShade);

  // Trailing hair + hero's streaming navy ribbons (matches action_sheet.jpg pose 1!)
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

  // Torso Profile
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
    setPixel(f, px(0), by, ...p.trim); // shoulder cloud trim
    // Flowing mist-celadon wide sleeve trailing behind (just like action_sheet.jpg!)
    setPixel(f, px(-3), by + 2, ...p.robeInner);
    setPixel(f, px(-4), by + 3, ...p.robeInner);
    setPixel(f, px(-4), by + 4, ...p.robeInner);
  }
  for (let off = -torsoHalf; off <= torsoHalf; off++) {
    setPixel(f, px(off), by + 4, ...p.sash);
    setPixel(f, px(off), by + 5, ...p.sash);
  }

  // Foreground Arm
  const armSwing = step === 1 ? 1 : step === -1 ? -1 : 0;
  const sleeve = cfg.ageType === 'hero' ? p.robeInner : isMiddle ? p.robeInner : p.robePrimary;
  for (let y = 1; y <= 3; y++) {
    setPixel(f, px(armSwing), by + y, ...sleeve);
    setPixel(f, px(armSwing - 1), by + y, ...p.robeShade);
  }
  setPixel(f, px(armSwing), by + 4, ...(cfg.ageType === 'hero' ? p.sash : p.skin));
  setPixel(f, px(armSwing), by + 5, ...p.skin);

  // Lower Robe & Striding Boots
  const legTop = by + 6;
  const footY = 30;
  const skirtCol = isYouth ? p.robeInner : p.robePrimary;
  for (let y = legTop; y < footY - 1; y++) {
    for (let off = -2; off <= 2; off++) {
      setPixel(f, px(off), y, ...(off === -2 ? p.robeShade : skirtCol));
    }
  }
  if (cfg.ageType === 'hero' && step !== 0) {
    // Open stride coat tail revealing pale inner trousers (matches action_sheet.jpg!)
    setPixel(f, px(-3), legTop + 3, ...p.robePrimary);
    setPixel(f, px(-3), legTop + 4, ...p.trim);
    setPixel(f, px(1), legTop + 2, ...p.robeInner);
  }

  if (step === 0) {
    fillRect(f, Math.min(px(-1), px(1)), footY - 1, 3, 2, p.boot);
  } else {
    const frontOff = step === 1 ? 2 : 1;
    const backOff = step === 1 ? -2 : -1;
    fillRect(f, Math.min(px(frontOff), px(frontOff - dir)), footY - 1, 2, 2, p.boot);
    fillRect(f, Math.min(px(backOff), px(backOff - dir)), footY - 1, 2, 2, p.boot);
  }

  // Independent Left/Right Weapon Silhouettes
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
// HIGH-FIDELITY 32x32 RENDERER (2x Horizontal Resolution + Original Silhouette Sampling!)
// Preserves Gongbi sleeve drapes, sword guards, cloud trim, beards, and proportions closely
// ============================================================================

/**
 * Projects the original portrait's lower-body robe/sleeves/weapon silhouette directly
 * onto a 32x32 pixel grid as a color-faithful foundation, then refines with crisp pixel anatomy.
 */
function sampleOriginalBodySilhouettes32(
  bmp: OriginalForegroundBitmap | null,
  dest: PixelBuffer,
  yStart: number,
  yEnd: number,
  xCenter: number,
  halfSpan: number
) {
  if (!bmp) return;
  for (let py = yStart; py <= yEnd; py++) {
    const ny = 0.24 + ((py - yStart) / Math.max(1, yEnd - yStart)) * 0.72;
    const sy = Math.min(bmp.height - 1, Math.floor(ny * bmp.height));
    for (let px = xCenter - halfSpan; px <= xCenter + halfSpan; px++) {
      const nx = (px - (xCenter - halfSpan)) / (halfSpan * 2);
      const sx = Math.min(bmp.width - 1, Math.floor(nx * bmp.width));
      const idx = (sy * bmp.width + sx) * 4;
      if (bmp.data[idx + 3] < 128) continue;
      const r = bmp.data[idx];
      const g = bmp.data[idx + 1];
      const b = bmp.data[idx + 2];
      // Skip dark ink outline noise during projection; our crisp tinted outline comes last
      if (r < 48 && g < 48 && b < 48) continue;
      setPixel(dest, px, py, r, g, b, 255);
    }
  }
}

function drawDown32x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  bmp: OriginalForegroundBitmap | null,
  step: -1 | 0 | 1
): PixelBuffer {
  const f = createBuffer(32, 32);
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 4 : 2) + bob;
  const footY = 30;

  // Step 1: Project actual Gongbi torso/robe/sleeves/weapon silhouette directly from original artwork!
  sampleOriginalBodySilhouettes32(bmp, f, topY + 11, footY - 1, 16, isYouth ? 9 : 12);

  // Step 2: Crisp 32x32 Head & Topknot (~11px tall Gen 4/5 proportions with accurate Gongbi face/hair)
  const hy = topY + 3;
  // Crown / Topknot
  if (cfg.ageType === 'hero') {
    fillRect(f, 14, topY, 4, 3, p.trim);
    fillRect(f, 15, topY + 1, 2, 2, p.weaponAccent);
    drawLine(f, 12, topY + 2, 19, topY + 2, p.trim);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 14, topY + 1, 4, 2, p.sash);
    drawLine(f, 13, topY + 2, 18, topY + 2, p.sash);
  } else {
    fillRect(f, 14, topY + 1, 4, 2, p.hair);
    if (cfg.ageType === 'elder') drawLine(f, 13, topY + 1, 18, topY + 1, p.trim);
  }

  // Head silhouette (10px wide tapering to 6px chin)
  fillRect(f, 11, hy, 10, 3, p.hair);
  fillRect(f, 12, hy + 1, 8, 1, p.hairLight);
  fillRect(f, 11, hy + 2, 10, 5, p.skin);
  fillRect(f, 12, hy + 7, 8, 2, p.skin);
  fillRect(f, 13, hy + 9, 6, 1, p.skinShade);
  // Temple hair & long flowing side locks
  fillRect(f, 10, hy + 1, 2, 6, p.hair);
  fillRect(f, 20, hy + 1, 2, 6, p.hair);
  setPixel(f, 12, hy + 2, ...p.hair);
  setPixel(f, 19, hy + 2, ...p.hair);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 9, hy + 3, 2, 8, p.hair);
    fillRect(f, 21, hy + 3, 2, 8, p.hair);
  }
  if (cfg.ageType === 'hero') {
    // Twin long azure hair ribbons streaming right!
    drawLine(f, 21, hy + 1, 27, hy + 4, p.robePrimary);
    drawLine(f, 21, hy + 3, 26, hy + 7, p.robeShade);
  }
  // Sharp eyes & eyebrows
  drawLine(f, 12, hy + 4, 14, hy + 4, p.hair);
  drawLine(f, 17, hy + 4, 19, hy + 4, p.hair);
  fillRect(f, 13, hy + 5, 2, 2, p.eye);
  fillRect(f, 17, hy + 5, 2, 2, p.eye);
  setPixel(f, 13, hy + 5, ...p.hairLight);
  setPixel(f, 17, hy + 5, ...p.hairLight);

  if (isMiddle) {
    fillRect(f, 12, hy + 7, 8, 2, p.hair);
    fillRect(f, 13, hy + 9, 6, 2, p.hair);
    fillRect(f, 15, hy + 7, 2, 1, p.skinShade);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, 12, hy + 7, 8, 2, p.hair);
    fillRect(f, 13, hy + 9, 6, 4, p.hair);
    fillRect(f, 14, hy + 13, 4, 3, p.hairLight);
  }

  // Step 3: Crisp Gongbi Collar, Belt, Sleeves, Weapon & Stride Reinforcement (keeps sampled colors sharp!)
  const by = hy + 10;
  fillRect(f, 14, by, 4, 2, p.robeInner);
  setPixel(f, 15, by + 1, ...p.trim);
  setPixel(f, 16, by + 1, ...p.trim);
  fillRect(f, 11, by + 5, 10, 2, p.sash);
  if (cfg.ageType === 'hero') {
    fillRect(f, 15, by + 5, 2, 2, p.weaponAccent); // jade Bi medallion
    fillRect(f, 15, by + 7, 2, 4, p.weaponAccent); // cyan tassel
    // Jian sword held cleanly on viewer's left
    drawLine(f, 8, by + 3, 2, by + 11, p.weaponMetal);
    fillRect(f, 7, by + 2, 3, 2, p.weaponAccent);
    drawLine(f, 6, by + 2, 4, by + 6, p.weaponAccent);
  } else if (cfg.ageType === 'young_adult') {
    // Diagonal gold-guarded Jian over right shoulder
    drawLine(f, 8, by - 5, 13, by, p.weaponMetal);
    fillRect(f, 9, by - 3, 3, 2, p.weaponAccent);
    setPixel(f, 7, by - 6, ...p.sash);
  } else if (cfg.ageType === 'elder') {
    // Crooked wooden staff in right hand (x=7) stopping at y=28
    drawLine(f, 7, hy + 5, 7, footY - 2, p.weaponMetal);
    fillRect(f, 6, hy + 3, 3, 2, p.weaponMetal);
    setPixel(f, 8, hy + 8, ...p.weaponMetal);
    // Scabbard at left hip
    drawLine(f, 20, by + 4, 25, by + 10, p.weaponAccent);
    setPixel(f, 25, by + 10, ...p.sash);
  }

  // Grounded boots at y=29..30 centered around x=15.5
  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 11, leftFootY - 1, 3, 2, p.boot);
  fillRect(f, 18, rightFootY - 1, 3, 2, p.boot);
  if (leftFootY < footY && rightFootY < footY) {
    fillRect(f, 12, footY, 2, 1, p.boot);
    fillRect(f, 18, footY, 2, 1, p.boot);
  }
  return f;
}

function drawUp32x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  step: -1 | 0 | 1
): PixelBuffer {
  // Upscaled crisp 32x32 back view mirroring the full-detail costume & hair ribbons
  const f = createBuffer(32, 32);
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 4 : 2) + bob;
  const hy = topY + 3;
  const by = hy + 10;
  const footY = 30;

  if (cfg.ageType === 'hero') {
    fillRect(f, 14, topY, 4, 3, p.trim);
    drawLine(f, 12, topY + 2, 19, topY + 2, p.trim);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, 14, topY + 1, 4, 2, p.sash);
  } else {
    fillRect(f, 14, topY + 1, 4, 2, p.hair);
  }

  fillRect(f, 11, hy, 10, 10, p.hair);
  fillRect(f, 12, hy + 1, 8, 2, p.hairLight);
  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, 12, hy + 9, 8, 6, p.hair);
    if (cfg.ageType === 'hero') {
      drawLine(f, 13, hy + 3, 12, hy + 12, p.robePrimary);
      drawLine(f, 18, hy + 3, 20, hy + 12, p.robePrimary);
    }
  }

  const bodyW = isMiddle ? 12 : 10;
  const bodyX = 16 - Math.floor(bodyW / 2);
  fillRect(f, bodyX, by, bodyW, 6, p.robePrimary);
  fillRect(f, bodyX + 1, by + 1, bodyW - 2, 3, p.robeShade);
  fillRect(f, bodyX, by + 5, bodyW, 2, p.sash);

  const lArmY = by + 1 + (step === 1 ? 1 : step === -1 ? -1 : 0);
  const rArmY = by + 1 + (step === -1 ? 1 : step === 1 ? -1 : 0);
  const sleeve = cfg.ageType === 'hero' || isMiddle ? p.robeInner : p.robePrimary;
  fillRect(f, bodyX - 3, lArmY, 3, 5, sleeve);
  fillRect(f, bodyX + bodyW, rArmY, 3, 5, sleeve);

  const legTop = by + 7;
  if (isYouth) {
    fillRect(f, 11, legTop, 3, footY - legTop - 3, p.robeInner);
    fillRect(f, 18, legTop, 3, footY - legTop - 3, p.robeInner);
    fillRect(f, 11, footY - 3, 3, 2, p.sash);
    fillRect(f, 18, footY - 3, 3, 2, p.sash);
  } else {
    fillRect(f, 10, legTop, 12, footY - legTop - 1, p.robePrimary);
    fillRect(f, 12, legTop + 1, 8, footY - legTop - 3, p.robeShade);
    if (cfg.ageType === 'hero') {
      fillRect(f, 10, footY - 2, 2, 1, p.trim);
      fillRect(f, 20, footY - 2, 2, 1, p.trim);
    }
  }

  const leftFootY = step === 1 ? footY : step === -1 ? footY - 1 : footY;
  const rightFootY = step === -1 ? footY : step === 1 ? footY - 1 : footY;
  fillRect(f, 11, leftFootY - 1, 3, 2, p.boot);
  fillRect(f, 18, rightFootY - 1, 3, 2, p.boot);

  if (cfg.ageType === 'young_adult') {
    drawLine(f, 23, by - 5, 11, by + 8, p.weaponMetal);
    fillRect(f, 20, by - 3, 3, 2, p.weaponAccent);
    setPixel(f, 24, by - 6, ...p.sash);
  } else if (cfg.ageType === 'elder') {
    drawLine(f, 24, hy + 5, 24, footY - 2, p.weaponMetal);
    fillRect(f, 23, hy + 3, 3, 2, p.weaponMetal);
    drawLine(f, 11, by + 4, 6, by + 10, p.weaponAccent);
  } else if (cfg.ageType === 'hero') {
    drawLine(f, 24, rArmY + 3, 28, rArmY + 9, p.weaponMetal);
    fillRect(f, 23, rArmY + 2, 2, 2, p.weaponAccent);
  }

  return f;
}

function drawSide32x32(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  facing: 'left' | 'right',
  step: -1 | 0 | 1
): PixelBuffer {
  const f = createBuffer(32, 32);
  const isLeft = facing === 'left';
  const dir = isLeft ? -1 : 1;
  const isYouth = cfg.ageType === 'youth';
  const isMiddle = cfg.ageType === 'middle_aged';
  const bob = step !== 0 ? -1 : 0;
  const topY = (isYouth ? 4 : 2) + bob;
  const px = (off: number) => (isLeft ? 15 - off : 16 + off);

  if (cfg.ageType === 'hero') {
    fillRect(f, Math.min(px(-1), px(1)), topY, 3, 2, p.trim);
    setPixel(f, px(0), topY + 1, ...p.weaponAccent);
  } else if (cfg.ageType === 'young_adult') {
    fillRect(f, Math.min(px(-1), px(1)), topY + 1, 3, 2, p.sash);
  } else {
    fillRect(f, Math.min(px(-1), px(1)), topY + 1, 3, 2, p.hair);
  }

  const hy = topY + 3;
  for (let y = 0; y < 10; y++) {
    const maxOff = y >= 8 ? 3 : 4;
    for (let off = -4; off <= maxOff; off++) {
      if (y === 0 && Math.abs(off) === 4) continue;
      const isHair = off <= -1 || y <= 2;
      setPixel(f, px(off), hy + y, ...(isHair ? p.hair : p.skin));
    }
  }
  setPixel(f, px(-3), hy + 2, ...p.hairLight);
  setPixel(f, px(2), hy + 4, ...p.hair);
  fillRect(f, Math.min(px(2), px(3)), hy + 5, 2, 2, p.eye);
  setPixel(f, px(2), hy + 9, ...p.skinShade);

  if (cfg.ageType === 'hero' || cfg.ageType === 'young_adult') {
    fillRect(f, Math.min(px(-5), px(-7)), hy + 3, 3, 8, p.hair);
    if (cfg.ageType === 'hero') {
      drawLine(f, px(-5), hy + 2, px(-11), hy + 5, p.robePrimary);
      drawLine(f, px(-5), hy + 4, px(-10), hy + 7, p.robeShade);
    }
  }
  if (isMiddle) {
    fillRect(f, Math.min(px(1), px(4)), hy + 7, 4, 3, p.hair);
  } else if (cfg.ageType === 'elder') {
    fillRect(f, Math.min(px(1), px(4)), hy + 7, 4, 6, p.hair);
  }

  const by = hy + 10;
  const torsoHalf = isMiddle ? 4 : 3;
  for (let y = 0; y < 7; y++) {
    for (let off = -torsoHalf; off <= torsoHalf; off++) {
      setPixel(f, px(off), by + y, ...p.robePrimary);
    }
  }
  setPixel(f, px(torsoHalf), by, ...p.robeInner);
  setPixel(f, px(torsoHalf), by + 1, ...p.trim);
  if (cfg.ageType === 'hero') {
    fillRect(f, Math.min(px(-4), px(-7)), by + 2, 4, 4, p.robeInner);
  }
  for (let off = -torsoHalf; off <= torsoHalf; off++) {
    setPixel(f, px(off), by + 5, ...p.sash);
    setPixel(f, px(off), by + 6, ...p.sash);
  }

  const armSwing = step === 1 ? 2 : step === -1 ? -2 : 0;
  const sleeve = cfg.ageType === 'hero' || isMiddle ? p.robeInner : p.robePrimary;
  for (let y = 1; y <= 4; y++) {
    setPixel(f, px(armSwing), by + y, ...sleeve);
    setPixel(f, px(armSwing - 1), by + y, ...p.robeShade);
  }
  setPixel(f, px(armSwing), by + 5, ...p.skin);

  const legTop = by + 7;
  const footY = 30;
  const skirtCol = isYouth ? p.robeInner : p.robePrimary;
  for (let y = legTop; y < footY - 1; y++) {
    for (let off = -3; off <= 3; off++) {
      setPixel(f, px(off), y, ...(off === -3 ? p.robeShade : skirtCol));
    }
  }

  if (step === 0) {
    fillRect(f, Math.min(px(-2), px(2)), footY - 1, 5, 2, p.boot);
  } else {
    const frontOff = step === 1 ? 4 : 2;
    const backOff = step === 1 ? -4 : -2;
    fillRect(f, Math.min(px(frontOff), px(frontOff - dir * 2)), footY - 1, 3, 2, p.boot);
    fillRect(f, Math.min(px(backOff), px(backOff - dir * 2)), footY - 1, 3, 2, p.boot);
  }

  if (cfg.ageType === 'hero') {
    if (!isLeft) {
      drawLine(f, px(armSwing + 1), by + 5, px(armSwing + 6), by + 9, p.weaponMetal);
      fillRect(f, px(armSwing), by + 4, 2, 2, p.weaponAccent);
    } else {
      drawLine(f, px(-3), by + 5, px(-7), by + 9, p.weaponMetal);
    }
  } else if (cfg.ageType === 'elder') {
    if (!isLeft) {
      drawLine(f, px(armSwing + 2), hy + 5, px(armSwing + 2), footY - 2, p.weaponMetal);
      fillRect(f, px(armSwing + 1), hy + 3, 3, 2, p.weaponMetal);
    } else {
      drawLine(f, px(-1), by + 5, px(-5), by + 9, p.weaponAccent);
      drawLine(f, px(3), hy + 6, px(3), footY - 2, p.weaponMetal);
    }
  }

  return f;
}

export interface ConvertedCharacterResult {
  id: string;
  name: string;
  role: string;
  sourcePath: string;
  frameWidth: number;
  frameHeight: number;
  detailMode: CharacterDetailMode;
  sheet: PixelBuffer; // 64x128 or 128x128
  paletteHex: string[];
  extractedFromOriginal: RGB[];
  tresContent: string;
}

function buildCharacterSpriteFramesTres(
  id: string,
  frameW: number,
  frameH: number
): string {
  const texPath = `res://assets/characters/${id}/${id}.png`;
  const lines: string[] = [];
  lines.push('[gd_resource type="SpriteFrames" load_steps=18 format=3]');
  lines.push('');
  lines.push(`[ext_resource type="Texture2D" path="${texPath}" id="1_sheet"]`);
  lines.push('');

  const dirs: Direction[] = ['down', 'left', 'right', 'up'];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      lines.push(`[sub_resource type="AtlasTexture" id="AtlasTexture_${dirs[r]}_${c}"]`);
      lines.push('atlas = ExtResource("1_sheet")');
      lines.push(`region = Rect2(${c * frameW}, ${r * frameH}, ${frameW}, ${frameH})`);
      lines.push('');
    }
  }

  lines.push('[resource]');
  const animBlocks: string[] = [];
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
  }
  lines.push(`animations = [${animBlocks.join(', ')}]`);
  lines.push('');
  return lines.join('\n');
}

function renderFrameWithOutline(
  cfg: PilotCharacterConfig,
  p: CharacterPaletteSpec,
  bmp: OriginalForegroundBitmap | null,
  dir: Direction,
  step: -1 | 0 | 1,
  detailMode: CharacterDetailMode
): PixelBuffer {
  const fw = detailMode === '32x32' ? 32 : 16;
  const fh = 32;
  let raw: PixelBuffer;
  if (detailMode === '32x32') {
    if (dir === 'down') raw = drawDown32x32(cfg, p, bmp, step);
    else if (dir === 'up') raw = drawUp32x32(cfg, p, step);
    else raw = drawSide32x32(cfg, p, dir, step);
  } else {
    if (dir === 'down') raw = drawDown16x32(cfg, p, step);
    else if (dir === 'up') raw = drawUp16x32(cfg, p, step);
    else raw = drawSide16x32(cfg, p, dir, step);
  }

  const outlined = applyTintedOutline(raw, 0.34);

  let maxOpaqueY = -1;
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      if (outlined.data[(y * fw + x) * 4 + 3] === 255) {
        if (y > maxOpaqueY) maxOpaqueY = y;
      }
    }
  }
  if (maxOpaqueY >= 0 && maxOpaqueY !== 31) {
    const shiftY = 31 - maxOpaqueY;
    const shifted = createBuffer(fw, fh);
    blitBuffer(shifted, outlined, 0, shiftY);
    return enforceBinaryAlpha(shifted);
  }
  return enforceBinaryAlpha(outlined);
}

export async function convertPilotCharacter(
  cfg: PilotCharacterConfig,
  detailMode: CharacterDetailMode = '16x32'
): Promise<ConvertedCharacterResult> {
  const url = `/api/original?path=${encodeURIComponent(cfg.sourcePath)}`;
  const [extracted, origBmp] = await Promise.all([
    extractPaletteFromOriginalUrl(url, 14),
    loadOriginalForeground(url),
  ]);

  const calibratedPalette = sampleCalibratedPalette(cfg, origBmp);
  const fw = detailMode === '32x32' ? 32 : CHAR_FRAME_W;
  const fh = CHAR_FRAME_H;
  const sheet = createBuffer(CHAR_COLS * fw, CHAR_ROWS * fh);
  const dirs: Direction[] = ['down', 'left', 'right', 'up'];

  for (let r = 0; r < dirs.length; r++) {
    const dir = dirs[r];
    const standFrame = renderFrameWithOutline(cfg, calibratedPalette, origBmp, dir, 0, detailMode);
    const leftStepFrame = renderFrameWithOutline(cfg, calibratedPalette, origBmp, dir, -1, detailMode);
    const rightStepFrame = renderFrameWithOutline(cfg, calibratedPalette, origBmp, dir, 1, detailMode);

    blitBuffer(sheet, standFrame, 0 * fw, r * fh);
    blitBuffer(sheet, leftStepFrame, 1 * fw, r * fh);
    blitBuffer(sheet, cloneBuffer(standFrame), 2 * fw, r * fh);
    blitBuffer(sheet, rightStepFrame, 3 * fw, r * fh);
  }

  const finalSheet = quantizeBuffer(enforceBinaryAlpha(sheet), 16);

  // Guarantee stand[0] === stand[2] pixel-for-pixel after quantization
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
    detailMode,
    sheet: finalSheet,
    paletteHex: info.hexPalette,
    extractedFromOriginal: extracted,
    tresContent: buildCharacterSpriteFramesTres(cfg.id, fw, fh),
  };
}

export async function convertAllPilotCharacters(
  detailMode: CharacterDetailMode = '16x32'
): Promise<ConvertedCharacterResult[]> {
  const results: ConvertedCharacterResult[] = [];
  for (const cfg of PILOT_CHARACTER_CONFIGS) {
    results.push(await convertPilotCharacter(cfg, detailMode));
  }
  return results;
}

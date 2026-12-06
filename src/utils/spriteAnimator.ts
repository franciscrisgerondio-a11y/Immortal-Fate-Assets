export type SpriteAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'skill'
  | 'guard'
  | 'heal'
  | 'hit'
  | 'victory'
  | 'defeat';

export interface AnimMeta {
  id: SpriteAnimState;
  label: string;
  category: 'Movement' | 'Combat';
  durationMs: number;
  loop: boolean;
  description: string;
}

export const SPRITE_ANIMATIONS: AnimMeta[] = [
  {
    id: 'idle',
    label: 'Idle Stance',
    category: 'Movement',
    durationMs: 2200,
    loop: true,
    description: 'Feet pinned to ground plane with subtle Gongbi chest breathing and hair sway.',
  },
  {
    id: 'walk',
    label: 'Walk Cycle',
    category: 'Movement',
    durationMs: 640,
    loop: true,
    description: '4-beat martial stride with grounded footfalls, weight shift, and dust motes.',
  },
  {
    id: 'run',
    label: 'Qinggong Sprint',
    category: 'Movement',
    durationMs: 420,
    loop: true,
    description: 'Lightness-art dash with deep forward lean, wind ribbons, and cyan afterimages.',
  },
  {
    id: 'attack',
    label: 'Jian Strike',
    category: 'Combat',
    durationMs: 680,
    loop: false,
    description: 'Anticipation crouch, rapid lunge strike, sweeping steel Jian arc, and stance recovery.',
  },
  {
    id: 'skill',
    label: 'Azure Sword Qi',
    category: 'Combat',
    durationMs: 920,
    loop: false,
    description: 'Two-finger sword-seal channeling over a rotating Bagua ground sigil with Qi wave.',
  },
  {
    id: 'guard',
    label: 'Qi Guard',
    category: 'Combat',
    durationMs: 760,
    loop: false,
    description: 'Rooted defensive sword brace surrounded by a shimmering Bagua jade barrier.',
  },
  {
    id: 'heal',
    label: 'Spirit Pill',
    category: 'Combat',
    durationMs: 880,
    loop: false,
    description: 'Centered breath stance drawing rising emerald-jade restorative spirit motes.',
  },
  {
    id: 'hit',
    label: 'Hit Stagger',
    category: 'Combat',
    durationMs: 440,
    loop: false,
    description: 'Crisp impact flash, knockback lean, micro-stagger, and ember sparks.',
  },
  {
    id: 'victory',
    label: 'Victory Salute',
    category: 'Combat',
    durationMs: 1100,
    loop: false,
    description: 'Grounded sword salute flourish with ascending golden-jade celebration motes.',
  },
  {
    id: 'defeat',
    label: 'Defeat / Fall',
    category: 'Combat',
    durationMs: 900,
    loop: false,
    description: 'Smooth collapse compression down onto the ground shadow with fading spirit wisps.',
  },
];

export interface TrimmedCharacterFrame {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  /** Horizontal center of feet (bottom 12% of opaque body) as 0..1 of width */
  footCenterXRatio: number;
  /** Width of feet stance as 0..1 of width */
  footSpanRatio: number;
  /** Cached progressive 0.5x downscaled mip levels with high-definition ink preservation */
  mips?: HTMLCanvasElement[];
}

export interface CharacterSpriteBundle {
  idle: TrimmedCharacterFrame;
  walk?: TrimmedCharacterFrame;
  attack?: TrimmedCharacterFrame;
  skill?: TrimmedCharacterFrame;
  guard?: TrimmedCharacterFrame;
}

const bundleCache = new Map<string, Promise<CharacterSpriteBundle>>();

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function isNearWhite(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const chroma = maxC - minC;
  return minC >= 222 && chroma <= 28;
}

/**
 * Generates a 2x step-down mipmap chain with subtle dark-ink definition preservation
 * so fine Gongbi lineart, eyes, and embroidery never turn blurry when scaled down.
 */
function buildSharpenedMipChain(base: HTMLCanvasElement): HTMLCanvasElement[] {
  const mips: HTMLCanvasElement[] = [base];
  let curr = base;

  while (curr.width > 120 && curr.height > 120 && mips.length < 4) {
    const nw = Math.max(1, Math.round(curr.width * 0.5));
    const nh = Math.max(1, Math.round(curr.height * 0.5));
    const next = document.createElement('canvas');
    next.width = nw;
    next.height = nh;
    const nCtx = next.getContext('2d');
    if (!nCtx) break;
    nCtx.imageSmoothingEnabled = true;
    nCtx.imageSmoothingQuality = 'high';
    nCtx.drawImage(curr, 0, 0, nw, nh);

    // Subtle 3x3 unsharp mask on RGB (preserving alpha) so fine Gongbi ink lines stay crisp
    if (nw >= 90 && nh >= 90) {
      const img = nCtx.getImageData(0, 0, nw, nh);
      const src = img.data;
      const out = new Uint8ClampedArray(src);
      const amount = 0.28;
      for (let y = 1; y < nh - 1; y++) {
        for (let x = 1; x < nw - 1; x++) {
          const i = (y * nw + x) * 4;
          if (src[i + 3] < 40) continue;
          const up = ((y - 1) * nw + x) * 4;
          const dn = ((y + 1) * nw + x) * 4;
          const lf = (y * nw + (x - 1)) * 4;
          const rt = (y * nw + (x + 1)) * 4;
          for (let c = 0; c < 3; c++) {
            const blur = (src[up + c] + src[dn + c] + src[lf + c] + src[rt + c]) * 0.25;
            out[i + c] = Math.max(0, Math.min(255, Math.round(src[i + c] + (src[i + c] - blur) * amount)));
          }
        }
      }
      img.data.set(out);
      nCtx.putImageData(img, 0, 0);
    }

    mips.push(next);
    curr = next;
  }

  return mips;
}

function flipFrameHorizontally(frame: TrimmedCharacterFrame): TrimmedCharacterFrame {
  const flipped = document.createElement('canvas');
  flipped.width = frame.width;
  flipped.height = frame.height;
  const ctx = flipped.getContext('2d');
  if (ctx) {
    ctx.translate(frame.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(frame.canvas, 0, 0);
  }
  return {
    canvas: flipped,
    width: frame.width,
    height: frame.height,
    footCenterXRatio: 1 - frame.footCenterXRatio,
    footSpanRatio: frame.footSpanRatio,
    mips: buildSharpenedMipChain(flipped),
  };
}

function removeOrphanComponents(data: Uint8ClampedArray, w: number, h: number) {
  const label = new Int32Array(w * h);
  const compSizes: number[] = [0];
  const queue = new Int32Array(w * h);
  let currentLabel = 0;
  let largestSize = 0;

  for (let i = 0; i < w * h; i++) {
    if (data[i * 4 + 3] <= 24 || label[i] !== 0) continue;
    currentLabel += 1;
    let head = 0;
    let tail = 0;
    label[i] = currentLabel;
    queue[tail++] = i;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w;
      const y = (idx - x) / w;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x + 1 < w ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y + 1 < h ? idx + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && label[n] === 0 && data[n * 4 + 3] > 24) {
          label[n] = currentLabel;
          queue[tail++] = n;
        }
      }
    }

    compSizes[currentLabel] = tail;
    if (tail > largestSize) largestSize = tail;
  }

  // Remove isolated tiny shadow dots/specks that are < 0.8% of main body (capped at 48px)
  const threshold = Math.min(48, Math.max(10, Math.floor(largestSize * 0.008)));
  for (let i = 0; i < w * h; i++) {
    const lbl = label[i];
    if (lbl > 0 && compSizes[lbl] < threshold) {
      data[i * 4 + 3] = 0;
    }
  }
}

function stripWhiteAndMeasure(source: CanvasImageSource, sx: number, sy: number, sw: number, sh: number): TrimmedCharacterFrame {
  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const ctx = off.getContext('2d');
  if (!ctx) {
    return { canvas: off, width: sw, height: sh, footCenterXRatio: 0.5, footSpanRatio: 0.4 };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;

  // Check whether image already has transparent border (like C001-C512 PNGs)
  let cornerTransparent = 0;
  const corners = [0, sw - 1, (sh - 1) * sw, sh * sw - 1];
  for (const cIdx of corners) {
    if (data[cIdx * 4 + 3] < 20) cornerTransparent++;
  }

  if (cornerTransparent < 3) {
    // Flood-fill near-white background from outer edges (cleanly strips JPEG portraits & 2x2 sheets)
    const visited = new Uint8Array(sw * sh);
    const queue = new Int32Array(sw * sh);
    let head = 0;
    let tail = 0;

    const tryPush = (x: number, y: number) => {
      if (x < 0 || x >= sw || y < 0 || y >= sh) return;
      const idx = y * sw + x;
      if (visited[idx]) return;
      const p = idx * 4;
      if (isNearWhite(data[p], data[p + 1], data[p + 2])) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < sw; x++) {
      tryPush(x, 0);
      tryPush(x, sh - 1);
    }
    for (let y = 0; y < sh; y++) {
      tryPush(0, y);
      tryPush(sw - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      const x = idx % sw;
      const y = (idx - x) / sw;
      tryPush(x + 1, y);
      tryPush(x - 1, y);
      tryPush(x, y + 1);
      tryPush(x, y - 1);
    }

    // Soft anti-aliased 3-pass edge decontamination against white JPEG fringes on dark backgrounds
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const idx = y * sw + x;
          const p = idx * 4;
          if (data[p + 3] === 0) continue;
          const hasTransparentNeighbor =
            data[(idx - 1) * 4 + 3] === 0 ||
            data[(idx + 1) * 4 + 3] === 0 ||
            data[(idx - sw) * 4 + 3] === 0 ||
            data[(idx + sw) * 4 + 3] === 0;
          if (!hasTransparentNeighbor) continue;
          const minC = Math.min(data[p], data[p + 1], data[p + 2]);
          const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
          const chroma = maxC - minC;
          if (minC > 168 && chroma <= 36) {
            if (pass < 2 && minC > 206) {
              data[p + 3] = 0;
            } else {
              const newAlpha = Math.max(0, Math.min(255, Math.round((224 - minC) * 4.0)));
              data[p + 3] = Math.min(data[p + 3], newAlpha);
              // Decontaminate RGB away from white toward dark Gongbi ink
              data[p] = Math.round(data[p] * 0.5);
              data[p + 1] = Math.round(data[p + 1] * 0.5);
              data[p + 2] = Math.round(data[p + 2] * 0.5);
            }
          }
        }
      }
    }

    removeOrphanComponents(data, sw, sh);
    ctx.putImageData(imgData, 0, 0);
  }

  // Tightly crop to opaque character bounds
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { canvas: off, width: sw, height: sh, footCenterXRatio: 0.5, footSpanRatio: 0.4 };
  }

  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) {
    return { canvas: off, width: sw, height: sh, footCenterXRatio: 0.5, footSpanRatio: 0.4 };
  }
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = 'high';
  tCtx.drawImage(off, minX, minY, trimW, trimH, 0, 0, trimW, trimH);

  // Measure feet/boots horizontal centroid on the bottom 11% of the trimmed character
  const tData = tCtx.getImageData(0, 0, trimW, trimH).data;
  const footBandStart = Math.max(0, Math.floor(trimH * 0.89));
  let sumX = 0;
  let count = 0;
  let fMinX = trimW;
  let fMaxX = -1;

  for (let y = footBandStart; y < trimH; y++) {
    for (let x = 0; x < trimW; x++) {
      if (tData[(y * trimW + x) * 4 + 3] > 120) {
        sumX += x;
        count++;
        if (x < fMinX) fMinX = x;
        if (x > fMaxX) fMaxX = x;
      }
    }
  }

  const footCenterXRatio = count > 0 ? sumX / count / trimW : 0.5;
  const footSpanRatio =
    fMaxX > fMinX ? Math.max(0.24, Math.min(0.85, (fMaxX - fMinX + 1) / trimW)) : 0.38;

  return {
    canvas: trimmed,
    width: trimW,
    height: trimH,
    footCenterXRatio,
    footSpanRatio,
    mips: buildSharpenedMipChain(trimmed),
  };
}

function findCleanestWhiteSplit(
  data: Uint8ClampedArray,
  w: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  axis: 'x' | 'y'
): number {
  if (axis === 'y') {
    const start = Math.floor(y0 + (y1 - y0) * 0.42);
    const end = Math.floor(y0 + (y1 - y0) * 0.58);
    let bestY = Math.floor((y0 + y1) / 2);
    let bestScore = Infinity;
    for (let y = start; y <= end; y++) {
      let darkCount = 0;
      for (let x = x0; x < x1; x++) {
        const p = (y * w + x) * 4;
        if (!isNearWhite(data[p], data[p + 1], data[p + 2])) darkCount++;
      }
      if (darkCount < bestScore) {
        bestScore = darkCount;
        bestY = y;
      }
    }
    return bestY;
  } else {
    const start = Math.floor(x0 + (x1 - x0) * 0.36);
    const end = Math.floor(x0 + (x1 - x0) * 0.64);
    let bestX = Math.floor((x0 + x1) / 2);
    let bestScore = Infinity;
    for (let x = start; x <= end; x++) {
      let darkCount = 0;
      for (let y = y0; y < y1; y++) {
        const p = (y * w + x) * 4;
        if (!isNearWhite(data[p], data[p + 1], data[p + 2])) darkCount++;
      }
      if (darkCount < bestScore) {
        bestScore = darkCount;
        bestX = x;
      }
    }
    return bestX;
  }
}

export function loadCharacterSpriteBundle(
  idleSrc: string,
  actionSheetSrc?: string
): Promise<CharacterSpriteBundle> {
  const key = `${idleSrc}|${actionSheetSrc ?? ''}`;
  const existing = bundleCache.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<CharacterSpriteBundle> => {
    const idleImg = await loadHtmlImage(idleSrc);
    let idle = stripWhiteAndMeasure(idleImg, 0, 0, idleImg.naturalWidth, idleImg.naturalHeight);

    const isMaleProtagonist = idleSrc.includes('player_male_azure_hero') || idleSrc.includes('player_male_gongbi_idle');
    const isFemaleProtagonist = idleSrc.includes('player_female_azure_heroine') || idleSrc.includes('player_female_gongbi_idle');

    // Both protagonist idle portraits naturally face 3/4 left — normalize to right-facing
    // so standing idle and walking/combat poses always face the exact same direction!
    if (isMaleProtagonist || isFemaleProtagonist) {
      idle = flipFrameHorizontally(idle);
    }

    if (!actionSheetSrc) {
      return { idle };
    }

    try {
      const sheetImg = await loadHtmlImage(actionSheetSrc);
      const w = sheetImg.naturalWidth;
      const h = sheetImg.naturalHeight;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const ctx = off.getContext('2d');
      if (!ctx) return { idle };
      ctx.drawImage(sheetImg, 0, 0);
      const data = ctx.getImageData(0, 0, w, h).data;

      const splitY = findCleanestWhiteSplit(data, w, 0, w, 0, h, 'y');
      const splitXTop = findCleanestWhiteSplit(data, w, 0, w, 0, splitY, 'x');
      const splitXBot = findCleanestWhiteSplit(data, w, 0, w, splitY, h, 'x');

      const walk = stripWhiteAndMeasure(off, 0, 0, splitXTop, splitY);
      let attack = stripWhiteAndMeasure(off, splitXTop, 0, w - splitXTop, splitY);
      let skill = stripWhiteAndMeasure(off, 0, splitY, splitXBot, h - splitY);
      let guard = stripWhiteAndMeasure(off, splitXBot, splitY, w - splitXBot, h - splitY);

      if (isMaleProtagonist) {
        // Male matched sheet: walk/attack/skill face right; guard faces 3/4 left -> normalize guard to right
        guard = flipFrameHorizontally(guard);
      } else if (isFemaleProtagonist) {
        // Female matched sheet: walk faces right; attack/skill/guard face left -> normalize all to right
        attack = flipFrameHorizontally(attack);
        skill = flipFrameHorizontally(skill);
        guard = flipFrameHorizontally(guard);
      }

      return { idle, walk, attack, skill, guard };
    } catch {
      return { idle };
    }
  })();

  bundleCache.set(key, promise);
  return promise;
}

export interface DrawAnimatedCharacterOpts {
  state: SpriteAnimState;
  /** Elapsed time in ms within current animation */
  elapsedMs: number;
  /** Anchor X on canvas where the character's feet center rests */
  anchorX: number;
  /** Ground contact Y on canvas (boots planted flush here) */
  footY: number;
  /** Target standing visual height in pixels */
  targetHeight: number;
  /** Face right (+1) or left (-1) */
  facingRight: boolean;
  /** Optional scale multiplier (e.g. 1.0) */
  auraColor?: string;
}

function selectFrameForState(bundle: CharacterSpriteBundle, state: SpriteAnimState, p: number): TrimmedCharacterFrame {
  if (state === 'walk' || state === 'run') {
    if (bundle.walk && (Math.sin(p * Math.PI * 2) > -0.35 || state === 'run')) {
      return bundle.walk;
    }
    return bundle.idle;
  }
  if (state === 'attack') {
    if (bundle.attack && p >= 0.14 && p <= 0.84) return bundle.attack;
    return bundle.idle;
  }
  if (state === 'skill') {
    if (bundle.skill && p >= 0.12 && p <= 0.88) return bundle.skill;
    return bundle.idle;
  }
  if (state === 'guard') {
    if (bundle.guard && p >= 0.08 && p <= 0.9) return bundle.guard;
    return bundle.idle;
  }
  return bundle.idle;
}

/**
 * Draws an articulated, 100%-grounded character animation frame with:
 * - Zero floating during idle/walk/guard/heal (boots stay pinned to footY)
 * - 3-band anatomical articulation (legs, torso/weapon, head) for expressive motion on all 512+2 sprites
 * - Dual-layer ground contact shadow + ambient occlusion
 * - Movement dust puffs, Qinggong afterimages, Bagua Qi sigils, and Jian slash arcs
 */
export function drawAnimatedCharacter(
  ctx: CanvasRenderingContext2D,
  bundle: CharacterSpriteBundle,
  opts: DrawAnimatedCharacterOpts
) {
  const { state, elapsedMs, anchorX, footY, targetHeight, facingRight } = opts;
  const dir = facingRight ? 1 : -1;

  const meta = SPRITE_ANIMATIONS.find((a) => a.id === state) ?? SPRITE_ANIMATIONS[0];
  const rawP = meta.loop
    ? (elapsedMs % meta.durationMs) / meta.durationMs
    : Math.min(1, Math.max(0, elapsedMs / meta.durationMs));

  const frame = selectFrameForState(bundle, state, rawP);
  // Keep head & torso scale consistent across standing (walk/idle) and crouched (attack/skill/guard) action poses
  const isSheetFrame = frame !== bundle.idle && bundle.walk;
  const refHeight = isSheetFrame
    ? Math.max(frame.height, Math.round(bundle.walk!.height * 0.96))
    : frame.height;
  const scale = targetHeight / refHeight;
  const drawW = frame.width * scale;
  const drawH = frame.height * scale;

  // Compute animation transforms anchored strictly at (anchorX, footY)
  let offsetX = 0;
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let torsoSkew = 0;
  let headBob = 0;
  let alpha = 1;
  let whiteFlash = 0;
  let shadowScale = 1;

  if (state === 'idle') {
    // Feet 100% pinned at footY (offsetY = 0). Subtle chest breathing via scaleY/scaleX.
    const breath = Math.sin(rawP * Math.PI * 2);
    scaleY = 1 + breath * 0.016;
    scaleX = 1 - breath * 0.008;
    headBob = -breath * 1.1;
  } else if (state === 'walk') {
    const cycle = rawP * Math.PI * 2;
    const stepWave = Math.abs(Math.sin(cycle));
    // Foot contact compression on heel strike, slight step lift (max 3.5px) at mid-stride
    offsetY = -stepWave * Math.min(4, targetHeight * 0.025);
    scaleY = 1 - (1 - stepWave) * 0.025;
    torsoSkew = Math.sin(cycle) * 0.045 + 0.035;
    headBob = -stepWave * 1.4;
    shadowScale = 1 - stepWave * 0.08;
  } else if (state === 'run') {
    const cycle = rawP * Math.PI * 2;
    const stride = Math.abs(Math.sin(cycle));
    offsetY = -stride * Math.min(6, targetHeight * 0.04);
    scaleY = 1 - (1 - stride) * 0.035;
    torsoSkew = 0.14 + Math.sin(cycle) * 0.05;
    headBob = -stride * 1.8;
    shadowScale = 1 - stride * 0.14;
  } else if (state === 'attack') {
    if (rawP < 0.2) {
      // Anticipation crouch (grounded)
      const t = rawP / 0.2;
      offsetX = -dir * t * (targetHeight * 0.08);
      scaleY = 1 - t * 0.07;
      scaleX = 1 + t * 0.04;
      torsoSkew = -0.1 * t;
    } else if (rawP < 0.55) {
      // Rapid Jian lunge
      const t = Math.sin(((rawP - 0.2) / 0.35) * Math.PI * 0.5);
      offsetX = dir * t * (targetHeight * 0.34);
      offsetY = -Math.sin(((rawP - 0.2) / 0.35) * Math.PI) * 5;
      scaleY = 0.96;
      scaleX = 1.04;
      torsoSkew = 0.16 * t;
      shadowScale = 0.94;
    } else {
      // Crisp grounded recovery
      const t = 1 - (rawP - 0.55) / 0.45;
      offsetX = dir * t * (targetHeight * 0.34);
      scaleY = 1 - t * 0.03;
      torsoSkew = 0.12 * t;
    }
  } else if (state === 'skill') {
    if (rawP < 0.3) {
      // Gather Qi crouch
      const t = rawP / 0.3;
      scaleY = 1 - t * 0.05;
      scaleX = 1 + t * 0.03;
      torsoSkew = -0.05 * t;
    } else if (rawP < 0.72) {
      // Sword-finger Qi release (subtle Qi lift ~5px above glowing Bagua sigil)
      const t = Math.sin(((rawP - 0.3) / 0.42) * Math.PI);
      offsetY = -t * 6;
      offsetX = dir * t * (targetHeight * 0.12);
      torsoSkew = 0.08 * t;
      shadowScale = 1 - t * 0.12;
    } else {
      const t = (rawP - 0.72) / 0.28;
      scaleY = 0.96 + t * 0.04;
    }
  } else if (state === 'guard') {
    const brace = Math.sin(rawP * Math.PI);
    scaleY = 1 - brace * 0.055;
    scaleX = 1 + brace * 0.045;
    torsoSkew = -0.04 * brace;
  } else if (state === 'heal') {
    const pulse = Math.sin(rawP * Math.PI * 2);
    scaleY = 1 + pulse * 0.02;
    headBob = -1.5;
  } else if (state === 'hit') {
    const recoil = Math.sin(rawP * Math.PI);
    offsetX = -dir * recoil * (targetHeight * 0.12) + Math.sin(rawP * 40) * (1 - rawP) * 3;
    torsoSkew = -0.15 * recoil;
    scaleY = 1 - recoil * 0.04;
    whiteFlash = rawP < 0.45 ? 1 - rawP / 0.45 : 0;
  } else if (state === 'victory') {
    const bounce = Math.abs(Math.sin(rawP * Math.PI * 2)) * (1 - rawP * 0.6);
    scaleY = 1 + bounce * 0.035;
    headBob = -bounce * 2;
  } else if (state === 'defeat') {
    const fall = Math.min(1, rawP * 1.25);
    scaleY = 1 - fall * 0.58;
    scaleX = 1 + fall * 0.22;
    torsoSkew = -0.35 * fall;
    alpha = 1 - fall * 0.55;
    shadowScale = 1 + fall * 0.22;
  }

  const charCenterX = anchorX + offsetX;
  const currentFootY = footY + offsetY;
  const footSpanPx = Math.max(24, drawW * frame.footSpanRatio);

  ctx.save();

  // 1. Grounded Dual-Layer Contact Shadow (anchored directly at footY, never detaches)
  ctx.fillStyle = `rgba(8, 12, 14, ${0.32 * alpha})`;
  ctx.beginPath();
  ctx.ellipse(
    charCenterX + 3,
    footY + 1,
    footSpanPx * 0.78 * shadowScale,
    Math.max(6, targetHeight * 0.068 * shadowScale),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = `rgba(6, 10, 12, ${0.58 * alpha})`;
  ctx.beginPath();
  ctx.ellipse(
    charCenterX,
    footY - 1,
    footSpanPx * 0.54 * shadowScale,
    Math.max(4, targetHeight * 0.042 * shadowScale),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // 2. Ground FX under character (Bagua sigil for skill, emerald ring for heal, dust for walk/run)
  if (state === 'skill') {
    const sigilAlpha = Math.sin(rawP * Math.PI) * 0.72;
    ctx.save();
    ctx.translate(charCenterX, footY);
    ctx.scale(1, 0.36);
    ctx.rotate(rawP * Math.PI * 1.8);
    ctx.strokeStyle = `rgba(94, 234, 212, ${sigilAlpha})`;
    ctx.lineWidth = 3;
    const r = footSpanPx * 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
      ctx.lineTo(Math.cos(a) * r * 0.94, Math.sin(a) * r * 0.94);
    }
    ctx.stroke();
    ctx.restore();
  }

  if (state === 'heal') {
    const auraA = Math.sin(rawP * Math.PI) * 0.55;
    ctx.save();
    ctx.strokeStyle = `rgba(52, 211, 153, ${auraA})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(charCenterX, footY - 1, footSpanPx * 0.85, targetHeight * 0.07, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const moteP = (rawP + i * 0.16) % 1;
      const mx = charCenterX + Math.sin(moteP * 8 + i * 1.5) * footSpanPx * 0.65;
      const my = footY - moteP * targetHeight * 0.95;
      ctx.fillStyle = `rgba(110, 231, 183, ${(1 - moteP) * 0.85})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (state === 'walk' || state === 'run') {
    const dustCount = state === 'run' ? 3 : 2;
    for (let i = 0; i < dustCount; i++) {
      const dp = (rawP + i * 0.35) % 1;
      const dx = charCenterX - dir * (12 + dp * 28);
      const dy = footY - dp * 8;
      ctx.fillStyle = `rgba(214, 211, 198, ${(1 - dp) * 0.38})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5 + dp * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Qinggong Afterimage trail on Run
  if (state === 'run') {
    for (let ghost = 2; ghost >= 1; ghost--) {
      const gx = charCenterX - dir * ghost * (targetHeight * 0.12);
      drawCharacterBands(
        ctx,
        frame,
        gx,
        currentFootY,
        drawW * scaleX,
        drawH * scaleY,
        facingRight,
        torsoSkew,
        headBob,
        0.16 / ghost,
        '#5EEAD4'
      );
    }
  }

  // 4. Main Articulated Character Draw (3 anatomical horizontal bands pinned to footY)
  drawCharacterBands(
    ctx,
    frame,
    charCenterX,
    currentFootY,
    drawW * scaleX,
    drawH * scaleY,
    facingRight,
    torsoSkew,
    headBob,
    alpha
  );

  // Hit flash overlay
  if (whiteFlash > 0.05) {
    drawCharacterBands(
      ctx,
      frame,
      charCenterX,
      currentFootY,
      drawW * scaleX,
      drawH * scaleY,
      facingRight,
      torsoSkew,
      headBob,
      whiteFlash * 0.55,
      '#FFFFFF'
    );
  }

  // 5. Foreground Combat VFX (Jian slash arc, Qi wave, Guard barrier, Victory sparks)
  if (state === 'attack' && rawP >= 0.24 && rawP <= 0.62) {
    const sp = (rawP - 0.24) / 0.38;
    const slashAlpha = Math.sin(sp * Math.PI);
    ctx.save();
    ctx.translate(charCenterX + dir * (targetHeight * 0.34), currentFootY - targetHeight * 0.52);
    ctx.scale(dir, 1);
    ctx.strokeStyle = `rgba(94, 234, 212, ${slashAlpha * 0.92})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, targetHeight * 0.38, -Math.PI * 0.55, Math.PI * 0.42 * sp + 0.1);
    ctx.stroke();
    ctx.strokeStyle = `rgba(240, 253, 250, ${slashAlpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(2, 0, targetHeight * 0.35, -Math.PI * 0.48, Math.PI * 0.36 * sp + 0.05);
    ctx.stroke();
    ctx.restore();
  }

  if (state === 'skill' && rawP >= 0.32 && rawP <= 0.85) {
    const qp = (rawP - 0.32) / 0.53;
    const qAlpha = Math.sin(qp * Math.PI);
    ctx.save();
    ctx.translate(charCenterX + dir * (targetHeight * (0.28 + qp * 0.55)), currentFootY - targetHeight * 0.52);
    ctx.scale(dir, 1);
    ctx.strokeStyle = `rgba(56, 189, 248, ${qAlpha * 0.9})`;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#5EEAD4';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, targetHeight * 0.34, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.strokeStyle = `rgba(224, 242, 254, ${qAlpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(4, 0, targetHeight * 0.28, -Math.PI * 0.34, Math.PI * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  if (state === 'guard') {
    const gAlpha = Math.sin(rawP * Math.PI) * 0.58;
    ctx.save();
    ctx.strokeStyle = `rgba(94, 234, 212, ${gAlpha})`;
    ctx.fillStyle = `rgba(94, 234, 212, ${gAlpha * 0.16})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(
      charCenterX + dir * 6,
      currentFootY - targetHeight * 0.5,
      targetHeight * 0.34,
      targetHeight * 0.54,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (state === 'victory') {
    for (let i = 0; i < 8; i++) {
      const vp = (rawP + i * 0.12) % 1;
      const vx = charCenterX + Math.cos(i * 1.1 + vp * 4) * targetHeight * 0.34;
      const vy = currentFootY - vp * targetHeight * 1.05;
      ctx.fillStyle = i % 2 === 0 ? `rgba(253, 230, 138, ${1 - vp})` : `rgba(94, 234, 212, ${1 - vp})`;
      ctx.beginPath();
      ctx.arc(vx, vy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function pickSharpestMip(frame: TrimmedCharacterFrame, targetDrawH: number): HTMLCanvasElement {
  const mips = frame.mips;
  if (!mips || mips.length === 0) return frame.canvas;
  let best = mips[0];
  for (let i = 1; i < mips.length; i++) {
    if (mips[i].height >= targetDrawH * 1.05) {
      best = mips[i];
    } else {
      break;
    }
  }
  return best;
}

function drawCharacterBands(
  ctx: CanvasRenderingContext2D,
  frame: TrimmedCharacterFrame,
  anchorX: number,
  footY: number,
  drawW: number,
  drawH: number,
  facingRight: boolean,
  torsoSkew: number,
  headBob: number,
  alpha: number,
  tintColor?: string
) {
  const footCenterOffsetX = frame.footCenterXRatio * drawW;
  const sourceCanvas = pickSharpestMip(frame, drawH);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(anchorX, footY);
  if (!facingRight) {
    ctx.scale(-1, 1);
  }

  // Smooth whole-body lean pivoted right at the feet (zero horizontal band seams or sword kinks!)
  if (Math.abs(torsoSkew) > 0.001) {
    ctx.transform(1, 0, -torsoSkew, 1, 0, 0);
  }

  if (tintColor) {
    ctx.filter = tintColor === '#FFFFFF' ? 'brightness(4)' : 'sepia(1) hue-rotate(130deg) saturate(3)';
  }

  const leftX = -footCenterOffsetX;
  const topY = -drawH + headBob * 0.45;
  ctx.drawImage(sourceCanvas, 0, 0, sourceCanvas.width, sourceCanvas.height, leftX, topY, drawW, drawH);

  ctx.restore();
}

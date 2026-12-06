import {
  RGB,
  PixelBuffer,
  createBuffer,
  cloneBuffer,
  setPixel,
  fillRect,
  fillEllipse,
  blitBuffer,
  applyTintedOutline,
  quantizeBuffer,
  enforceBinaryAlpha,
  extractPaletteFromOriginalUrl,
  inspectBuffer,
  clampNonBlack,
} from './pixelCore';

export interface PropTileOffset {
  dx: number; // tile offset relative to bottom-center anchor tile
  dy: number; // 0 = base row, -1 = row above base
}

export interface ConvertedPropResult {
  id: string;
  name: string;
  biome: string;
  sourcePath: string;
  width: number;       // total PNG width
  height: number;      // total PNG height
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  anchorX: number;     // bottom-center relative to frame
  anchorY: number;
  footprintTiles: { width: number; height: number };
  blockedOffsets: PropTileOffset[];
  interactive: boolean;
  buffer: PixelBuffer;
  paletteHex: string[];
}

// Faithful Gongbi ink-wash palette calibrated directly from sect_settlement_landmarks.jpg
const G = {
  // Glazed celadon roof tiles
  roofHi: [176, 214, 198] as RGB,
  roofLight: [148, 192, 174] as RGB,
  roofBase: [112, 160, 142] as RGB,
  roofShade: [78, 122, 106] as RGB,
  roofDeep: [52, 84, 74] as RGB,

  // Cinnabar & cedar timber
  woodHi: [204, 134, 92] as RGB,
  woodLight: [182, 104, 68] as RGB,
  woodBase: [152, 74, 48] as RGB,
  woodShade: [112, 52, 34] as RGB,
  woodDark: [76, 36, 26] as RGB,

  // Warm cream plaster & bridge deck planks
  creamHi: [244, 236, 212] as RGB,
  creamBase: [232, 218, 184] as RGB,
  creamShade: [204, 184, 144] as RGB,

  // Limestone, jade plinths & weathered masonry
  stoneHi: [228, 232, 226] as RGB,
  stoneLight: [196, 204, 198] as RGB,
  stoneBase: [160, 170, 164] as RGB,
  stoneShade: [120, 130, 126] as RGB,
  stoneDark: [84, 92, 90] as RGB,

  // Mossy stone weathering (Paifang & shrines)
  mossLight: [142, 162, 114] as RGB,
  mossDark: [96, 118, 76] as RGB,

  // Hemp awning & parchment notices
  parchmentHi: [240, 228, 196] as RGB,
  parchmentBase: [218, 196, 152] as RGB,
  parchmentShade: [180, 156, 114] as RGB,

  // Gold & bronze fittings
  goldHi: [246, 216, 128] as RGB,
  goldBase: [216, 172, 82] as RGB,
  goldShade: [164, 122, 52] as RGB,
  bronzeLight: [150, 164, 144] as RGB,
  bronzeBase: [112, 126, 108] as RGB,
  bronzeDark: [74, 84, 72] as RGB,

  // Spirit Qi cyan & jade water
  cyanGlow: [214, 252, 250] as RGB,
  cyanLight: [120, 238, 236] as RGB,
  cyanMid: [58, 192, 200] as RGB,
  cyanDeep: [36, 134, 148] as RGB,

  // Lantern amber flame
  flameBright: [254, 244, 176] as RGB,
  flameMid: [246, 198, 92] as RGB,
  flameWarm: [228, 138, 56] as RGB,

  // Porcelain, seals & herbs
  porcelainWhite: [238, 242, 240] as RGB,
  porcelainBlue: [66, 108, 156] as RGB,
  crimsonSeal: [184, 58, 54] as RGB,
  herbGreen: [106, 148, 78] as RGB,
  herbDark: [68, 102, 52] as RGB,
  inkLine: [48, 52, 56] as RGB,

  // Aromatic smoke
  smokeLight: [230, 238, 240] as RGB,
  smokeMid: [188, 204, 210] as RGB,
};

function drawCircleRing(
  b: PixelBuffer,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  fill: RGB,
  highlight?: RGB,
  shade?: RGB
) {
  const xMin = Math.floor(cx - rOuter - 1);
  const xMax = Math.ceil(cx + rOuter + 1);
  const yMin = Math.floor(cy - rOuter - 1);
  const yMax = Math.ceil(cy + rOuter + 1);
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= rOuter && dist >= rInner) {
        let col = fill;
        if (highlight && y < cy - rOuter * 0.25) col = highlight;
        else if (shade && y > cy + rOuter * 0.35) col = shade;
        setPixel(b, x, y, col[0], col[1], col[2], 255);
      }
    }
  }
}

/**
 * Draws a rich front-facing Chinese swept ceramic tile roof with vertical ribs,
 * upturned corner flying eaves (feiyan), ridge beam & golden finials.
 */
function drawFrontSweptRoof(
  b: PixelBuffer,
  topX: number,
  topW: number,
  topY: number,
  botW: number,
  height: number,
  pal: {
    hi: RGB;
    light: RGB;
    base: RGB;
    shade: RGB;
    deep: RGB;
    finial: RGB;
  },
  options?: {
    ribSpacing?: number;
    eaveLift?: number;
    drawFinials?: boolean;
    ridgeOrnament?: boolean;
    mossPatches?: boolean;
  }
) {
  const cx = Math.round(topX + topW / 2);
  const botLeft = Math.round(cx - botW / 2);
  const ribStep = Math.max(3, options?.ribSpacing ?? 4);
  const eaveLift = options?.eaveLift ?? Math.max(2, Math.round(height * 0.14));

  for (let dy = 0; dy < height; dy++) {
    const t = dy / Math.max(1, height - 1);
    // Concave sweep widens gracefully toward the eaves
    const curve = Math.pow(t, 1.15);
    const curW = Math.round(topW + (botW - topW) * curve);
    const xStart = Math.round(cx - curW / 2);
    const xEnd = xStart + curW - 1;

    // Slight upward curl near outer left/right corners of lower 35%
    for (let x = xStart; x <= xEnd; x++) {
      const edgeFrac = Math.abs(x - cx) / Math.max(1, curW / 2);
      const lift =
        t > 0.62 && edgeFrac > 0.72
          ? Math.round(((edgeFrac - 0.72) / 0.28) * ((t - 0.62) / 0.38) * eaveLift)
          : 0;
      const py = topY + dy - lift;

      // Vertical tile flutes fanning slightly outward from ridge
      const fanX = (x - cx) / Math.max(0.5, 0.72 + 0.28 * curve);
      const ribPhase = Math.abs(Math.round(fanX)) % ribStep;
      const isRibCrest = ribPhase === 0;
      const isRibShadow = ribPhase === ribStep - 1;

      let col = pal.base;
      if (dy <= 1) {
        col = pal.deep; // ridge beam crest
      } else if (dy === 2) {
        col = pal.hi;
      } else if (dy >= height - 2) {
        col = pal.deep; // eave trim drip-tile border
      } else if (t < 0.28) {
        col = isRibCrest ? pal.hi : isRibShadow ? pal.base : pal.light;
      } else if (t < 0.68) {
        col = isRibCrest ? pal.light : isRibShadow ? pal.shade : pal.base;
      } else {
        col = isRibCrest ? pal.base : isRibShadow ? pal.deep : pal.shade;
      }

      if (options?.mossPatches && (x * 13 + dy * 7) % 37 === 0 && dy > 2) {
        col = G.mossLight;
      }

      setPixel(b, x, py, col[0], col[1], col[2], 255);
    }
  }

  // Eave upturned horn caps
  const capW = Math.max(2, Math.round(height * 0.16));
  const capH = Math.max(2, Math.round(height * 0.1));
  fillRect(b, botLeft - 1, topY + height - eaveLift - capH, capW, capH, pal.hi);
  fillRect(
    b,
    botLeft + botW - capW + 1,
    topY + height - eaveLift - capH,
    capW,
    capH,
    pal.hi
  );

  // Ridge beam spine + Chiwen dragon-tail finials
  fillRect(b, Math.round(cx - topW / 2), topY, topW, Math.max(2, Math.round(height * 0.08)), pal.deep);
  fillRect(b, Math.round(cx - topW / 2) + 1, topY, topW - 2, 1, pal.hi);

  if (options?.drawFinials !== false) {
    const fw = Math.max(2, Math.round(height * 0.14));
    const fh = Math.max(3, Math.round(height * 0.18));
    fillRect(b, Math.round(cx - topW / 2), topY - fh + 1, fw, fh, pal.finial);
    fillRect(b, Math.round(cx + topW / 2) - fw, topY - fh + 1, fw, fh, pal.finial);
    setPixel(b, Math.round(cx - topW / 2) + 1, topY - fh + 1, G.goldHi[0], G.goldHi[1], G.goldHi[2], 255);
    setPixel(b, Math.round(cx + topW / 2) - fw + 1, topY - fh + 1, G.goldHi[0], G.goldHi[1], G.goldHi[2], 255);
  }

  if (options?.ridgeOrnament) {
    const ow = Math.max(4, Math.round(topW * 0.16));
    fillRect(b, cx - Math.floor(ow / 2), topY - 2, ow, 3, pal.finial);
  }
}

function finalizeProp(raw: PixelBuffer): PixelBuffer {
  const outlined = applyTintedOutline(raw, 0.34);
  return quantizeBuffer(enforceBinaryAlpha(outlined), 32);
}

function finalizeAnimatedStrip(frames: PixelBuffer[]): PixelBuffer {
  const fw = frames[0].width;
  const fh = frames[0].height;
  const strip = createBuffer(fw * frames.length, fh);
  frames.forEach((f, idx) => {
    const out = applyTintedOutline(f, 0.34);
    blitBuffer(strip, out, idx * fw, 0);
  });
  return quantizeBuffer(enforceBinaryAlpha(strip), 32);
}

// ---------------------------------------------------------------------------
// 1. SECT HALL (Front Elevation, 5-bay facade, swept roof, finials, stairs)
// ---------------------------------------------------------------------------
function drawSectHall(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 96; // 1 for 96x80, 2 for 192x160
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // Dimensions proportioned cleanly to fit margin-safe inside (fw, fh)
  const roofTopY = px(7);
  const roofH = px(33);
  const roofTopW = px(58);
  const roofBotW = px(90);

  // Upper facade + wall dimensions
  const eaveY = roofTopY + roofH; // ~40
  const wallTopY = eaveY - px(1);
  const terraceY = px(65);
  const wallH = terraceY - wallTopY; // ~26
  const wallW = px(76);
  const wallLeft = cx - Math.floor(wallW / 2);

  // 1. Stone Terrace (Yuetai) with masonry joints, left/right balustrades & front staircase
  const terW = px(82);
  const terLeft = cx - Math.floor(terW / 2);
  const terH = fh - terraceY - 1;
  fillRect(b, terLeft, terraceY, terW, terH, G.stoneBase);
  fillRect(b, terLeft, terraceY, terW, Math.max(2, px(2.5)), G.stoneHi);
  fillRect(b, terLeft, terraceY + Math.max(2, px(2.5)), terW, 1, G.stoneLight);
  fillRect(b, terLeft, fh - px(3) - 1, terW, px(3), G.stoneShade);

  // Masonry ashlar block seams across terrace face
  for (let row = 0; row < 2; row++) {
    const ry = terraceY + px(5 + row * 4.5);
    if (ry < fh - px(3)) {
      fillRect(b, terLeft + 1, ry, terW - 2, 1, G.stoneShade);
    }
    const stepX = px(10);
    for (let bx = terLeft + (row % 2 === 0 ? px(4) : px(9)); bx < terLeft + terW - px(3); bx += stepX) {
      fillRect(b, bx, ry - px(4), 1, px(4), G.stoneShade);
    }
  }

  // Carved stone balustrade corner posts on terrace edge
  for (const bx of [terLeft + px(1), terLeft + terW - px(4)]) {
    fillRect(b, bx, terraceY - px(3), px(3), px(4), G.stoneLight);
    fillRect(b, bx, terraceY - px(4), px(3), px(1), G.stoneHi);
  }

  // 2. Cream Plaster Walls & Dado Plinth
  fillRect(b, wallLeft, wallTopY, wallW, wallH, G.creamBase);
  fillRect(b, wallLeft, wallTopY, wallW, px(2), G.woodDark); // under-eave beam shadow
  fillRect(b, wallLeft, wallTopY + px(2), wallW, px(2), G.creamShade);
  // Stone dado trim at bottom of wall
  fillRect(b, wallLeft, terraceY - px(2), wallW, px(2), G.stoneShade);

  // 3. Five Structural Bays with 6 Cinnabar Pillars & Stone Column Plinths
  const bayW = Math.floor(wallW / 5);
  for (let i = 0; i <= 5; i++) {
    const colX = i === 5 ? wallLeft + wallW - px(3) : wallLeft + i * bayW;
    fillRect(b, colX, wallTopY, px(3), wallH, G.woodBase);
    fillRect(b, colX, wallTopY, Math.max(1, px(1)), wallH, G.woodHi);
    fillRect(b, colX + px(2), wallTopY, Math.max(1, px(1)), wallH, G.woodShade);
    // Stone column plinth foot (Zhuchu)
    fillRect(b, colX - Math.max(0, px(0.5)), terraceY - px(2), px(4), px(2), G.stoneLight);
  }

  // 4. Outer Wing Bays: Ornate Carved Wooden Lattice Windows (Bays 0, 1, 3, 4)
  for (const bayIdx of [0, 1, 3, 4]) {
    const bx = wallLeft + bayIdx * bayW + px(4.5);
    const bw = bayW - px(6);
    const by = wallTopY + px(6);
    const bh = px(13);

    // Outer dark timber window frame + recessed dark cream sill
    fillRect(b, bx - 1, by - 1, bw + 2, bh + 2, G.woodShade);
    fillRect(b, bx, by, bw, bh, G.creamShade);
    fillRect(b, bx + px(1), by + px(1), bw - px(2), bh - px(2), G.woodDark);

    // Warm translucent rice-paper panes inside lattice grid
    const innerX = bx + px(1.5);
    const innerY = by + px(1.5);
    const innerW = bw - px(3);
    const innerH = bh - px(3);
    fillRect(b, innerX, innerY, innerW, innerH, G.parchmentHi);

    // Crisp Gongbi wood mullions (3 cols x 3 rows grid)
    const vMid1 = innerX + Math.floor(innerW / 3);
    const vMid2 = innerX + Math.floor((innerW * 2) / 3);
    fillRect(b, vMid1, innerY, Math.max(1, px(0.8)), innerH, G.woodBase);
    fillRect(b, vMid2, innerY, Math.max(1, px(0.8)), innerH, G.woodBase);
    for (let r = 1; r <= 2; r++) {
      const hy = innerY + Math.floor((innerH * r) / 3);
      fillRect(b, innerX, hy, innerW, Math.max(1, px(0.8)), G.woodBase);
    }

    // Carved decorative apron below window
    fillRect(b, bx, by + bh + px(1), bw, px(2.5), G.woodLight);
    fillRect(b, bx + 1, by + bh + px(1.5), bw - 2, px(1), G.woodShade);
  }

  // 5. Center Grand Entrance: Ornate Double Doors & Plaque
  const midLeft = wallLeft + 2 * bayW + px(2.5);
  const midW = bayW - px(2);
  const doorTop = wallTopY + px(6);
  const doorH = terraceY - doorTop;

  // Frame
  fillRect(b, midLeft, doorTop, midW, doorH, G.woodDark);
  const leafW = Math.floor((midW - px(3)) / 2);
  const leftLeafX = midLeft + px(1);
  const rightLeafX = midLeft + midW - leafW - px(1);

  for (const lx of [leftLeafX, rightLeafX]) {
    fillRect(b, lx, doorTop + px(1), leafW, doorH - px(1), G.woodLight);
    fillRect(b, lx + px(1), doorTop + px(2.5), leafW - px(2), px(6), G.woodBase);
    fillRect(b, lx + px(1), doorTop + px(10), leafW - px(2), px(6), G.woodBase);
    // Gold door knocker ring & bosses
    fillRect(b, lx + Math.floor(leafW / 2), doorTop + px(8), Math.max(1, px(1)), px(1.5), G.goldHi);
  }
  // Center wooden stile seam
  fillRect(b, cx - Math.max(1, Math.floor(px(0.5))), doorTop + px(1), Math.max(1, px(1)), doorH - px(1), G.woodDark);

  // Horizontal Vermilion-and-Gold Inscribed Plaque (匾额) above doorway
  const plW = midW + px(4);
  const plX = cx - Math.floor(plW / 2);
  const plY = wallTopY + px(1.5);
  fillRect(b, plX, plY, plW, px(4.5), G.goldShade);
  fillRect(b, plX + 1, plY + 1, plW - 2, px(4.5) - 2, G.woodDark);
  fillRect(b, plX + px(2), plY + px(1.5), plW - px(4), Math.max(1, px(1)), G.goldHi);

  // 6. Front Centered Stone Staircase with Sloped Cheek-Walls
  const stairW = px(20);
  const stairX = cx - Math.floor(stairW / 2);
  const stairTop = terraceY + px(1);
  const stairH = fh - stairTop - 1;
  // Flanking stone cheek walls
  fillRect(b, stairX, stairTop, px(2), stairH, G.stoneLight);
  fillRect(b, stairX + stairW - px(2), stairTop, px(2), stairH, G.stoneLight);
  fillRect(b, stairX + px(2), stairTop, stairW - px(4), stairH, G.stoneHi);
  // 4 horizontal stair treads
  for (let st = 0; st < 4; st++) {
    const sy = stairTop + Math.round((st * stairH) / 4);
    fillRect(b, stairX + px(2), sy, stairW - px(4), Math.max(1, px(1)), G.stoneShade);
    if (st < 3) {
      fillRect(b, stairX + px(2), sy + Math.max(1, px(1)), stairW - px(4), Math.max(1, px(1)), G.stoneLight);
    }
  }

  // 7. Swept Glazed Celadon Roof with Timber Dougong Under-Eave Brackets
  for (let bx = wallLeft + px(2); bx < wallLeft + wallW - px(3); bx += px(5)) {
    fillRect(b, bx, eaveY - px(1), px(2.5), px(2), G.woodLight);
  }
  drawFrontSweptRoof(
    b,
    cx - Math.floor(roofTopW / 2),
    roofTopW,
    roofTopY,
    roofBotW,
    roofH,
    {
      hi: G.roofHi,
      light: G.roofLight,
      base: G.roofBase,
      shade: G.roofShade,
      deep: G.roofDeep,
      finial: G.goldBase,
    },
    { ribSpacing: Math.max(3, px(2.5)), eaveLift: px(4.5), drawFinials: true }
  );

  return b;
}

// ---------------------------------------------------------------------------
// 2. STONE PAIFANG GATE (Front Elevation, 4-pillar 3-bay ceremonial arch + moss)
// ---------------------------------------------------------------------------
function drawStonePaifang(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 64;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 4 vertical stone pillars spaced cleanly: outer left, inner left, inner right, outer right
  const outerSpan = px(44);
  const innerSpan = px(22);
  const pillarXs = [
    cx - Math.floor(outerSpan / 2) - px(2),
    cx - Math.floor(innerSpan / 2) - px(2),
    cx + Math.floor(innerSpan / 2) - px(2),
    cx + Math.floor(outerSpan / 2) - px(2),
  ];
  const innerTopY = px(15);
  const outerTopY = px(22);

  // Carved stone beams (Lintels) connecting bays
  // Side bay lintels + decorative brackets (symmetric around cx)
  fillRect(b, pillarXs[0], px(23), pillarXs[1] - pillarXs[0] + px(3), px(5), G.stoneLight);
  fillRect(b, pillarXs[0] + 1, px(25), pillarXs[1] - pillarXs[0] + px(1), px(2), G.stoneShade);
  fillRect(b, pillarXs[0] + px(4), px(28), pillarXs[1] - pillarXs[0] - px(4), px(2), G.stoneDark);
  fillRect(b, pillarXs[2], px(23), pillarXs[3] - pillarXs[2] + px(3), px(5), G.stoneLight);
  fillRect(b, pillarXs[2] + 1, px(25), pillarXs[3] - pillarXs[2] + px(1), px(2), G.stoneShade);
  fillRect(b, pillarXs[2] + px(3), px(28), pillarXs[3] - pillarXs[2] - px(4), px(2), G.stoneDark);

  // Main center bay ornate double beam + inscribed plaque
  const midX = pillarXs[1] + px(2);
  const midW = pillarXs[2] - midX + px(1);
  fillRect(b, midX - px(2), px(15), midW + px(4), px(9), G.stoneLight);
  fillRect(b, midX - px(1), px(16), midW + px(2), px(2), G.stoneHi);
  fillRect(b, midX, px(19), midW, px(3), G.stoneShade);
  // Central engraved plaque
  const plW = px(12);
  fillRect(b, cx - Math.floor(plW / 2), px(16), plW, px(6), G.stoneDark);
  fillRect(b, cx - Math.floor(plW / 2) + 1, px(17), plW - 2, px(4), G.stoneHi);
  fillRect(b, cx - px(3), px(18.5), px(2), px(1.5), G.stoneDark);
  fillRect(b, cx + px(1), px(18.5), px(2), px(1.5), G.stoneDark);

  // 4 Stepped Stone Pillars + Lion/Drum Bases (Baogushi)
  pillarXs.forEach((pxX, idx) => {
    const isInner = idx === 1 || idx === 2;
    const topY = isInner ? innerTopY : outerTopY;
    const pW = px(4);
    const pH = fh - topY - 1;
    fillRect(b, pxX, topY, pW, pH, G.stoneBase);
    fillRect(b, pxX, topY, Math.max(1, px(1.5)), pH, G.stoneHi);
    fillRect(b, pxX + pW - px(1), topY, px(1), pH, G.stoneShade);

    // Carved drum-plinth foot
    fillRect(b, pxX - px(1.5), fh - px(9) - 1, pW + px(3), px(6), G.stoneShade);
    fillRect(b, pxX - px(1), fh - px(9) - 1, pW + px(2), px(2), G.stoneLight);
    fillRect(b, pxX - px(2), fh - px(3) - 1, pW + px(4), px(3), G.stoneDark);

    // Moss weathering patches along bases & upper brackets (from Gongbi original)
    fillRect(b, pxX, fh - px(13), px(2), px(3), G.mossLight);
    fillRect(b, pxX + px(1), fh - px(11), px(2), px(2), G.mossDark);
    fillRect(b, pxX, topY + px(8), px(2), px(3), G.mossLight);
  });

  // Side lower roofs (strictly mirrored left and right around cx)
  const sideTopW = px(11);
  const sideBotW = px(17);
  const leftBayCenter = Math.round((pillarXs[0] + pillarXs[1] + px(4)) / 2);
  const rightBayCenter = Math.round((pillarXs[2] + pillarXs[3] + px(4)) / 2);
  drawFrontSweptRoof(
    b,
    leftBayCenter - Math.floor(sideTopW / 2),
    sideTopW,
    px(15),
    sideBotW,
    px(9),
    { hi: G.roofHi, light: G.roofLight, base: G.roofBase, shade: G.roofShade, deep: G.roofDeep, finial: G.stoneHi },
    { ribSpacing: Math.max(2, px(2)), eaveLift: px(2), drawFinials: true, mossPatches: true }
  );
  drawFrontSweptRoof(
    b,
    rightBayCenter - Math.floor(sideTopW / 2),
    sideTopW,
    px(15),
    sideBotW,
    px(9),
    { hi: G.roofHi, light: G.roofLight, base: G.roofBase, shade: G.roofShade, deep: G.roofDeep, finial: G.stoneHi },
    { ribSpacing: Math.max(2, px(2)), eaveLift: px(2), drawFinials: true, mossPatches: true }
  );

  // Center elevated crown roof
  drawFrontSweptRoof(
    b,
    cx - px(11),
    px(22),
    px(5),
    px(32),
    px(11),
    { hi: G.roofHi, light: G.roofLight, base: G.roofBase, shade: G.roofShade, deep: G.roofDeep, finial: G.stoneHi },
    { ribSpacing: Math.max(2, px(2.2)), eaveLift: px(2.5), drawFinials: true, ridgeOrnament: true, mossPatches: true }
  );

  return b;
}

// ---------------------------------------------------------------------------
// 3. LOTUS SWORD SHRINE (Front Elevation, tiered white jade lotus + cyan sword)
// ---------------------------------------------------------------------------
function drawLotusSwordShrine(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 48;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Stepped circular white-jade plinth at base
  fillEllipse(b, cx, fh - px(5), px(18), px(4), G.stoneDark);
  fillEllipse(b, cx, fh - px(7), px(17), px(4), G.stoneBase);
  fillEllipse(b, cx, fh - px(9), px(15), px(4), G.stoneLight);
  fillEllipse(b, cx, fh - px(11), px(14), px(3.5), G.stoneHi);

  // Pearl/cloud relief beads along plinth collar
  for (let i = -4; i <= 4; i++) {
    const bx = cx + i * px(3);
    const by = fh - px(8) + Math.round(Math.abs(i) * px(0.3));
    fillRect(b, bx, by, Math.max(1, px(1.5)), Math.max(1, px(1.5)), G.stoneHi);
  }

  // 2. Sculpted Multi-Layered Lotus Petals fanning open symmetrically facing south
  const lotusBaseY = fh - px(13);
  const petalAngles = [-0.72, -0.45, -0.22, 0, 0.22, 0.45, 0.72];
  for (const ang of petalAngles) {
    const pCx = cx + Math.round(Math.sin(ang) * px(11));
    const pCy = lotusBaseY - Math.round(Math.cos(ang) * px(4));
    const pw = px(3.8);
    const ph = px(6.5);
    fillEllipse(b, pCx, pCy, pw, ph, G.stoneLight);
    fillEllipse(b, pCx, pCy - px(1), Math.max(1, pw - px(1)), Math.max(2, ph - px(2)), G.stoneHi);
    // Pointed petal tip & central vein
    setPixel(b, pCx, pCy - ph - 1, ...G.stoneHi, 255);
    fillRect(b, pCx, pCy - ph + px(1), 1, ph, G.stoneBase);
  }

  // Glowing cyan formation pool cradled inside lotus
  fillEllipse(b, cx, lotusBaseY - px(3), px(8), px(2.5), G.cyanDeep);
  fillEllipse(b, cx, lotusBaseY - px(3.5), px(6), px(2), G.cyanLight);
  fillEllipse(b, cx, lotusBaseY - px(3.5), px(3), px(1), G.cyanGlow);

  // 3. Tall Vertical Glowing Cyan Spirit Jian Sword rising straight up
  const tipBotY = lotusBaseY - px(3);
  const guardY = px(15);
  const bladeH = tipBotY - guardY;
  const bladeHalf = Math.max(2, px(1.8));
  fillRect(b, cx - bladeHalf, guardY, bladeHalf * 2 + 1, bladeH, G.cyanMid);
  fillRect(b, cx - Math.max(1, bladeHalf - 1), guardY, Math.max(2, bladeHalf * 2 - 1), bladeH, G.cyanLight);
  fillRect(b, cx, guardY, Math.max(1, px(1)), bladeH, G.cyanGlow);

  // Winged lotus crossguard (ge)
  fillRect(b, cx - px(5), guardY - px(2), px(11), px(3), G.cyanDeep);
  fillRect(b, cx - px(4), guardY - px(2), px(9), px(2), G.cyanLight);
  fillRect(b, cx - px(6), guardY - px(3), px(2), px(2), G.cyanLight);
  fillRect(b, cx + px(4), guardY - px(3), px(2), px(2), G.cyanLight);

  // Ornate jade hilt & golden/cyan pommel finial at top
  fillRect(b, cx - px(1), px(7), px(3), guardY - px(8), G.cyanMid);
  fillRect(b, cx, px(7), px(1), guardY - px(8), G.cyanGlow);
  fillRect(b, cx - px(2), px(4), px(5), px(3), G.goldBase);
  fillRect(b, cx - px(1), px(3), px(3), px(2), G.cyanGlow);

  // Floating spirit Qi sparkles around sword
  for (const [dx, dy] of [[-px(6), px(22)], [px(7), px(26)], [-px(5), px(34)], [px(6), px(18)]]) {
    setPixel(b, cx + dx, dy, ...G.cyanGlow, 255);
  }

  return b;
}

// ---------------------------------------------------------------------------
// 4. RIFT GATE (Front Elevation, twin dragon-cloud stone ring + Taiji + 6f swirl)
// ---------------------------------------------------------------------------
function drawRiftGateFrame(fw: number, fh: number, frameIdx: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 80;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Wide 2-tier horizontal stone dais at base
  fillRect(b, cx - px(26), fh - px(6) - 1, px(52), px(6), G.stoneShade);
  fillRect(b, cx - px(25), fh - px(6) - 1, px(50), px(2), G.stoneBase);
  fillRect(b, cx - px(21), fh - px(11) - 1, px(42), px(5), G.stoneLight);
  fillRect(b, cx - px(20), fh - px(11) - 1, px(40), px(2), G.stoneHi);

  // 2. Sculpted Circular Stone Ring & Swirling Dragon Clouds
  const ringCy = Math.round(fh * 0.51);
  const rOuter = px(28);
  const rInner = px(20);
  drawCircleRing(b, cx, ringCy, rOuter, rInner, G.roofBase, G.stoneHi, G.stoneShade);
  // Inner glowing rim
  drawCircleRing(b, cx, ringCy, rInner + px(1.5), rInner, G.cyanDeep, G.cyanLight, G.cyanDeep);

  // Carved curling stone cloud wings & dragon heads flanking ring (symmetrical front view)
  for (const side of [-1, 1]) {
    // Lower swirling cloud scrolls anchoring ring to dais
    fillEllipse(b, cx + side * px(25), fh - px(14), px(7), px(4), G.stoneLight);
    fillEllipse(b, cx + side * px(28), fh - px(17), px(5), px(3), G.roofHi);
    fillEllipse(b, cx + side * px(21), fh - px(12), px(5), px(3), G.roofBase);
    // Ascending dragon body coils & scale notches along left & right rim
    for (let k = 0; k < 5; k++) {
      const ang = (k / 4) * 1.35 + 0.15;
      const sx = cx + side * Math.round(Math.cos(ang) * px(26));
      const sy = ringCy - Math.round(Math.sin(ang) * px(25)) + px(6);
      fillEllipse(b, sx, sy, px(4.5), px(3.5), k % 2 === 0 ? G.roofHi : G.stoneLight);
      fillEllipse(b, sx - side * px(1), sy, px(2.5), px(2), G.roofBase);
    }
    // Dragon head crests confronting top Taiji seal
    const hx = cx + side * px(11);
    const hy = ringCy - px(26);
    fillEllipse(b, hx, hy, px(5), px(3.5), G.stoneHi);
    fillRect(b, hx + side * px(2), hy - px(4), px(2), px(3), G.roofHi);
    setPixel(b, hx - side * px(2), hy - px(1), ...G.cyanGlow, 255);
  }

  // Crown Taiji (Yin-Yang) Medallion at 12 o'clock
  const ty = ringCy - px(28);
  fillEllipse(b, cx, ty, px(6), px(6), G.stoneDark);
  fillEllipse(b, cx, ty, px(5), px(5), G.cyanLight);
  fillEllipse(b, cx - px(1.5), ty, px(3), px(4), G.cyanDeep);
  setPixel(b, cx - px(1.5), ty - px(1.5), ...G.cyanGlow, 255);
  setPixel(b, cx + px(1.5), ty + px(1.5), ...G.stoneDark, 255);

  // 3. 6-Frame Animated Spatial Cyan Vortex inside portal ring
  const angleOffset = (frameIdx / 6) * Math.PI * 2;
  const rVortex = rInner - 0.5;
  for (let y = Math.floor(ringCy - rVortex); y <= Math.ceil(ringCy + rVortex); y++) {
    for (let x = Math.floor(cx - rVortex); x <= Math.ceil(cx + rVortex); x++) {
      const dx = x - cx;
      const dy = y - ringCy;
      const dist = Math.hypot(dx, dy) / rVortex;
      if (dist > 1) continue;
      const theta = Math.atan2(dy, dx);
      const spiral = Math.sin(theta * 3 - dist * 7.5 + angleOffset);
      if (dist < 0.2) {
        setPixel(b, x, y, ...G.cyanGlow, 255);
      } else if (spiral > 0.35) {
        setPixel(b, x, y, ...G.cyanLight, 255);
      } else if (spiral > -0.2) {
        setPixel(b, x, y, ...G.cyanMid, 255);
      } else {
        setPixel(b, x, y, ...G.cyanDeep, 255);
      }
    }
  }

  return b;
}

// ---------------------------------------------------------------------------
// 5. BAGUA STELE (Front Elevation, weathered monolith + glowing cyan 8 trigrams)
// ---------------------------------------------------------------------------
function drawBaguaStele(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 48;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Heavy stepped horizontal stone pedestal plinth
  fillRect(b, cx - px(16), fh - px(8) - 1, px(32), px(8), G.stoneDark);
  fillRect(b, cx - px(15), fh - px(8) - 1, px(30), px(3), G.stoneBase);
  fillRect(b, cx - px(13), fh - px(11) - 1, px(26), px(3), G.stoneLight);
  fillRect(b, cx - px(12), fh - px(11) - 1, px(24), px(1), G.stoneHi);

  // 2. Vertical chamfered granite monolith facing dead front
  const stW = px(22);
  const stX = cx - Math.floor(stW / 2);
  const stTop = px(6);
  const stBot = fh - px(11) - 1;
  fillRect(b, stX + px(2), stTop, stW - px(4), px(3), G.stoneHi);
  fillRect(b, stX + px(1), stTop + px(2), stW - px(2), px(3), G.stoneLight);
  fillRect(b, stX, stTop + px(4), stW, stBot - stTop - px(4), G.stoneBase);
  // Left bevel highlight & right edge shade + recessed frame
  fillRect(b, stX, stTop + px(4), px(2), stBot - stTop - px(4), G.stoneLight);
  fillRect(b, stX + stW - px(2), stTop + px(4), px(2), stBot - stTop - px(4), G.stoneShade);
  fillRect(b, stX + px(3), stTop + px(5), stW - px(6), stBot - stTop - px(8), G.stoneShade);
  fillRect(b, stX + px(4), stTop + px(6), stW - px(8), stBot - stTop - px(10), G.stoneBase);

  // Carved top calligraphic title & cloud curl motif
  fillRect(b, cx - px(3), stTop + px(7), px(6), px(2), G.stoneDark);
  fillRect(b, cx - px(2), stTop + px(10), px(4), px(1.5), G.stoneDark);

  // 3. Glowing Cyan Eight Trigrams (Bagua) Octagon Ring + Yin-Yang Core
  const ringCy = Math.round(fh * 0.52);
  const radius = px(7.5);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const gx = Math.round(cx + Math.cos(ang) * radius);
    const gy = Math.round(ringCy + Math.sin(ang) * radius);
    // Crisp 3-bar trigram glyph (alternating solid / broken lines per index)
    for (let bar = -1; bar <= 1; bar++) {
      const by = gy + bar * Math.max(1, px(1.1));
      const isBroken = ((i >> (bar + 1)) & 1) === 1;
      if (isBroken) {
        fillRect(b, gx - px(1.5), by, Math.max(1, px(1)), Math.max(1, px(0.8)), G.cyanLight);
        fillRect(b, gx + px(0.8), by, Math.max(1, px(1)), Math.max(1, px(0.8)), G.cyanLight);
      } else {
        fillRect(b, gx - px(1.5), by, px(3.5), Math.max(1, px(0.8)), G.cyanGlow);
      }
    }
  }

  // Center Taiji Seal
  fillEllipse(b, cx, ringCy, px(3), px(3), G.stoneDark);
  fillEllipse(b, cx - px(0.8), ringCy, px(1.5), px(2), G.cyanLight);
  setPixel(b, cx + px(1), ringCy + px(1), ...G.cyanGlow, 255);

  return b;
}

// ---------------------------------------------------------------------------
// 6. SECT NOTICE BOARD (Front Elevation, torii top beam, cedar planks, pinned scrolls)
// ---------------------------------------------------------------------------
function drawNoticeBoard(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 48;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Heavy timber top beam with flared swept ends (matching Gongbi original)
  fillRect(b, cx - px(19), px(6), px(38), px(3), G.woodBase);
  fillRect(b, cx - px(18), px(5), px(36), px(2), G.woodHi);
  fillRect(b, cx - px(20), px(5), px(3), px(2), G.woodHi);
  fillRect(b, cx + px(17), px(5), px(3), px(2), G.woodHi);
  fillRect(b, cx - px(17), px(9), px(34), px(2), G.woodDark);

  // 2. Twin Vertical Timber Posts & Wide Horizontal Shoe Bases
  const postOffset = px(13);
  for (const side of [-1, 1]) {
    const postX = cx + side * postOffset - px(1.5);
    fillRect(b, postX, px(8), px(3.5), fh - px(11), G.woodBase);
    fillRect(b, postX, px(8), Math.max(1, px(1)), fh - px(11), G.woodHi);
    // Horizontal cross-foot base
    fillRect(b, postX - px(2.5), fh - px(4) - 1, px(8.5), px(4), G.woodShade);
    fillRect(b, postX - px(2), fh - px(4) - 1, px(7.5), px(1.5), G.woodLight);
  }

  // 3. Recessed Vertical-Planked Cedar Board Panel
  const panX = cx - postOffset + px(2);
  const panW = (postOffset - px(2)) * 2;
  const panY = px(11);
  const panH = px(20);
  fillRect(b, panX, panY, panW, panH, G.parchmentShade);
  fillRect(b, panX, panY, panW, px(1.5), G.woodDark);
  fillRect(b, panX, panY + panH, panW, px(2), G.woodShade);
  // Plank seams
  for (let pxLine = panX + px(4); pxLine < panX + panW - 2; pxLine += px(4)) {
    fillRect(b, pxLine, panY + px(1), 1, panH - px(1), G.woodShade);
  }

  // 4. Pinned Cream Parchment Bounty Scrolls with Red Wax Seals & Ink Lines
  const notices = [
    { x: panX + px(2), y: panY + px(3), w: px(7), h: px(9) },
    { x: cx - px(3), y: panY + px(5), w: px(6), h: px(7.5) },
    { x: panX + panW - px(9), y: panY + px(2.5), w: px(7), h: px(10) },
    { x: panX + px(6), y: panY + px(12.5), w: px(7.5), h: px(6) },
  ];
  for (const n of notices) {
    fillRect(b, n.x, n.y, n.w, n.h, G.parchmentBase);
    fillRect(b, n.x, n.y, n.w - 1, n.h - 1, G.parchmentHi);
    // Crimson nail / wax seal
    fillRect(b, n.x + Math.floor(n.w / 2) - 1, n.y + 1, Math.max(2, px(1.2)), Math.max(2, px(1.2)), G.crimsonSeal);
    // Tiny horizontal ink calligraphy rows
    for (let ly = n.y + px(3.5); ly < n.y + n.h - px(1.5); ly += Math.max(2, px(2))) {
      fillRect(b, n.x + px(1.5), ly, Math.max(2, n.w - px(3)), 1, G.inkLine);
    }
  }

  return b;
}

// ---------------------------------------------------------------------------
// 7. WAYSIDE SHRINE (Front Elevation, stone altar base + timber shrine + slate roof)
// ---------------------------------------------------------------------------
function drawWaysideShrine(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 32;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Heavy stone stepped plinth + front altar step
  fillRect(b, cx - px(10), fh - px(8) - 1, px(20), px(8), G.stoneShade);
  fillRect(b, cx - px(9), fh - px(11) - 1, px(18), px(3), G.stoneLight);
  fillRect(b, cx - px(8), fh - px(12) - 1, px(16), px(2), G.stoneHi);
  fillRect(b, cx - px(5), fh - px(4) - 1, px(10), px(4), G.stoneBase);

  // 2. Timber shrine enclosure with central altar niche & glowing candle tablet
  const boxTop = fh - px(25);
  const boxH = fh - px(12) - boxTop;
  fillRect(b, cx - px(8), boxTop, px(16), boxH, G.woodBase);
  // Corner timber posts
  fillRect(b, cx - px(8), boxTop, px(2.5), boxH, G.woodLight);
  fillRect(b, cx + px(5.5), boxTop, px(2.5), boxH, G.woodLight);
  // Central recessed niche + golden ancestral tablet, warm flame & tiny stone censer
  fillRect(b, cx - px(4), boxTop + px(2), px(8), boxH - px(3), G.woodDark);
  fillRect(b, cx - px(2), boxTop + px(4), px(4), px(6), G.flameMid);
  fillRect(b, cx - px(1), boxTop + px(5), px(2), px(4), G.flameBright);
  fillRect(b, cx - px(2), fh - px(14) - 1, px(4), px(2), G.bronzeBase);

  // 3. Overhanging grey-celadon tiled gable roof
  drawFrontSweptRoof(
    b,
    cx - px(7),
    px(14),
    boxTop - px(11),
    px(24),
    px(12),
    { hi: G.stoneHi, light: G.stoneLight, base: G.roofBase, shade: G.roofShade, deep: G.stoneDark, finial: G.stoneHi },
    { ribSpacing: Math.max(2, px(2)), eaveLift: px(2), drawFinials: true }
  );

  return b;
}

// ---------------------------------------------------------------------------
// 8. LANTERN TOWER (Front Elevation, 2-tier pagoda beacon + 4-frame flickering flame)
// ---------------------------------------------------------------------------
function drawLanternTowerFrame(fw: number, fh: number, frameIdx: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 48;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // Flame flicker tone by frame
  const glowA = frameIdx % 2 === 0 ? G.flameBright : G.flameMid;
  const glowB = frameIdx === 1 || frameIdx === 3 ? G.flameBright : G.flameWarm;

  // 1. Stepped square stone base + centered miniature front staircase
  fillRect(b, cx - px(14), fh - px(8) - 1, px(28), px(8), G.stoneShade);
  fillRect(b, cx - px(13), fh - px(10) - 1, px(26), px(2.5), G.stoneLight);
  fillRect(b, cx - px(5), fh - px(7) - 1, px(10), px(7), G.stoneHi);
  fillRect(b, cx - px(4), fh - px(5) - 1, px(8), px(1), G.stoneDark);
  fillRect(b, cx - px(4), fh - px(3) - 1, px(8), px(1), G.stoneDark);

  // 2. Lower Stone-and-Timber Shrine Chamber with glowing arched doorway
  const tier1Bot = fh - px(10) - 1;
  const tier1Top = tier1Bot - px(14);
  fillRect(b, cx - px(10), tier1Top, px(20), px(14), G.stoneBase);
  fillRect(b, cx - px(10), tier1Top, px(2), px(14), G.woodBase);
  fillRect(b, cx + px(8), tier1Top, px(2), px(14), G.woodBase);
  // Horizontal brick texture lines
  for (let y = tier1Top + px(3.5); y < tier1Bot - px(2); y += px(3.5)) {
    fillRect(b, cx - px(8), y, px(16), 1, G.stoneShade);
  }
  // Glowing doorway
  fillRect(b, cx - px(4), tier1Top + px(4), px(8), px(10), G.woodDark);
  fillRect(b, cx - px(3), tier1Top + px(5), px(6), px(9), glowB);
  fillRect(b, cx - px(2), tier1Top + px(6), px(4), px(7), glowA);

  // 3. Lower Pagoda Swept Eave Roof
  drawFrontSweptRoof(
    b,
    cx - px(10),
    px(20),
    tier1Top - px(7),
    px(28),
    px(8),
    { hi: G.parchmentHi, light: G.parchmentBase, base: G.woodLight, shade: G.woodBase, deep: G.woodDark, finial: G.goldBase },
    { ribSpacing: Math.max(2, px(2)), eaveLift: px(2), drawFinials: false }
  );

  // 4. Upper Glowing Lantern Pavilion (lattice + 4-frame flickering amber light)
  const tier2Bot = tier1Top - px(7);
  const tier2Top = tier2Bot - px(11);
  fillRect(b, cx - px(8), tier2Top, px(16), px(11), G.woodBase);
  fillRect(b, cx - px(6), tier2Top + px(2), px(12), px(7), glowB);
  fillRect(b, cx - px(4), tier2Top + px(3), px(8), px(5), glowA);
  // Vertical lattice bars across lantern glass
  fillRect(b, cx - px(2), tier2Top + px(2), Math.max(1, px(0.8)), px(7), G.woodDark);
  fillRect(b, cx + px(2), tier2Top + px(2), Math.max(1, px(0.8)), px(7), G.woodDark);

  // 5. Upper Pagoda Spire Roof & Golden Lotus Finial (safe margin y >= 2)
  const topRoofTop = tier2Top - px(9);
  drawFrontSweptRoof(
    b,
    cx - px(4),
    px(8),
    topRoofTop,
    px(24),
    px(10),
    { hi: G.parchmentHi, light: G.parchmentBase, base: G.woodLight, shade: G.woodBase, deep: G.woodDark, finial: G.goldHi },
    { ribSpacing: Math.max(2, px(2)), eaveLift: px(2.5), drawFinials: false, ridgeOrnament: true }
  );
  // Spire finial (Baoding)
  fillRect(b, cx - px(1.5), topRoofTop - px(4), px(3), px(4), G.goldBase);
  fillRect(b, cx - px(1), topRoofTop - px(5), px(2), px(2), G.goldHi);

  return b;
}

// ---------------------------------------------------------------------------
// 9. HERB STALL (Front Elevation, canvas awning + ceramic jars + right herb rack)
// ---------------------------------------------------------------------------
function drawHerbStall(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 64;
  const px = (v: number) => Math.round(v * s);

  const stallLeft = px(5);
  const stallW = px(35);
  const rackLeft = px(43);
  const rackW = px(16);

  // 1. Wooden Stall Posts + Front Cedar Counter
  for (const postX of [stallLeft + px(2), stallLeft + stallW - px(4)]) {
    fillRect(b, postX, px(12), px(2.5), fh - px(13), G.woodDark);
    fillRect(b, postX, px(12), Math.max(1, px(1)), fh - px(13), G.woodLight);
  }

  // Front wooden sales counter
  const cntTop = fh - px(16);
  fillRect(b, stallLeft + px(4), cntTop, stallW - px(7), px(15), G.woodBase);
  fillRect(b, stallLeft + px(3), cntTop, stallW - px(5), px(3), G.woodHi); // counter top lip
  fillRect(b, stallLeft + px(6), cntTop + px(5), stallW - px(11), px(8), G.woodShade); // recessed front apron
  // Counter wood plank joint detail
  fillRect(b, stallLeft + px(6), cntTop + px(9), stallW - px(11), 1, G.woodDark);

  // 2. Glazed Blue-and-White Porcelain Apothecary Jars + Herb Bowls on Counter
  for (const jx of [stallLeft + px(7), stallLeft + px(15), stallLeft + px(23)]) {
    fillRect(b, jx, cntTop - px(6), px(5), px(6), G.porcelainWhite);
    fillRect(b, jx + 1, cntTop - px(7), px(3), px(1.5), G.woodBase); // lid
    fillRect(b, jx + px(1.5), cntTop - px(4), px(2), px(2), G.crimsonSeal); // apothecary paper seal
  }
  // Folded green herb cloth & apothecary saucers on front lip
  fillRect(b, stallLeft + px(29), cntTop - px(3), px(4), px(3), G.herbGreen);
  fillRect(b, stallLeft + px(29), cntTop - px(3), px(4), 1, G.mossLight);

  // Two larger blue-and-white floor ceramic jars on lower left
  for (const [vx, vy, vw, vh] of [
    [stallLeft - px(2), fh - px(12) - 1, px(7), px(11)],
    [stallLeft + px(4.5), fh - px(9) - 1, px(5.5), px(8)],
  ]) {
    fillEllipse(b, vx + Math.floor(vw / 2), vy + Math.floor(vh / 2), Math.floor(vw / 2), Math.floor(vh / 2), G.porcelainWhite);
    fillRect(b, vx + 1, vy + Math.floor(vh * 0.45), vw - 2, Math.max(1, px(1.8)), G.porcelainBlue);
    fillRect(b, vx + Math.floor(vw * 0.35), vy + Math.floor(vh * 0.7), Math.max(1, px(2)), Math.max(1, px(1)), G.porcelainBlue);
    fillRect(b, vx + 1, vy, vw - 2, px(1.5), G.woodLight);
  }

  // 3. Front-Sloped Woven Hemp Canvas Awning with subtle cross-weave texture
  const awTop = px(6);
  const awH = px(13);
  for (let dy = 0; dy < awH; dy++) {
    const t = dy / Math.max(1, awH - 1);
    const rowX = stallLeft + Math.round((1 - t) * px(2));
    const rowW = stallW - Math.round((1 - t) * px(4));
    const baseCol =
      dy === 0
        ? G.woodDark
        : dy >= awH - 2
        ? G.parchmentShade
        : dy % 3 === 0
        ? G.parchmentHi
        : G.parchmentBase;
    fillRect(b, rowX, awTop + dy, rowW, 1, baseCol);
    if (dy > 1 && dy < awH - 2 && dy % 2 === 0) {
      for (let wx = rowX + px(2); wx < rowX + rowW - px(2); wx += px(4)) {
        setPixel(b, wx, awTop + dy, ...G.parchmentShade, 255);
      }
    }
  }
  // Awning bamboo ridge crossbar
  fillRect(b, stallLeft - px(1), awTop + awH - px(1), stallW + px(2), px(1.5), G.woodBase);

  // 4. Attached Bamboo Herb Drying Rack on Right
  const rackTop = px(15);
  fillRect(b, rackLeft, rackTop, px(2), fh - rackTop - 1, G.woodBase);
  fillRect(b, rackLeft + rackW - px(2), rackTop, px(2), fh - rackTop - 1, G.woodBase);
  fillRect(b, rackLeft - px(1), rackTop + px(2), rackW + px(2), px(2), G.woodLight);
  fillRect(b, rackLeft, rackTop + px(15), rackW, px(1.5), G.woodShade);

  // 4 Hanging herb bundles (green, olive-gold, emerald, crimson ginseng) with twine ties
  const herbs: Array<{ x: number; c1: RGB; c2: RGB; len: number }> = [
    { x: rackLeft + px(2.8), c1: G.herbGreen, c2: G.herbDark, len: px(10) },
    { x: rackLeft + px(6.2), c1: G.mossLight, c2: G.mossDark, len: px(11) },
    { x: rackLeft + px(9.6), c1: G.herbGreen, c2: G.herbDark, len: px(9.5) },
    { x: rackLeft + px(12.8), c1: G.crimsonSeal, c2: G.woodShade, len: px(10.5) },
  ];
  for (const hb of herbs) {
    fillRect(b, hb.x + Math.floor(px(1)), rackTop + px(3.5), Math.max(1, px(1)), px(1.5), G.parchmentBase); // twine tie
    fillRect(b, hb.x, rackTop + px(5), px(2.5), hb.len, hb.c2);
    fillRect(b, hb.x, rackTop + px(5), Math.max(1, px(1.5)), hb.len - px(1), hb.c1);
  }

  return b;
}

// ---------------------------------------------------------------------------
// 10. ARCHED BRIDGE (Strict Horizontal Left-to-Right Crossing, Cinnabar & Cedar)
// ---------------------------------------------------------------------------
function drawArchedBridge(fw: number, fh: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 64;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Stone Bridge Bank Abutments at bottom-left and bottom-right (safe 1px margin for outline)
  const sidePad = Math.max(2, px(2));
  fillRect(b, sidePad, fh - px(14) - 1, px(11), px(14), G.stoneBase);
  fillRect(b, sidePad, fh - px(14) - 1, px(11), px(2), G.stoneHi);
  fillRect(b, sidePad + px(1), fh - px(7) - 1, px(9), 1, G.stoneShade);
  fillRect(b, fw - sidePad - px(11), fh - px(14) - 1, px(11), px(14), G.stoneBase);
  fillRect(b, fw - sidePad - px(11), fh - px(14) - 1, px(11), px(2), G.stoneHi);
  fillRect(b, fw - sidePad - px(10), fh - px(7) - 1, px(9), 1, G.stoneShade);

  // 2. Sweeping Horizontal Arch Span & Cream/Cedar Deck Planks
  const spanLeft = sidePad;
  const spanRight = fw - sidePad - 1;
  const spanW = spanRight - spanLeft;

  for (let x = spanLeft; x <= spanRight; x++) {
    const u = ((x - cx) / (spanW / 2)); // -1..1
    const archRise = Math.round((1 - u * u) * px(10));
    const deckTop = fh - px(15) - archRise;
    const deckH = px(10);

    // Timber arch lower girder beam
    fillRect(b, x, deckTop + deckH, 1, px(3), G.woodShade);
    fillRect(b, x, deckTop + deckH - 1, 1, px(1), G.woodDark);

    // Individual vertical-grained wooden deck planks
    const isPlankJoint = (x - spanLeft) % Math.max(3, px(3)) === 0;
    const plankCol = isPlankJoint ? G.creamShade : G.creamBase;
    fillRect(b, x, deckTop, 1, deckH, plankCol);
    fillRect(b, x, deckTop, 1, Math.max(1, px(1.5)), G.creamHi);

    // Far-side cinnabar upper railing bar (north side of bridge)
    const railTopY = deckTop - px(8);
    fillRect(b, x, railTopY, 1, Math.max(2, px(1.8)), G.woodBase);
    fillRect(b, x, railTopY, 1, 1, G.woodHi);
    fillRect(b, x, railTopY + px(4), 1, Math.max(1, px(1)), G.woodShade);
  }

  // 3. Evenly Spaced Carved Cinnabar Railing Posts (Wangzhu) with Gold Lotus Caps
  const numPosts = 7;
  for (let i = 0; i < numPosts; i++) {
    const t = i / (numPosts - 1);
    const x = Math.round(spanLeft + px(2) + t * (spanW - px(4)));
    const u = (x - cx) / (spanW / 2);
    const archRise = Math.round((1 - u * u) * px(10));
    const deckTop = fh - px(15) - archRise;
    const postTop = deckTop - px(11);

    fillRect(b, x - px(1), postTop, px(2.5), px(12), G.woodBase);
    fillRect(b, x - px(1), postTop, Math.max(1, px(1)), px(12), G.woodHi);
    // Gold lotus finial cap
    fillRect(b, x - px(1), postTop - px(2), px(2.5), px(2), G.goldBase);
    setPixel(b, x, postTop - px(2), ...G.goldHi, 255);
  }

  return b;
}

// ---------------------------------------------------------------------------
// 11. SPIRIT LOTUS FOUNTAIN (Front Elevation, carved lotus bowl + 4f animated plume)
// ---------------------------------------------------------------------------
function drawFountainFrame(fw: number, fh: number, frameIdx: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 48;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // 1. Stepped circular white-jade basin pedestal (anchored cleanly to bottom)
  fillEllipse(b, cx, fh - px(5), px(16), px(3.5), G.stoneDark);
  fillEllipse(b, cx, fh - px(8), px(17), px(4.5), G.stoneBase);
  fillEllipse(b, cx, fh - px(14), px(18), px(6), G.stoneLight);
  fillEllipse(b, cx, fh - px(16), px(18), px(5.5), G.stoneHi);

  // Carved front lotus petals hugging basin bowl
  for (let i = -3; i <= 3; i++) {
    const lx = cx + i * px(4.5);
    const ly = fh - px(10) - Math.round((3 - Math.abs(i)) * px(0.5));
    fillEllipse(b, lx, ly, px(2.5), px(3.5), G.stoneHi);
    fillRect(b, lx, ly - px(2), 1, px(3), G.stoneShade);
  }

  // 2. Shimmering Aqua Spirit Pool inside rim
  const poolY = fh - px(17);
  fillEllipse(b, cx, poolY, px(15), px(4.5), G.cyanDeep);
  fillEllipse(b, cx, poolY, px(13), px(3.5), G.cyanMid);

  // 3. Central Lotus Spout & Animated Towering Cyan Water Plumes
  fillRect(b, cx - px(2), poolY - px(8), px(4), px(9), G.stoneLight);
  fillRect(b, cx - px(1), poolY - px(8), px(2), px(9), G.stoneHi);

  const jetTop = px(4 + (frameIdx % 2 === 0 ? 1 : 0));
  const jetH = poolY - px(7) - jetTop;
  fillRect(b, cx - px(1.5), jetTop, px(3), jetH, G.cyanLight);
  fillRect(b, cx - px(0.5), jetTop, px(1.5), jetH, G.cyanGlow);

  // Cascading animated water arcs & surface ripples
  for (const side of [-1, 1]) {
    const arcStep = (frameIdx + (side > 0 ? 1 : 0)) % 4;
    for (let k = 1; k <= 4; k++) {
      const dropX = cx + side * px(k * 2.5);
      const dropY = jetTop + px(k * 2.4 + (arcStep === k - 1 ? -1 : 0.8));
      fillRect(b, dropX, dropY, Math.max(1, px(1.5)), Math.max(2, px(2.2)), G.cyanLight);
      if (k <= 2) setPixel(b, dropX, dropY, ...G.cyanGlow, 255);
    }
  }

  const ripR = px(4 + frameIdx * 2.2);
  for (let a = 0; a < 10; a++) {
    const ang = (a / 10) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * ripR);
    const ry = Math.round(poolY + Math.sin(ang) * ripR * 0.3);
    setPixel(b, rx, ry, ...G.cyanGlow, 255);
  }

  return b;
}

// ---------------------------------------------------------------------------
// 12. INCENSE CENSER (Front Elevation, ornate bronze cauldron + 4f smoke)
// ---------------------------------------------------------------------------
function drawIncenseCenserFrame(fw: number, fh: number, frameIdx: number): PixelBuffer {
  const b = createBuffer(fw, fh);
  const s = fw / 32;
  const px = (v: number) => Math.round(v * s);
  const cx = Math.round(fw / 2);

  // Carved stone plinth
  fillRect(b, px(6), fh - px(6), px(20), px(5), G.stoneShade);
  fillRect(b, px(7), fh - px(8), px(18), px(3), G.stoneBase);
  fillRect(b, px(8), fh - px(9), px(16), px(2), G.stoneLight);

  // Tripod bronze legs
  fillRect(b, px(8), fh - px(15), px(3), px(7), G.bronzeDark);
  fillRect(b, px(21), fh - px(15), px(3), px(7), G.bronzeDark);
  fillRect(b, cx - px(1), fh - px(14), px(3), px(6), G.bronzeBase);

  // Sculpted bronze cauldron body + jade relief band + dragon-ear gold handles
  fillEllipse(b, cx, fh - px(18), px(8), px(5), G.bronzeBase);
  fillEllipse(b, cx, fh - px(19), px(6), px(3), G.bronzeLight);
  fillRect(b, px(9), fh - px(20), px(14), px(2), G.roofShade);
  fillRect(b, px(11), fh - px(19), px(10), px(1), G.goldBase);
  fillRect(b, px(5), fh - px(23), px(3), px(6), G.goldBase);
  fillRect(b, px(24), fh - px(23), px(3), px(6), G.goldBase);
  fillRect(b, px(6), fh - px(22), px(2), px(4), G.bronzeDark);
  fillRect(b, px(24), fh - px(22), px(2), px(4), G.bronzeDark);

  // Domed jade-bronze pierced lid & lotus finial
  fillEllipse(b, cx, fh - px(24), px(6), px(3), G.roofShade);
  fillRect(b, cx - px(2), fh - px(29), px(4), px(4), G.goldBase);
  fillRect(b, cx - px(1), fh - px(31), px(2), px(2), G.cyanGlow);

  // Glowing incense sticks + braided 4-frame rising smoke
  for (const dx of [-px(2), 0, px(2)]) {
    fillRect(b, cx + dx, fh - px(26), Math.max(1, px(1)), px(3), G.flameWarm);
    setPixel(b, cx + dx, fh - px(27), ...G.flameBright, 255);
  }

  for (let i = 0; i < Math.round(fh * 0.4); i++) {
    const sy = fh - px(28) - i;
    if (sy < 2) break;
    const wave = Math.round(Math.sin(i * 0.38 + (frameIdx / 4) * Math.PI * 2) * px(2.5));
    const col = i < Math.round(fh * 0.16) ? G.smokeLight : G.smokeMid;
    const rad = i < Math.round(fh * 0.25) ? Math.max(1, Math.round(s)) : 1;
    fillRect(b, cx + wave, sy, rad, 1, col);
    if (i % 3 === 0) {
      const colAccent = clampNonBlack(col[0] - 18, col[1] - 12, col[2] - 8);
      setPixel(b, cx + wave + 1, sy, ...colAccent, 255);
    }
  }
  return b;
}

export async function convertSectAndShrineProps(
  tileSize: 16 | 32 = 32
): Promise<{
  sourcePath: string;
  extractedFromOriginal: RGB[];
  props: ConvertedPropResult[];
}> {
  const sourcePath = 'assets/04_props_and_architecture/sect_settlement_landmarks.jpg';
  const origUrl = `/api/original?path=${encodeURIComponent(sourcePath)}`;
  const m = tileSize === 32 ? 2 : 1;

  const extracted = await extractPaletteFromOriginalUrl(origUrl, 28);

  const specs: Array<{
    id: string;
    name: string;
    fw: number;
    fh: number;
    frames: number;
    fps: number;
    footprint: { width: number; height: number };
    blockedOffsets: PropTileOffset[];
    interactive: boolean;
    render: () => PixelBuffer;
  }> = [
    {
      id: 'sect_hall',
      name: 'Sect Hall',
      fw: 96 * m,
      fh: 80 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 6, height: 3 },
      blockedOffsets: (() => {
        const list: PropTileOffset[] = [];
        for (let dy = -2; dy <= 0; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            if (dy === 0 && (dx === -1 || dx === 0)) continue;
            list.push({ dx, dy });
          }
        }
        return list;
      })(),
      interactive: true,
      render: () => finalizeProp(drawSectHall(96 * m, 80 * m)),
    },
    {
      id: 'stone_paifang',
      name: 'Stone Paifang Gate',
      fw: 64 * m,
      fh: 64 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 4, height: 1 },
      blockedOffsets: [
        { dx: -2, dy: 0 },
        { dx: 1, dy: 0 },
      ],
      interactive: false,
      render: () => finalizeProp(drawStonePaifang(64 * m, 64 * m)),
    },
    {
      id: 'lotus_sword_shrine',
      name: 'Lotus Sword Shrine',
      fw: 48 * m,
      fh: 64 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 3, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
        { dx: 1, dy: 0 },
      ],
      interactive: true,
      render: () => finalizeProp(drawLotusSwordShrine(48 * m, 64 * m)),
    },
    {
      id: 'rift_gate',
      name: 'Rift Gate (6-Frame Swirl)',
      fw: 80 * m,
      fh: 80 * m,
      frames: 6,
      fps: 6,
      footprint: { width: 5, height: 1 },
      blockedOffsets: [
        { dx: -2, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
        { dx: 1, dy: 0 },
        { dx: 2, dy: 0 },
      ],
      interactive: true,
      render: () =>
        finalizeAnimatedStrip(
          Array.from({ length: 6 }, (_, i) => drawRiftGateFrame(80 * m, 80 * m, i))
        ),
    },
    {
      id: 'bagua_stele',
      name: 'Bagua Stele',
      fw: 48 * m,
      fh: 64 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: () => finalizeProp(drawBaguaStele(48 * m, 64 * m)),
    },
    {
      id: 'notice_board',
      name: 'Sect Notice Board',
      fw: 48 * m,
      fh: 48 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: () => finalizeProp(drawNoticeBoard(48 * m, 48 * m)),
    },
    {
      id: 'wayside_shrine',
      name: 'Wayside Shrine',
      fw: 32 * m,
      fh: 48 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: () => finalizeProp(drawWaysideShrine(32 * m, 48 * m)),
    },
    {
      id: 'lantern_tower',
      name: 'Lantern Tower (4-Frame Flame)',
      fw: 48 * m,
      fh: 64 * m,
      frames: 4,
      fps: 5,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: false,
      render: () =>
        finalizeAnimatedStrip(
          Array.from({ length: 4 }, (_, i) => drawLanternTowerFrame(48 * m, 64 * m, i))
        ),
    },
    {
      id: 'herb_stall',
      name: 'Apothecary Herb Stall',
      fw: 64 * m,
      fh: 48 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 3, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
        { dx: 1, dy: 0 },
      ],
      interactive: true,
      render: () => finalizeProp(drawHerbStall(64 * m, 48 * m)),
    },
    {
      id: 'arched_bridge',
      name: 'Cinnabar Arched Bridge',
      fw: 64 * m,
      fh: 48 * m,
      frames: 1,
      fps: 0,
      footprint: { width: 3, height: 2 },
      blockedOffsets: [],
      interactive: false,
      render: () => finalizeProp(drawArchedBridge(64 * m, 48 * m)),
    },
    {
      id: 'fountain',
      name: 'Spirit Lotus Fountain (4-Frame)',
      fw: 48 * m,
      fh: 48 * m,
      frames: 4,
      fps: 6,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: () =>
        finalizeAnimatedStrip(
          Array.from({ length: 4 }, (_, i) => drawFountainFrame(48 * m, 48 * m, i))
        ),
    },
    {
      id: 'incense_censer',
      name: 'Incense Censer (4-Frame Smoke)',
      fw: 32 * m,
      fh: 48 * m,
      frames: 4,
      fps: 4,
      footprint: { width: 1, height: 1 },
      blockedOffsets: [{ dx: 0, dy: 0 }],
      interactive: true,
      render: () =>
        finalizeAnimatedStrip(
          Array.from({ length: 4 }, (_, i) => drawIncenseCenserFrame(32 * m, 48 * m, i))
        ),
    },
  ];

  const props: ConvertedPropResult[] = specs.map((s) => {
    const buffer = s.render();
    const info = inspectBuffer(buffer);
    return {
      id: s.id,
      name: s.name,
      biome: 'sect_and_shrine',
      sourcePath,
      width: buffer.width,
      height: buffer.height,
      frameWidth: s.fw,
      frameHeight: s.fh,
      frames: s.frames,
      fps: s.fps,
      anchorX: Math.floor(s.fw / 2),
      anchorY: s.fh,
      footprintTiles: s.footprint,
      blockedOffsets: s.blockedOffsets,
      interactive: s.interactive,
      buffer,
      paletteHex: info.hexPalette,
    };
  });

  return {
    sourcePath,
    extractedFromOriginal: extracted,
    props,
  };
}

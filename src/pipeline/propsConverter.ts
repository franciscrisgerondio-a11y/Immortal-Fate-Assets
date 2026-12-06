import {
  RGB,
  PixelBuffer,
  createBuffer,
  setPixel,
  fillRect,
  fillEllipse,
  drawLine,
  blitBuffer,
  applyTintedOutline,
  quantizeBuffer,
  enforceBinaryAlpha,
  extractPaletteFromOriginalUrl,
  inspectBuffer,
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

// Cohesive <=32-color palette anchored directly in sect_settlement_landmarks.jpg
const P = {
  // Jade ceramic roof tiles
  roofLight: [164, 206, 188] as RGB,
  roofBase: [134, 180, 160] as RGB,
  roofShade: [93, 143, 123] as RGB,
  roofDeep: [62, 102, 88] as RGB,
  // Terracotta & timber
  woodLight: [198, 132, 92] as RGB,
  woodBase: [166, 83, 59] as RGB,
  woodShade: [126, 62, 44] as RGB,
  // Carved grey-jade stone
  stoneLight: [222, 226, 222] as RGB,
  stoneBase: [178, 186, 182] as RGB,
  stoneShade: [132, 142, 138] as RGB,
  stoneDark: [94, 104, 102] as RGB,
  // Parchment & gold
  parchmentLight: [236, 220, 186] as RGB,
  parchmentBase: [212, 186, 142] as RGB,
  gold: [226, 186, 98] as RGB,
  // Lantern amber flame
  flameBright: [253, 240, 166] as RGB,
  flameMid: [246, 198, 96] as RGB,
  flameWarm: [232, 142, 62] as RGB,
  // Spirit cyan / Rift swirl / Bagua glow
  cyanGlow: [196, 250, 248] as RGB,
  cyanLight: [110, 236, 236] as RGB,
  cyanMid: [54, 186, 196] as RGB,
  cyanDeep: [36, 128, 146] as RGB,
  // Herbs / cloth / ceramic accents
  herbGreen: [118, 152, 84] as RGB,
  herbRed: [178, 76, 68] as RGB,
  ceramicBlue: [74, 111, 158] as RGB,
  bronze: [116, 128, 114] as RGB,
  smokeLight: [230, 238, 240] as RGB,
  smokeMid: [188, 204, 210] as RGB,
};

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

function drawSectHall(): PixelBuffer {
  const b = createBuffer(96, 80);
  // Stone terrace base (y=62..78)
  fillRect(b, 4, 64, 88, 14, P.stoneBase);
  fillRect(b, 4, 62, 88, 3, P.stoneLight);
  fillRect(b, 4, 74, 88, 4, P.stoneShade);
  // Central entrance steps
  fillRect(b, 38, 66, 20, 12, P.stoneLight);
  fillRect(b, 40, 69, 16, 2, P.stoneShade);
  fillRect(b, 40, 73, 16, 2, P.stoneShade);

  // Walls & Terracotta Pillars (y=36..63)
  fillRect(b, 8, 36, 80, 27, P.woodBase);
  fillRect(b, 12, 40, 72, 22, P.parchmentLight);
  // Timber columns
  for (const cx of [9, 24, 38, 56, 70, 84]) {
    fillRect(b, cx, 36, 3, 27, P.woodShade);
    fillRect(b, cx + 1, 36, 1, 27, P.woodLight);
  }
  // Central double lattice doors
  fillRect(b, 41, 41, 14, 21, P.woodShade);
  fillRect(b, 42, 42, 5, 19, P.woodLight);
  fillRect(b, 49, 42, 5, 19, P.woodLight);
  setPixel(b, 46, 51, ...P.gold);
  setPixel(b, 49, 51, ...P.gold);
  // Lattice windows on wings
  for (const wx of [14, 29, 60, 74]) {
    fillRect(b, wx, 44, 7, 10, P.woodShade);
    fillRect(b, wx + 1, 45, 5, 8, P.parchmentBase);
    fillRect(b, wx + 3, 45, 1, 8, P.woodShade);
    fillRect(b, wx + 1, 48, 5, 1, P.woodShade);
  }

  // Sweeping Jade-Ceramic Hip & Gable Roof (y=4..39)
  for (let y = 10; y <= 38; y++) {
    const t = (y - 10) / 28;
    const halfW = Math.round(24 + t * 22);
    const left = 48 - halfW;
    const width = halfW * 2;
    fillRect(b, left, y, width, 1, y < 18 ? P.roofLight : y < 28 ? P.roofBase : P.roofShade);
    // Vertical ceramic tile ribs every 4px
    for (let rx = left + 2; rx < left + width - 1; rx += 4) {
      setPixel(b, rx, y, ...(y < 24 ? P.roofShade : P.roofDeep));
    }
  }
  // Upturned flying eaves
  for (let i = 0; i < 4; i++) {
    fillRect(b, 2 + i, 33 + i, 5, 2, P.roofLight);
    fillRect(b, 89 - i, 33 + i, 5, 2, P.roofLight);
  }
  // Roof ridge beam & finials
  fillRect(b, 22, 8, 52, 3, P.roofLight);
  fillRect(b, 20, 5, 3, 4, P.gold);
  fillRect(b, 73, 5, 3, 4, P.gold);
  // Hanging plaque over door
  fillRect(b, 42, 37, 12, 4, P.woodShade);
  fillRect(b, 43, 38, 10, 2, P.gold);

  return finalizeProp(b);
}

function drawStonePaifang(): PixelBuffer {
  const b = createBuffer(64, 64);
  // Stone pillar bases (leave center x=22..41 completely transparent below y=26 so player walks through!)
  for (const px of [8, 18, 42, 52]) {
    fillRect(b, px - 1, 56, 6, 7, P.stoneShade);
    fillRect(b, px, 22, 4, 35, P.stoneBase);
    fillRect(b, px, 22, 1, 35, P.stoneLight);
  }
  // Horizontal carved lintels
  fillRect(b, 7, 22, 50, 5, P.stoneBase);
  fillRect(b, 18, 17, 28, 6, P.stoneLight);
  fillRect(b, 25, 18, 14, 4, P.stoneShade);
  setPixel(b, 30, 19, ...P.cyanLight);
  setPixel(b, 33, 19, ...P.cyanLight);

  // Three-tiered mossy jade roofs
  // Side wing roofs
  fillRect(b, 4, 17, 15, 4, P.roofBase);
  fillRect(b, 5, 15, 12, 2, P.roofLight);
  fillRect(b, 45, 17, 15, 4, P.roofBase);
  fillRect(b, 47, 15, 12, 2, P.roofLight);
  // Center top roof
  fillRect(b, 15, 11, 34, 6, P.roofBase);
  fillRect(b, 17, 9, 30, 3, P.roofLight);
  fillRect(b, 14, 12, 3, 2, P.roofLight);
  fillRect(b, 47, 12, 3, 2, P.roofLight);
  fillRect(b, 20, 7, 24, 2, P.roofShade);

  return finalizeProp(b);
}

function drawLotusSwordShrine(): PixelBuffer {
  const b = createBuffer(32, 48);
  // Octagonal stone & lotus pedestal
  fillRect(b, 6, 40, 20, 7, P.stoneShade);
  fillRect(b, 8, 35, 16, 6, P.stoneBase);
  fillRect(b, 7, 30, 18, 6, P.stoneLight);
  // Lotus petals
  for (let px = 8; px <= 22; px += 3) {
    setPixel(b, px, 29, ...P.stoneLight);
    setPixel(b, px + 1, 30, ...P.roofLight);
  }
  // Glowing spirit sword upright in center
  fillRect(b, 15, 8, 2, 22, P.cyanGlow);
  fillRect(b, 14, 12, 1, 16, P.cyanLight);
  fillRect(b, 12, 10, 8, 2, P.cyanMid); // guard
  fillRect(b, 15, 4, 2, 6, P.stoneLight); // hilt
  setPixel(b, 15, 3, ...P.gold);
  return finalizeProp(b);
}

function drawBaguaStele(): PixelBuffer {
  const b = createBuffer(32, 48);
  // Stone plinth
  fillRect(b, 5, 39, 22, 8, P.stoneDark);
  fillRect(b, 6, 37, 20, 4, P.stoneBase);
  // Upright stele slab
  fillRect(b, 8, 8, 16, 30, P.stoneBase);
  fillRect(b, 9, 6, 14, 3, P.stoneLight);
  fillRect(b, 9, 9, 2, 27, P.stoneLight);
  fillRect(b, 21, 9, 2, 27, P.stoneShade);
  // Glowing Bagua octagon runes
  for (const [rx, ry] of [
    [15, 13], [19, 15], [20, 20], [19, 25],
    [15, 27], [11, 25], [10, 20], [11, 15],
  ]) {
    fillRect(b, rx, ry, 2, 2, P.cyanLight);
  }
  fillRect(b, 14, 18, 4, 5, P.stoneDark);
  setPixel(b, 15, 19, ...P.cyanGlow);
  setPixel(b, 16, 21, ...P.cyanGlow);
  return finalizeProp(b);
}

function drawNoticeBoard(): PixelBuffer {
  const b = createBuffer(32, 32);
  // Posts & feet
  fillRect(b, 4, 8, 3, 22, P.woodShade);
  fillRect(b, 25, 8, 3, 22, P.woodShade);
  fillRect(b, 2, 28, 7, 3, P.woodBase);
  fillRect(b, 23, 28, 7, 3, P.woodBase);
  // Top timber crossbar + little tiled cap
  fillRect(b, 2, 5, 28, 3, P.woodBase);
  fillRect(b, 3, 4, 26, 2, P.roofShade);
  // Wooden backing board
  fillRect(b, 7, 9, 18, 14, P.woodLight);
  fillRect(b, 7, 21, 18, 2, P.woodShade);
  // 3 pinned parchment notices (readable at 1x)
  fillRect(b, 9, 11, 5, 7, P.parchmentLight);
  fillRect(b, 15, 12, 4, 5, P.parchmentBase);
  fillRect(b, 20, 11, 4, 8, P.parchmentLight);
  setPixel(b, 11, 13, ...P.woodShade);
  setPixel(b, 21, 14, ...P.herbRed);
  return finalizeProp(b);
}

function drawWaysideShrine(): PixelBuffer {
  const b = createBuffer(32, 32);
  // Stone plinth & niche
  fillRect(b, 8, 25, 16, 6, P.stoneShade);
  fillRect(b, 10, 13, 12, 13, P.stoneBase);
  fillRect(b, 12, 15, 8, 9, P.stoneDark);
  fillRect(b, 14, 18, 4, 5, P.flameMid); // offering glow
  // Small gabled jade-slate roof
  fillRect(b, 6, 9, 20, 4, P.roofBase);
  fillRect(b, 8, 6, 16, 3, P.roofLight);
  fillRect(b, 12, 4, 8, 2, P.roofShade);
  return finalizeProp(b);
}

function drawHerbStall(): PixelBuffer {
  const b = createBuffer(48, 32);
  // Wooden table & awning poles
  fillRect(b, 4, 4, 2, 26, P.woodShade);
  fillRect(b, 28, 4, 2, 26, P.woodShade);
  fillRect(b, 3, 19, 28, 11, P.woodBase);
  fillRect(b, 4, 18, 26, 2, P.woodLight);
  // Blue-and-white porcelain jars on counter & floor
  fillRect(b, 7, 14, 4, 4, P.stoneLight);
  setPixel(b, 8, 15, ...P.ceramicBlue);
  fillRect(b, 14, 13, 4, 5, P.stoneLight);
  setPixel(b, 15, 15, ...P.ceramicBlue);
  fillRect(b, 21, 14, 4, 4, P.stoneLight);
  fillRect(b, 1, 24, 4, 6, P.stoneLight);
  setPixel(b, 2, 26, ...P.ceramicBlue);
  // Canvas awning
  for (let y = 3; y <= 10; y++) {
    fillRect(b, 2, y, 30, 1, y % 2 === 0 ? P.parchmentLight : P.parchmentBase);
  }
  // Hanging herb rack on right
  fillRect(b, 33, 9, 2, 21, P.woodShade);
  fillRect(b, 44, 9, 2, 21, P.woodShade);
  fillRect(b, 32, 9, 14, 2, P.woodBase);
  for (const [hx, col] of [
    [35, P.herbGreen],
    [38, P.herbRed],
    [41, P.herbGreen],
  ] as const) {
    fillRect(b, hx, 11, 2, 8, col);
  }
  return finalizeProp(b);
}

function drawArchedBridge(): PixelBuffer {
  const b = createBuffer(48, 32);
  // Stone arch foundation supports
  fillRect(b, 2, 23, 8, 8, P.stoneShade);
  fillRect(b, 38, 23, 8, 8, P.stoneShade);
  // Arched deck planks & red-oak rails
  for (let x = 2; x < 46; x++) {
    const t = (x - 24) / 22;
    const archY = Math.round(13 + t * t * 8);
    // Deck surface
    fillRect(b, x, archY, 1, 5, x % 3 === 0 ? P.woodLight : P.parchmentBase);
    // Lower arch beam
    fillRect(b, x, archY + 5, 1, 2, P.woodShade);
    // Top handrail
    setPixel(b, x, archY - 5, ...P.woodBase);
    // Baluster posts every 6px
    if (x % 6 === 3) {
      fillRect(b, x, archY - 6, 2, 6, P.woodBase);
      setPixel(b, x, archY - 7, ...P.gold);
    }
  }
  return finalizeProp(b);
}

function drawRiftGateFrame(frameIdx: number): PixelBuffer {
  const b = createBuffer(80, 80);
  const cx = 40;
  const cy = 43;

  // Stepped carved jade-stone terrace base (y=66..78)
  fillRect(b, 12, 70, 56, 8, P.stoneShade);
  fillRect(b, 16, 65, 48, 6, P.stoneBase);
  fillRect(b, 20, 62, 40, 4, P.stoneLight);

  // Swirling Cyan-Jade Rift Vortex inside archway (6-frame animated rotation!)
  const angleOffset = (frameIdx / 6) * Math.PI * 2;
  for (let y = 20; y <= 63; y++) {
    for (let x = 20; x <= 60; x++) {
      const dx = (x - cx) / 18;
      const dy = (y - cy) / 22;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 1.0) continue;
      const theta = Math.atan2(dy, dx);
      const spiral = Math.sin(theta * 3 - r * 7 + angleOffset);
      if (r < 0.24) {
        setPixel(b, x, y, ...P.cyanGlow);
      } else if (spiral > 0.3) {
        setPixel(b, x, y, ...P.cyanLight);
      } else if (spiral > -0.25) {
        setPixel(b, x, y, ...P.cyanMid);
      } else {
        setPixel(b, x, y, ...P.cyanDeep);
      }
    }
  }

  // Carved Jade Dragon-Cloud Circular Arch Frame (outer radius ~24..28, inner ~18)
  for (let y = 11; y <= 66; y++) {
    for (let x = 10; x <= 70; x++) {
      const dx = (x - cx) / 25;
      const dy = (y - cy) / 27;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r >= 0.74 && r <= 1.06 && y <= 64) {
        const ridge = ((x + y) % 5 === 0) ? P.roofLight : r < 0.85 ? P.stoneLight : P.roofBase;
        setPixel(b, x, y, ...ridge);
      }
    }
  }
  // Swirling side stone clouds at arch shoulders & feet
  fillEllipse(b, 14, 58, 6, 4, P.roofBase);
  fillEllipse(b, 66, 58, 6, 4, P.roofBase);
  fillEllipse(b, 16, 30, 5, 5, P.roofLight);
  fillEllipse(b, 64, 30, 5, 5, P.roofLight);
  // Dragon crests flanking top Taiji medallion
  fillRect(b, 24, 10, 6, 5, P.roofShade);
  fillRect(b, 50, 10, 6, 5, P.roofShade);

  // Crown Taiji Yin-Yang Medallion (top center)
  fillEllipse(b, cx, 12, 6, 6, P.stoneLight);
  fillEllipse(b, cx - 2, 12, 3, 4, P.roofDeep);
  fillEllipse(b, cx + 2, 12, 3, 4, P.cyanGlow);
  setPixel(b, cx - 2, 11, ...P.cyanGlow);
  setPixel(b, cx + 2, 13, ...P.roofDeep);

  return b;
}

function drawLanternTowerFrame(frameIdx: number): PixelBuffer {
  const b = createBuffer(32, 48);
  // Stone plinth & base
  fillRect(b, 7, 41, 18, 6, P.stoneShade);
  fillRect(b, 9, 38, 14, 4, P.stoneBase);
  // Lower tower wall & arched doorway
  fillRect(b, 10, 27, 12, 12, P.woodBase);
  fillRect(b, 14, 31, 4, 7, P.flameMid);
  // Middle eaves
  fillRect(b, 6, 24, 20, 3, P.woodShade);
  fillRect(b, 8, 22, 16, 2, P.roofBase);
  // Upper lantern chamber (4-frame warm flickering flame!)
  fillRect(b, 11, 12, 10, 10, P.woodShade);
  const pulse = frameIdx % 2 === 0;
  fillRect(b, 12, 13, 8, 8, pulse ? P.flameMid : P.flameWarm);
  fillRect(b, 14, 14, 4, 5, pulse ? P.flameBright : P.flameMid);
  if (frameIdx === 1 || frameIdx === 3) {
    setPixel(b, 15 + (frameIdx === 1 ? -1 : 1), 15, ...P.flameBright);
  }
  // Top pagoda roof & finial
  fillRect(b, 5, 9, 22, 3, P.roofShade);
  fillRect(b, 8, 6, 16, 3, P.roofBase);
  fillRect(b, 12, 4, 8, 2, P.roofLight);
  fillRect(b, 15, 1, 2, 3, P.gold);
  return b;
}

function drawFountainFrame(frameIdx: number): PixelBuffer {
  const b = createBuffer(32, 32);
  // Outer carved white-jade lotus basin
  fillEllipse(b, 16, 22, 13, 7, P.stoneBase);
  fillEllipse(b, 16, 21, 11, 5, P.cyanDeep);
  fillEllipse(b, 16, 21, 9, 4, P.cyanMid);
  // Inner pedestal & lotus bowl
  fillRect(b, 14, 13, 4, 9, P.stoneLight);
  fillEllipse(b, 16, 14, 6, 3, P.stoneLight);

  // 4-frame animated water spout & ripples
  const spoutTop = frameIdx === 0 || frameIdx === 2 ? 5 : 4;
  fillRect(b, 15, spoutTop, 2, 9, P.cyanGlow);
  const spread = frameIdx;
  setPixel(b, 12 - (spread % 2), 8 + (spread % 3), ...P.cyanLight);
  setPixel(b, 19 + (spread % 2), 8 + ((spread + 1) % 3), ...P.cyanLight);
  setPixel(b, 11, 19 + (spread % 2), ...P.cyanGlow);
  setPixel(b, 20, 20 - (spread % 2), ...P.cyanGlow);
  return b;
}

function drawIncenseCenserFrame(frameIdx: number): PixelBuffer {
  const b = createBuffer(16, 32);
  // Tripod bronze censer anchored cleanly to y=30 (outline at y=31)
  fillRect(b, 4, 27, 2, 4, P.bronze);
  fillRect(b, 10, 27, 2, 4, P.bronze);
  fillRect(b, 7, 28, 2, 3, P.stoneDark);
  // Bowl body & handles
  fillRect(b, 4, 21, 8, 6, P.bronze);
  fillRect(b, 5, 22, 6, 4, P.roofShade);
  fillRect(b, 3, 22, 1, 3, P.gold);
  fillRect(b, 12, 22, 1, 3, P.gold);
  // Burning incense ember sticks
  fillRect(b, 7, 18, 1, 3, P.flameWarm);
  setPixel(b, 7, 17, ...P.flameBright);

  // 4-frame rising curl of pixel smoke
  const smokePts: Array<[number, number, RGB]> = [
    [7 + ((frameIdx + 0) % 2 === 0 ? 0 : 1), 15, P.smokeLight],
    [8 - ((frameIdx + 1) % 2), 13, P.smokeLight],
    [7 + ((frameIdx + 2) % 2 === 0 ? -1 : 1), 11, P.smokeMid],
    [8 - (frameIdx % 2), 9, P.smokeMid],
    [7 + (frameIdx < 2 ? 1 : -1), 7, P.smokeMid],
  ];
  for (const [sx, sy, col] of smokePts) {
    setPixel(b, sx, sy, ...col);
  }
  return b;
}

export async function convertSectAndShrineProps(): Promise<{
  sourcePath: string;
  extractedFromOriginal: RGB[];
  props: ConvertedPropResult[];
}> {
  const sourcePath = 'assets/04_props_and_architecture/sect_settlement_landmarks.jpg';
  const extracted = await extractPaletteFromOriginalUrl(
    `/api/original?path=${encodeURIComponent(sourcePath)}`,
    28
  );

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
      fw: 96,
      fh: 80,
      frames: 1,
      fps: 0,
      footprint: { width: 6, height: 3 },
      blockedOffsets: (() => {
        const list: PropTileOffset[] = [];
        for (let dy = -2; dy <= 0; dy++) {
          for (let dx = -3; dx <= 2; dx++) {
            // Allow stepping onto center entrance stairs
            if (dy === 0 && (dx === -1 || dx === 0)) continue;
            list.push({ dx, dy });
          }
        }
        return list;
      })(),
      interactive: true,
      render: drawSectHall,
    },
    {
      id: 'stone_paifang',
      name: 'Stone Paifang Gate',
      fw: 64,
      fh: 64,
      frames: 1,
      fps: 0,
      footprint: { width: 4, height: 1 },
      blockedOffsets: [
        { dx: -2, dy: 0 },
        { dx: 1, dy: 0 },
      ],
      interactive: false,
      render: drawStonePaifang,
    },
    {
      id: 'lotus_sword_shrine',
      name: 'Lotus Sword Shrine',
      fw: 32,
      fh: 48,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: drawLotusSwordShrine,
    },
    {
      id: 'rift_gate',
      name: 'Rift Gate (6-Frame Swirl)',
      fw: 80,
      fh: 80,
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
        finalizeAnimatedStrip(Array.from({ length: 6 }, (_, i) => drawRiftGateFrame(i))),
    },
    {
      id: 'bagua_stele',
      name: 'Bagua Stele',
      fw: 32,
      fh: 48,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: drawBaguaStele,
    },
    {
      id: 'notice_board',
      name: 'Sect Notice Board',
      fw: 32,
      fh: 32,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: drawNoticeBoard,
    },
    {
      id: 'wayside_shrine',
      name: 'Wayside Shrine',
      fw: 32,
      fh: 32,
      frames: 1,
      fps: 0,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: drawWaysideShrine,
    },
    {
      id: 'lantern_tower',
      name: 'Lantern Tower (4-Frame Flame)',
      fw: 32,
      fh: 48,
      frames: 4,
      fps: 5,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: false,
      render: () =>
        finalizeAnimatedStrip(Array.from({ length: 4 }, (_, i) => drawLanternTowerFrame(i))),
    },
    {
      id: 'herb_stall',
      name: 'Apothecary Herb Stall',
      fw: 48,
      fh: 32,
      frames: 1,
      fps: 0,
      footprint: { width: 3, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
        { dx: 1, dy: 0 },
      ],
      interactive: true,
      render: drawHerbStall,
    },
    {
      id: 'arched_bridge',
      name: 'Cinnabar Arched Bridge',
      fw: 48,
      fh: 32,
      frames: 1,
      fps: 0,
      footprint: { width: 3, height: 2 },
      blockedOffsets: [], // Walkable bridge span
      interactive: false,
      render: drawArchedBridge,
    },
    {
      id: 'fountain',
      name: 'Spirit Lotus Fountain (4-Frame)',
      fw: 32,
      fh: 32,
      frames: 4,
      fps: 6,
      footprint: { width: 2, height: 1 },
      blockedOffsets: [
        { dx: -1, dy: 0 },
        { dx: 0, dy: 0 },
      ],
      interactive: true,
      render: () =>
        finalizeAnimatedStrip(Array.from({ length: 4 }, (_, i) => drawFountainFrame(i))),
    },
    {
      id: 'incense_censer',
      name: 'Incense Censer (4-Frame Smoke)',
      fw: 16,
      fh: 32,
      frames: 4,
      fps: 4,
      footprint: { width: 1, height: 1 },
      blockedOffsets: [{ dx: 0, dy: 0 }],
      interactive: true,
      render: () =>
        finalizeAnimatedStrip(Array.from({ length: 4 }, (_, i) => drawIncenseCenserFrame(i))),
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

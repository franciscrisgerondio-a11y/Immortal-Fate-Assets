import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eraser, Footprints, Paintbrush, RotateCcw, Sword, Wind } from 'lucide-react';
import {
  ATLAS_META_MAP,
  ATLAS_PALETTE,
  AtlasAssetId,
  AtlasSpriteEntry,
  drawAtlasSpriteContain,
  drawGroundedAtlasProp,
  loadGeneratedTileAtlas,
  TileAtlasMap,
} from '../utils/generatedTileAtlas';
import {
  FEATURED_HERO_IDS,
  getCharacterById,
  isPlayerProtagonist,
  XianxiaCharacter,
} from '../data/characters';
import { CustomTileBrush } from './AssetSheetInspector';
import { retroAudio } from '../utils/sound';
import { downloadDataUrl } from '../data/assets';
import {
  CharacterSpriteBundle,
  drawAnimatedCharacter,
  loadCharacterSpriteBundle,
  SpriteAnimState,
} from '../utils/spriteAnimator';

const COLS = 16;
const ROWS = 10;
const TILE_PX = 56;

interface MapState {
  ground: AtlasAssetId[][];
  props: (string | null)[][];
}

interface MapMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
}

const PATH_LIKE = new Set<AtlasAssetId>(['cobble', 'dirt', 'bridge_plank']);
const WATER_LIKE = new Set<AtlasAssetId>(['water', 'bridge_plank', 'lotus_pond']);

function isPath(g: AtlasAssetId): boolean {
  return PATH_LIKE.has(g);
}

function seededHash(col: number, row: number, salt = 0): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createForestPreset(): MapState {
  const ground: AtlasAssetId[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => 'grass' as AtlasAssetId)
  );
  const props: (string | null)[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null)
  );

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((r * 3 + c * 5) % 5 === 0) ground[r][c] = 'tall_grass';
      if ((r * 7 + c * 2) % 9 === 0) ground[r][c] = 'wildflower';
    }
  }

  for (let r = 0; r < ROWS; r++) {
    ground[r][10] = 'water';
    ground[r][11] = 'water';
  }
  ground[2][10] = 'lotus_pond';
  ground[8][11] = 'lotus_pond';
  ground[6][10] = 'bridge_plank';
  ground[6][11] = 'bridge_plank';

  for (let r = 3; r <= 4; r++) {
    for (let c = 6; c <= 8; c++) {
      ground[r][c] = 'cobble';
    }
  }
  for (let r = 5; r < ROWS; r++) {
    ground[r][7] = 'cobble';
  }
  for (let c = 3; c <= 13; c++) {
    if (c === 10 || c === 11) continue;
    ground[6][c] = c >= 6 && c <= 9 ? 'cobble' : 'dirt';
  }
  ground[6][12] = 'cobble';
  ground[5][13] = 'dirt';
  ground[7][13] = 'dirt';

  // Perimeter bamboo & Gongbi trees (spacious, uncrowded framing)
  props[1][1] = 'bamboo_clump';
  props[1][3] = 'tree_pine';
  props[1][5] = 'bamboo_tall';
  props[1][9] = 'willow_tree';
  props[1][13] = 'tree_peach';
  props[1][15] = 'bamboo_tall';

  props[0][2] = 'boulder';
  props[0][12] = 'bamboo_fence';
  props[0][14] = 'bush';

  props[3][1] = 'tree_pine';
  props[4][0] = 'bush';
  props[7][1] = 'bamboo_clump';
  props[8][0] = 'boulder';
  props[9][2] = 'spirit_herbs';
  props[9][5] = 'bamboo_fence';
  props[9][9] = 'reeds';
  props[9][14] = 'bush';
  props[8][15] = 'tree_pine';
  props[4][15] = 'tree_peach';

  // Central Lotus Jian Sword Shrine & stone lanterns
  props[2][7] = 'shrine';
  props[2][5] = 'crystal';
  props[2][9] = 'reeds';
  props[4][6] = 'stone_lantern';
  props[4][8] = 'stone_lantern';
  props[5][8] = 'signpost';

  // Camp & western grove details
  props[5][4] = 'campfire';
  props[7][3] = 'fallen_log';

  // Eastern shrine bank landmarks
  props[4][13] = 'chest_wood';
  props[5][12] = 'incense_burner';
  props[8][13] = 'monolith';
  props[3][12] = 'jade_ore_vein';
  props[7][14] = 'alchemy_stall';

  return { ground, props };
}

function createSectCourtyardPreset(): MapState {
  const ground: AtlasAssetId[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => 'grass' as AtlasAssetId)
  );
  const props: (string | null)[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null)
  );

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((r * 2 + c * 3) % 6 === 0) ground[r][c] = 'wildflower';
    }
  }

  // Flagstone courtyard & avenue
  for (let r = 2; r <= 7; r++) {
    for (let c = 4; c <= 11; c++) {
      ground[r][c] = 'cobble';
    }
  }
  for (let r = 8; r < ROWS; r++) {
    ground[r][7] = 'cobble';
    ground[r][8] = 'cobble';
  }

  // Lotus stream on right edge
  for (let r = 0; r < ROWS; r++) {
    ground[r][13] = 'water';
    ground[r][14] = 'water';
  }
  ground[3][13] = 'lotus_pond';
  ground[7][14] = 'lotus_pond';
  ground[5][13] = 'bridge_plank';
  ground[5][14] = 'bridge_plank';
  ground[5][12] = 'cobble';
  ground[5][15] = 'dirt';

  props[1][7] = 'sect_pavilion';
  props[2][4] = 'pagoda_lantern';
  props[2][11] = 'pagoda_lantern';
  props[4][4] = 'notice_board';
  props[4][11] = 'alchemy_stall';
  props[5][7] = 'bagua_altar';
  props[6][5] = 'training_rack';
  props[6][10] = 'tea_tatami';
  props[7][6] = 'stone_lantern';
  props[7][9] = 'stone_lantern';
  props[8][7] = 'archway';
  props[2][1] = 'bamboo_tall';
  props[5][1] = 'tree_peach';
  props[8][2] = 'spirit_spring';
  props[2][15] = 'willow_tree';
  props[8][15] = 'bagua_portal';

  return { ground, props };
}

function createDungeonPreset(): MapState {
  const ground: AtlasAssetId[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => 'flagstone' as AtlasAssetId)
  );
  const props: (string | null)[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null)
  );

  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if ((r * 5 + c * 3) % 5 === 0) ground[r][c] = 'moss_stone';
    }
  }

  for (let c = 0; c < COLS; c++) {
    if (c === 3 || c === 12) {
      ground[0][c] = 'torch_wall';
    } else if (c === 5 || c === 10) {
      ground[0][c] = 'talisman_wall';
    } else {
      ground[0][c] = 'brick_wall';
    }
    ground[ROWS - 1][c] = c === 7 || c === 8 ? 'flagstone' : 'brick_wall';
  }
  for (let r = 0; r < ROWS; r++) {
    ground[r][0] = 'brick_wall';
    ground[r][COLS - 1] = 'brick_wall';
  }

  ground[0][7] = 'iron_gate';
  ground[0][8] = 'iron_gate';
  ground[5][7] = 'rune_sigil';
  ground[5][8] = 'rune_sigil';
  ground[7][2] = 'spike_trap';
  ground[7][3] = 'spike_trap';

  props[3][4] = 'pillar';
  props[3][11] = 'pillar';
  props[6][4] = 'mossy_pillar';
  props[6][11] = 'mossy_pillar';
  props[2][7] = 'demon_throne';
  props[2][9] = 'jade_seal';
  props[2][13] = 'chest_silver';
  props[7][13] = 'treasure_open';
  props[2][2] = 'urns';
  props[3][2] = 'ruined_bookcase';
  props[4][13] = 'lantern';
  props[6][13] = 'campfire';
  props[1][5] = 'blood_crystal';
  props[1][10] = 'obsidian_crystal';
  props[4][7] = 'bagua_altar';
  props[7][10] = 'abyss_maw';

  return { ground, props };
}

function drawSeamlessMeadowTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  kind: 'grass' | 'tall_grass' | 'wildflower'
) {
  const ox = col * TILE_PX;
  const oy = row * TILE_PX;

  // 1. Unified Gongbi celadon-jade meadow base (no square border contrast across cells!)
  ctx.fillStyle = '#6A946E';
  ctx.fillRect(ox, oy, TILE_PX, TILE_PX);

  // Soft deterministic mineral-wash mottling per world coordinate
  const h1 = seededHash(col, row, 1);
  const h2 = seededHash(col, row, 2);
  ctx.save();
  ctx.fillStyle = h1 > 0.5 ? 'rgba(122, 166, 122, 0.16)' : 'rgba(84, 124, 88, 0.14)';
  ctx.beginPath();
  ctx.ellipse(
    ox + 12 + h1 * (TILE_PX - 24),
    oy + 12 + h2 * (TILE_PX - 24),
    18 + h1 * 8,
    12 + h2 * 6,
    h1 * Math.PI,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Subtle Gongbi ink grass wisps
  if (h2 > 0.35) {
    const gx = ox + 10 + seededHash(col, row, 3) * (TILE_PX - 20);
    const gy = oy + 16 + seededHash(col, row, 4) * (TILE_PX - 22);
    ctx.strokeStyle = 'rgba(38, 62, 43, 0.36)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - 2, gy - 4, gx - 3.5, gy - 6.5);
    ctx.moveTo(gx + 2, gy + 0.5);
    ctx.quadraticCurveTo(gx + 3.5, gy - 4, gx + 5, gy - 6);
    ctx.stroke();
  }

  if (kind === 'tall_grass') {
    const tuftCount = 3;
    for (let t = 0; t < tuftCount; t++) {
      const tx = ox + 10 + seededHash(col, row, 10 + t) * (TILE_PX - 20);
      const ty = oy + 12 + seededHash(col, row, 20 + t) * (TILE_PX - 22);
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3 + seededHash(col, row, 30 + t);
        const lx = tx + Math.cos(angle) * 3.1;
        const ly = ty + Math.sin(angle) * 2.7;
        ctx.fillStyle = '#4B7751';
        ctx.strokeStyle = 'rgba(30, 50, 35, 0.45)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (kind === 'wildflower') {
    const palette = ['#F8F5E8', '#F4C2C7', '#FBE39C', '#E6EEF8'];
    const flowerCount = 4;
    for (let f = 0; f < flowerCount; f++) {
      const fx = ox + 9 + seededHash(col, row, 40 + f) * (TILE_PX - 18);
      const fy = oy + 10 + seededHash(col, row, 50 + f) * (TILE_PX - 18);
      ctx.strokeStyle = 'rgba(38, 62, 42, 0.52)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 4);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      ctx.fillStyle = palette[(col + row + f) % palette.length];
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 1.9, fy + Math.sin(a) * 1.9, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E2AF48';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSeamlessDungeonFloor(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  isMossy: boolean
) {
  const ox = col * TILE_PX;
  const oy = row * TILE_PX;
  const half = TILE_PX / 2;

  ctx.save();
  ctx.fillStyle = '#2B3338';
  ctx.fillRect(ox, oy, TILE_PX, TILE_PX);

  // World-aligned staggered Gongbi tomb slabs (no visible 56x56 grid seams!)
  const tones = ['#444F56', '#3E4950', '#4A555C', '#3B454C'];
  const drawSlab = (sx: number, sy: number, sw: number, sh: number, seed: number) => {
    ctx.fillStyle = tones[seed % tones.length];
    ctx.strokeStyle = '#1D2327';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(sx + 1, sy + 1, sw - 2, sh - 2, 2.5);
    ctx.fill();
    ctx.stroke();
  };

  if ((col + row) % 2 === 0) {
    drawSlab(ox, oy, half, half, col + row);
    drawSlab(ox + half, oy, half, TILE_PX, col * 3 + row);
    drawSlab(ox, oy + half, half, half, col + row * 5);
  } else {
    drawSlab(ox, oy, TILE_PX, half, col * 2 + row);
    drawSlab(ox, oy + half, half, half, col + row * 3);
    drawSlab(ox + half, oy + half, half, half, col * 7 + row);
  }

  if (isMossy) {
    const mx = ox + 12 + seededHash(col, row, 71) * (TILE_PX - 24);
    const my = oy + 12 + seededHash(col, row, 72) * (TILE_PX - 24);
    ctx.fillStyle = 'rgba(84, 122, 82, 0.56)';
    ctx.beginPath();
    ctx.ellipse(mx, my, 11, 5.5, seededHash(col, row, 73) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAutotiledPath(
  ctx: CanvasRenderingContext2D,
  ground: AtlasAssetId[][],
  col: number,
  row: number,
  kind: 'cobble' | 'dirt'
) {
  const ox = col * TILE_PX;
  const oy = row * TILE_PX;

  drawSeamlessMeadowTile(ctx, col, row, 'grass');

  const sameN = row === 0 || isPath(ground[row - 1][col]);
  const sameS = row === ROWS - 1 || isPath(ground[row + 1][col]);
  const sameW = col === 0 || isPath(ground[row][col - 1]);
  const sameE = col === COLS - 1 || isPath(ground[row][col + 1]);

  const inset = 7;
  const left = sameW ? 0 : inset;
  const right = sameE ? TILE_PX : TILE_PX - inset;
  const top = sameN ? 0 : inset;
  const bottom = sameS ? TILE_PX : TILE_PX - inset;
  const w = right - left;
  const h = bottom - top;
  const r = 7;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(
    ox + left - (sameW ? 0 : 1.5),
    oy + top - (sameN ? 0 : 1.5),
    w + (sameW ? 0 : 1.5) + (sameE ? 0 : 1.5),
    h + (sameN ? 0 : 1.5) + (sameS ? 0 : 1.5),
    [
      !sameN && !sameW ? r + 1 : 0,
      !sameN && !sameE ? r + 1 : 0,
      !sameS && !sameE ? r + 1 : 0,
      !sameS && !sameW ? r + 1 : 0,
    ]
  );
  ctx.fillStyle = kind === 'cobble' ? 'rgba(34, 42, 36, 0.34)' : 'rgba(64, 52, 32, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(ox + left, oy + top, w, h, [
    !sameN && !sameW ? r : 0,
    !sameN && !sameE ? r : 0,
    !sameS && !sameE ? r : 0,
    !sameS && !sameW ? r : 0,
  ]);
  ctx.clip();

  if (kind === 'cobble') {
    // Seamless world-aligned Gongbi limestone courtyard flagstones
    ctx.fillStyle = '#8F9285';
    ctx.fillRect(ox, oy, TILE_PX, TILE_PX);

    const half = TILE_PX / 2;
    const stonePalette = ['#B7B5A7', '#AEACA0', '#C1BFB2', '#A8A699'];
    const drawFlag = (sx: number, sy: number, sw: number, sh: number, idx: number) => {
      ctx.fillStyle = stonePalette[idx % stonePalette.length];
      ctx.strokeStyle = '#3E433E';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(sx + 1, sy + 1, sw - 2, sh - 2, 3.5);
      ctx.fill();
      ctx.stroke();

      // Subtle light mineral highlight along top-left edge
      ctx.strokeStyle = 'rgba(244, 242, 232, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 3);
      ctx.lineTo(sx + sw - 5, sy + 3);
      ctx.stroke();
    };

    if ((col + row) % 2 === 0) {
      drawFlag(ox, oy, half, half, col + row);
      drawFlag(ox + half, oy, half, TILE_PX, col * 3 + row + 1);
      drawFlag(ox, oy + half, half, half, col + row * 2 + 2);
    } else {
      drawFlag(ox, oy, TILE_PX, half, col + row + 3);
      drawFlag(ox, oy + half, half, half, col * 2 + row);
      drawFlag(ox + half, oy + half, half, half, col + row * 3 + 1);
    }
  } else {
    // Seamless Gongbi ochre mountain trail with subtle pebbles (zero horizontal seams!)
    ctx.fillStyle = '#C29F6C';
    ctx.fillRect(ox, oy, TILE_PX, TILE_PX);

    const h1 = seededHash(col, row, 81);
    const h2 = seededHash(col, row, 82);
    ctx.fillStyle = 'rgba(156, 118, 70, 0.22)';
    ctx.beginPath();
    ctx.ellipse(
      ox + 12 + h1 * (TILE_PX - 24),
      oy + 12 + h2 * (TILE_PX - 24),
      15,
      9,
      h1 * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Subtle trail pebbles
    ctx.fillStyle = 'rgba(98, 74, 44, 0.38)';
    for (let p = 0; p < 3; p++) {
      const px = ox + 10 + seededHash(col, row, 85 + p) * (TILE_PX - 20);
      const py = oy + 10 + seededHash(col, row, 90 + p) * (TILE_PX - 20);
      ctx.beginPath();
      ctx.arc(px, py, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft Gongbi ink contour only along outer edges bordering grass (zero internal tile seams)
    ctx.strokeStyle = 'rgba(72, 54, 34, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (!sameN) {
      ctx.moveTo(ox + left, oy + top + 0.7);
      ctx.lineTo(ox + right, oy + top + 0.7);
    }
    if (!sameS) {
      ctx.moveTo(ox + left, oy + bottom - 0.7);
      ctx.lineTo(ox + right, oy + bottom - 0.7);
    }
    if (!sameW) {
      ctx.moveTo(ox + left + 0.7, oy + top);
      ctx.lineTo(ox + left + 0.7, oy + bottom);
    }
    if (!sameE) {
      ctx.moveTo(ox + right - 0.7, oy + top);
      ctx.lineTo(ox + right - 0.7, oy + bottom);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawAutotiledWaterAndBridge(
  ctx: CanvasRenderingContext2D,
  ground: AtlasAssetId[][],
  atlas: TileAtlasMap,
  col: number,
  row: number,
  frame: number,
  tileId: AtlasAssetId
) {
  const ox = col * TILE_PX;
  const oy = row * TILE_PX;
  const isBridge = tileId === 'bridge_plank';

  const waterTex = atlas.water;
  if (waterTex) {
    ctx.drawImage(waterTex.canvas, ox, oy, TILE_PX, TILE_PX);
  } else {
    ctx.fillStyle = '#73AEA9';
    ctx.fillRect(ox, oy, TILE_PX, TILE_PX);
  }

  // Continuous Gongbi water ripples (seamless across adjacent river columns & rows)
  const drift = frame * 0.25;
  const phaseA = ((col * 29 + row * 19 + drift) % (TILE_PX * 2)) / (TILE_PX * 2);
  const waveX = ox + 8 + (Math.sin(phaseA * Math.PI * 2) * 0.5 + 0.5) * (TILE_PX - 26);
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 250, 247, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(waveX, oy + 16);
  ctx.quadraticCurveTo(waveX + 8, oy + 14, waveX + 16, oy + 16);
  ctx.moveTo(ox + TILE_PX - (waveX - ox) - 14, oy + 40);
  ctx.quadraticCurveTo(
    ox + TILE_PX - (waveX - ox) - 7,
    oy + 38,
    ox + TILE_PX - (waveX - ox),
    oy + 40
  );
  ctx.stroke();
  ctx.restore();

  if (tileId === 'lotus_pond' && atlas.lotus_blossom) {
    drawAtlasSpriteContain(ctx, atlas.lotus_blossom, ox, oy, TILE_PX, 0.08);
  }

  const waterN = row === 0 || WATER_LIKE.has(ground[row - 1][col]);
  const waterS = row === ROWS - 1 || WATER_LIKE.has(ground[row + 1][col]);
  const waterW = col === 0 || WATER_LIKE.has(ground[row][col - 1]);
  const waterE = col === COLS - 1 || WATER_LIKE.has(ground[row][col + 1]);

  // Gongbi ink-wash embankments along land edges (skip under bridge abutments)
  const drawBankEdge = (side: 'W' | 'E' | 'N' | 'S') => {
    ctx.save();
    if (side === 'W' || side === 'E') {
      const isWest = side === 'W';
      const dir = isWest ? 1 : -1;
      const edgeX = isWest ? ox : ox + TILE_PX;

      ctx.fillStyle = '#557A56';
      ctx.fillRect(isWest ? edgeX : edgeX - 5, oy, 5, TILE_PX);

      ctx.fillStyle = '#8F7552';
      ctx.fillRect(isWest ? edgeX + 4 : edgeX - 9, oy, 5, TILE_PX);

      ctx.strokeStyle = '#2A2F33';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(edgeX + dir * 4.5, oy);
      ctx.lineTo(edgeX + dir * 4.5, oy + TILE_PX);
      ctx.moveTo(edgeX + dir * 9, oy);
      ctx.lineTo(edgeX + dir * 9, oy + TILE_PX);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 248, 245, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(edgeX + dir * 11, oy + 2);
      ctx.lineTo(edgeX + dir * 11, oy + TILE_PX - 2);
      ctx.stroke();
    } else {
      const isNorth = side === 'N';
      const dir = isNorth ? 1 : -1;
      const edgeY = isNorth ? oy : oy + TILE_PX;

      ctx.fillStyle = '#557A56';
      ctx.fillRect(ox, isNorth ? edgeY : edgeY - 5, TILE_PX, 5);

      ctx.fillStyle = '#8F7552';
      ctx.fillRect(ox, isNorth ? edgeY + 4 : edgeY - 9, TILE_PX, 5);

      ctx.strokeStyle = '#2A2F33';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ox, edgeY + dir * 4.5);
      ctx.lineTo(ox + TILE_PX, edgeY + dir * 4.5);
      ctx.moveTo(ox, edgeY + dir * 9);
      ctx.lineTo(ox + TILE_PX, edgeY + dir * 9);
      ctx.stroke();
    }
    ctx.restore();
  };

  if (!waterW) drawBankEdge('W');
  if (!waterE) drawBankEdge('E');
  if (!waterN) drawBankEdge('N');
  if (!waterS) drawBankEdge('S');

  if (isBridge) {
    const bridgeW = col > 0 && ground[row][col - 1] === 'bridge_plank';
    const bridgeE = col < COLS - 1 && ground[row][col + 1] === 'bridge_plank';
    const bridgeN = row > 0 && ground[row - 1][col] === 'bridge_plank';
    const bridgeS = row < ROWS - 1 && ground[row + 1][col] === 'bridge_plank';

    const isVerticalBridge =
      (bridgeN || bridgeS) &&
      !(bridgeW || bridgeE) ||
      (waterW &&
        waterE &&
        (!waterN ||
          !waterS ||
          isPath(ground[Math.max(0, row - 1)][col]) ||
          isPath(ground[Math.min(ROWS - 1, row + 1)][col])));

    ctx.save();
    if (isVerticalBridge) {
      // Soft water shadow under vertical bridge
      ctx.fillStyle = 'rgba(14, 28, 32, 0.36)';
      ctx.fillRect(ox + 4, oy, TILE_PX - 6, TILE_PX);

      // Stone/wood approach apron at ends
      const plankLeft = ox + 8;
      const plankW = TILE_PX - 16;
      const plankColors = ['#BA7950', '#AE6D46', '#C28258', '#A86741'];
      const plankCount = 5;
      const plankH = TILE_PX / plankCount;
      for (let i = 0; i < plankCount; i++) {
        const py = oy + i * plankH;
        ctx.fillStyle = plankColors[(i + row) % plankColors.length];
        ctx.fillRect(plankLeft, py, plankW, plankH + 0.5);
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(plankLeft, py, plankW, 1.5);
      }

      // Continuous vertical lacquer side rails
      const drawVertRail = (rx: number) => {
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(rx, oy, 7, TILE_PX);
        ctx.fillStyle = '#9E563B';
        ctx.fillRect(rx + 1.5, oy, 4, TILE_PX);
        ctx.fillStyle = '#C97F5D';
        ctx.fillRect(rx + 1.5, oy, 1.5, TILE_PX);
      };
      drawVertRail(ox + 4);
      drawVertRail(ox + TILE_PX - 11);

      // End finial posts only at outer ends
      const drawPost = (px: number, py: number) => {
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(px - 1, py - 1, 10, 10);
        ctx.fillStyle = '#BA6E4D';
        ctx.fillRect(px + 1, py + 1, 6, 6);
        ctx.fillStyle = '#DFA27D';
        ctx.fillRect(px + 2, py + 2, 3, 2);
      };
      if (!bridgeN) {
        drawPost(ox + 3, oy + 1);
        drawPost(ox + TILE_PX - 11, oy + 1);
      }
      if (!bridgeS) {
        drawPost(ox + 3, oy + TILE_PX - 9);
        drawPost(ox + TILE_PX - 11, oy + TILE_PX - 9);
      }
    } else {
      // Horizontal Gongbi Timber Bridge (spans seamlessly across any number of columns)
      const deckTop = oy + 10;
      const deckH = TILE_PX - 20;

      // Drop shadow cast on celadon water below bridge
      ctx.fillStyle = 'rgba(14, 28, 32, 0.36)';
      ctx.fillRect(ox, deckTop + deckH + 2, TILE_PX, 7);

      // Seamless horizontal planks across tile boundaries
      const plankColors = ['#BA7950', '#B06E47', '#C28258', '#A96842'];
      const plankCount = 4;
      const plankH = deckH / plankCount;
      for (let i = 0; i < plankCount; i++) {
        const py = deckTop + i * plankH;
        ctx.fillStyle = plankColors[i % plankColors.length];
        ctx.fillRect(ox, py, TILE_PX, plankH + 0.5);

        // Ink wood seam
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(ox, py, TILE_PX, 1.5);

        // Subtle staggered vertical plank joint inside tile (never on center seam)
        const jointX = ox + ((i * 19 + col * 23) % (TILE_PX - 14)) + 7;
        ctx.fillStyle = 'rgba(43, 27, 21, 0.45)';
        ctx.fillRect(jointX, py + 1.5, 1.5, plankH - 1.5);
      }
      ctx.fillStyle = '#2B1B15';
      ctx.fillRect(ox, deckTop + deckH, TILE_PX, 1.5);

      // Continuous top & bottom lacquer handrails
      const drawHorizRail = (ry: number) => {
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(ox, ry, TILE_PX, 7);
        ctx.fillStyle = '#9E563B';
        ctx.fillRect(ox, ry + 1.5, TILE_PX, 4);
        ctx.fillStyle = '#CA825F';
        ctx.fillRect(ox, ry + 1.5, TILE_PX, 1.5);
      };
      drawHorizRail(deckTop - 5);
      drawHorizRail(deckTop + deckH - 2);

      // Stone & timber bank abutment sills + carved corner posts ONLY at outer ends
      const drawPost = (px: number, py: number) => {
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(px - 1, py - 1, 10, 10);
        ctx.fillStyle = '#BA6E4D';
        ctx.fillRect(px + 1, py + 1, 6, 6);
        ctx.fillStyle = '#E0A37E';
        ctx.fillRect(px + 2, py + 2, 3, 2);
      };

      if (!bridgeW) {
        ctx.fillStyle = '#6D6E68';
        ctx.fillRect(ox, deckTop - 1, 4, deckH + 2);
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(ox + 3, deckTop - 1, 1.5, deckH + 2);
        drawPost(ox + 2, deckTop - 7);
        drawPost(ox + 2, deckTop + deckH - 3);
      }
      if (!bridgeE) {
        ctx.fillStyle = '#6D6E68';
        ctx.fillRect(ox + TILE_PX - 4, deckTop - 1, 4, deckH + 2);
        ctx.fillStyle = '#2B1B15';
        ctx.fillRect(ox + TILE_PX - 4.5, deckTop - 1, 1.5, deckH + 2);
        drawPost(ox + TILE_PX - 10, deckTop - 7);
        drawPost(ox + TILE_PX - 10, deckTop + deckH - 3);
      }
    }
    ctx.restore();
  }
}

interface TilemapStudioProps {
  customBrushes: CustomTileBrush[];
  heroId: string;
  onChangeHeroId: (id: string) => void;
}

export const TilemapStudio: React.FC<TilemapStudioProps> = ({
  customBrushes,
  heroId,
  onChangeHeroId,
}) => {
  const [zoneFilter, setZoneFilter] = useState<'all' | 'forest' | 'dungeon'>('all');
  const [mapState, setMapState] = useState<MapState>(() => createForestPreset());
  const [activeBrush, setActiveBrush] = useState<string>('shrine');
  const [mode, setMode] = useState<'paint' | 'play' | 'erase_prop'>('play');
  const [sprintEnabled, setSprintEnabled] = useState<boolean>(false);
  const [isPainting, setIsPainting] = useState(false);
  const [heroPos, setHeroPos] = useState<{ x: number; y: number }>({ x: 7, y: 7 });
  const [facingRight, setFacingRight] = useState(true);
  const [atlas, setAtlas] = useState<TileAtlasMap | null>(null);
  const [heroBundle, setHeroBundle] = useState<CharacterSpriteBundle | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Use Arrow Keys / WASD to walk, hold Shift (or Qinggong Sprint) to dash, and press Space for Jian Strike.'
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number>(0);
  const customImageMapRef = useRef<Record<string, HTMLImageElement>>({});

  // Smooth continuous interpolation & animation refs
  const targetPosRef = useRef<{ x: number; y: number }>({ x: 7, y: 7 });
  const visualPosRef = useRef<{ x: number; y: number }>({ x: 7, y: 7 });
  const heroAnimRef = useRef<{ state: SpriteAnimState; startMs: number }>({
    state: 'idle',
    startMs: performance.now(),
  });
  const shiftHeldRef = useRef<boolean>(false);

  const motesRef = useRef<MapMote[]>(
    Array.from({ length: 24 }, () => ({
      x: Math.random() * COLS * TILE_PX,
      y: Math.random() * ROWS * TILE_PX,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      size: Math.random() > 0.5 ? 3 : 2,
    }))
  );

  const activeHeroChar: XianxiaCharacter = useMemo(() => getCharacterById(heroId), [heroId]);

  useEffect(() => {
    targetPosRef.current = heroPos;
  }, [heroPos]);

  useEffect(() => {
    loadGeneratedTileAtlas()
      .then((loaded) => setAtlas(loaded))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const sheetSrc = isPlayerProtagonist(activeHeroChar)
      ? activeHeroChar.actionSheetSrc
      : undefined;
    loadCharacterSpriteBundle(activeHeroChar.src, sheetSrc)
      .then((bundle) => {
        if (!cancelled) setHeroBundle(bundle);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeHeroChar]);

  useEffect(() => {
    customBrushes.forEach((b) => {
      if (!customImageMapRef.current[b.id]) {
        const img = new Image();
        img.src = b.dataUrl;
        customImageMapRef.current[b.id] = img;
      }
    });
    if (customBrushes.length > 0) {
      setActiveBrush(customBrushes[customBrushes.length - 1].id);
      setMode('paint');
    }
  }, [customBrushes]);

  const triggerMapSkillOrAttack = useCallback((kind: 'attack' | 'skill') => {
    heroAnimRef.current = { state: kind, startMs: performance.now() };
    if (kind === 'attack') {
      retroAudio.slash();
      setStatusMessage('Executed Jian Strike on the overworld map!');
    } else {
      retroAudio.azureSkill();
      setStatusMessage('Channeled Azure Sword Qi!');
    }
  }, []);

  // Main render loop with autotiling, grounded props, interpolated character movement & combat VFX
  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      frameRef.current += 1;
      const frame = frameRef.current;
      const canvas = canvasRef.current;

      // Update continuous character visual position toward target tile
      const vp = visualPosRef.current;
      const tp = targetPosRef.current;
      const dx = tp.x - vp.x;
      const dy = tp.y - vp.y;
      const dist = Math.hypot(dx, dy);
      const isSprinting = sprintEnabled || shiftHeldRef.current;
      const speed = isSprinting ? 0.24 : 0.14;

      if (dist > 0.02) {
        vp.x += (dx / dist) * Math.min(dist, speed);
        vp.y += (dy / dist) * Math.min(dist, speed);
        const moveState: SpriteAnimState = isSprinting ? 'run' : 'walk';
        if (
          heroAnimRef.current.state === 'idle' ||
          heroAnimRef.current.state === 'walk' ||
          heroAnimRef.current.state === 'run'
        ) {
          if (heroAnimRef.current.state !== moveState) {
            heroAnimRef.current = { state: moveState, startMs: now };
          }
        }
      } else {
        vp.x = tp.x;
        vp.y = tp.y;
        if (heroAnimRef.current.state === 'walk' || heroAnimRef.current.state === 'run') {
          heroAnimRef.current = { state: 'idle', startMs: now };
        } else if (
          (heroAnimRef.current.state === 'attack' || heroAnimRef.current.state === 'skill') &&
          now - heroAnimRef.current.startMs > 820
        ) {
          heroAnimRef.current = { state: 'idle', startMs: now };
        }
      }

      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.clearRect(0, 0, COLS * TILE_PX, ROWS * TILE_PX);

          // Pass 1: Seamless Autotiled Ground Layer
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const gId = mapState.ground[r][c];
              const ox = c * TILE_PX;
              const oy = r * TILE_PX;

              if (gId === 'grass' || gId === 'tall_grass' || gId === 'wildflower') {
                drawSeamlessMeadowTile(ctx, c, r, gId);
              } else if (gId === 'flagstone' || gId === 'moss_stone') {
                drawSeamlessDungeonFloor(ctx, c, r, gId === 'moss_stone');
              } else if (gId === 'cobble' || gId === 'dirt') {
                drawAutotiledPath(ctx, mapState.ground, c, r, gId);
              } else if (
                atlas &&
                (gId === 'water' || gId === 'bridge_plank' || gId === 'lotus_pond')
              ) {
                drawAutotiledWaterAndBridge(ctx, mapState.ground, atlas, c, r, frame, gId);
              } else {
                const groundSprite = atlas?.[gId];
                if (groundSprite) {
                  ctx.drawImage(groundSprite.canvas, ox, oy, TILE_PX, TILE_PX);
                } else {
                  ctx.fillStyle = '#6A946E';
                  ctx.fillRect(ox, oy, TILE_PX, TILE_PX);
                }
              }
            }
          }

          // Pass 2: Emissive Ground Glows (Braziers, Crystals, Jian Shrine, Lanterns, Bagua Seals)
          const pulse = 0.88 + Math.sin(frame * 0.08) * 0.12;
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const gMeta = ATLAS_META_MAP.get(mapState.ground[r][c]);
              const pId = mapState.props[r][c];
              const pMeta =
                pId && !pId.startsWith('custom-')
                  ? ATLAS_META_MAP.get(pId as AtlasAssetId)
                  : null;
              const glowSource = pMeta?.glowColor ? pMeta : gMeta?.glowColor ? gMeta : null;
              if (glowSource?.glowColor) {
                const cx = c * TILE_PX + TILE_PX * 0.5;
                const cy = r * TILE_PX + TILE_PX * 0.72;
                const rad = TILE_PX * (glowSource.glowRadius ?? 1.4) * pulse;
                const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
                grad.addColorStop(0, glowSource.glowColor);
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
              }
            }
          }

          // Subtle grid lines only in Paint / Erase Prop mode
          if (mode === 'paint' || mode === 'erase_prop') {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
            ctx.lineWidth = 1;
            for (let c = 1; c < COLS; c++) {
              ctx.beginPath();
              ctx.moveTo(c * TILE_PX + 0.5, 0);
              ctx.lineTo(c * TILE_PX + 0.5, ROWS * TILE_PX);
              ctx.stroke();
            }
            for (let r = 1; r < ROWS; r++) {
              ctx.beginPath();
              ctx.moveTo(0, r * TILE_PX + 0.5);
              ctx.lineTo(COLS * TILE_PX, r * TILE_PX + 0.5);
              ctx.stroke();
            }
          }

          // Pass 3: Continuous Y-Sorted Grounded Props + Animated Character
          const heroRowFloat = vp.y;
          let heroDrawn = false;

          const drawHero = () => {
            if (!heroBundle) return;
            const anchorX = vp.x * TILE_PX + TILE_PX * 0.5;
            const footY = vp.y * TILE_PX + TILE_PX * 0.88;
            drawAnimatedCharacter(ctx, heroBundle, {
              state: heroAnimRef.current.state,
              elapsedMs: now - heroAnimRef.current.startMs,
              anchorX,
              footY,
              targetHeight: TILE_PX * 1.44,
              facingRight,
            });
          };

          for (let r = 0; r < ROWS; r++) {
            if (!heroDrawn && heroRowFloat < r) {
              drawHero();
              heroDrawn = true;
            }

            for (let c = 0; c < COLS; c++) {
              const pId = mapState.props[r][c];
              if (pId) {
                const ox = c * TILE_PX;
                const oy = r * TILE_PX;

                if (pId.startsWith('custom-')) {
                  const customImg = customImageMapRef.current[pId];
                  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
                    const maxDim = TILE_PX - 4;
                    const scale = Math.min(maxDim / customImg.naturalWidth, maxDim / customImg.naturalHeight);
                    const dw = customImg.naturalWidth * scale;
                    const dh = customImg.naturalHeight * scale;
                    const dx = ox + (TILE_PX - dw) / 2;
                    const dy = oy + TILE_PX - dh - 2;
                    ctx.fillStyle = 'rgba(6, 10, 12, 0.45)';
                    ctx.beginPath();
                    ctx.ellipse(
                      ox + TILE_PX * 0.5,
                      oy + TILE_PX * 0.88,
                      TILE_PX * 0.42,
                      TILE_PX * 0.14,
                      0,
                      0,
                      Math.PI * 2
                    );
                    ctx.fill();
                    ctx.drawImage(customImg, dx, dy, dw, dh);
                  }
                } else {
                  const propEntry = atlas?.[pId as AtlasAssetId];
                  const meta = ATLAS_META_MAP.get(pId as AtlasAssetId);
                  if (propEntry) {
                    drawGroundedAtlasProp(ctx, propEntry, meta, ox, oy, TILE_PX);
                  }
                }
              }
            }

            if (!heroDrawn && Math.round(heroRowFloat) === r) {
              drawHero();
              heroDrawn = true;
            }
          }

          if (!heroDrawn) {
            drawHero();
          }

          // Pass 4: Atmospheric Spirit Qi Motes
          const isDungeon = mapState.ground.some((row) => row.includes('flagstone'));
          motesRef.current.forEach((m) => {
            m.x += m.vx;
            m.y += m.vy;
            if (m.x < 0) m.x = COLS * TILE_PX;
            if (m.x > COLS * TILE_PX) m.x = 0;
            if (m.y < 0) m.y = ROWS * TILE_PX;
            if (m.y > ROWS * TILE_PX) m.y = 0;

            const alpha = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(frame * 0.05 + m.phase));
            ctx.fillStyle = isDungeon
              ? `rgba(94, 234, 212, ${alpha})`
              : `rgba(253, 230, 138, ${alpha})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mapState, atlas, mode, facingRight, heroBundle, sprintEnabled]);

  const paintCell = useCallback(
    (col: number, row: number) => {
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

      if (mode === 'erase_prop') {
        setMapState((prev) => {
          if (prev.props[row][col] === null) return prev;
          retroAudio.paint();
          const nextProps = prev.props.map((r) => [...r]);
          nextProps[row][col] = null;
          return { ...prev, props: nextProps };
        });
        return;
      }

      if (activeBrush.startsWith('custom-')) {
        setMapState((prev) => {
          if (prev.props[row][col] === activeBrush) return prev;
          retroAudio.paint();
          const nextProps = prev.props.map((r) => [...r]);
          nextProps[row][col] = activeBrush;
          return { ...prev, props: nextProps };
        });
        return;
      }

      const meta = ATLAS_META_MAP.get(activeBrush as AtlasAssetId);
      if (!meta) return;

      setMapState((prev) => {
        if (meta.layer === 'ground') {
          if (prev.ground[row][col] === meta.id && (!meta.solid || prev.props[row][col] === null)) {
            return prev;
          }
          retroAudio.paint();
          const nextGround = prev.ground.map((r) => [...r]);
          nextGround[row][col] = meta.id;
          const nextProps = prev.props.map((r) => [...r]);
          if (meta.solid) {
            nextProps[row][col] = null;
          }
          return { ground: nextGround, props: nextProps };
        } else {
          if (prev.props[row][col] === meta.id) return prev;
          retroAudio.paint();
          const nextProps = prev.props.map((r) => [...r]);
          nextProps[row][col] = meta.id;
          return { ...prev, props: nextProps };
        }
      });
    },
    [activeBrush, mode]
  );

  const inspectCell = useCallback(
    (col: number, row: number) => {
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
      const pId = mapState.props[row][col];
      const gId = mapState.ground[row][col];
      const pMeta = pId && !pId.startsWith('custom-') ? ATLAS_META_MAP.get(pId as AtlasAssetId) : null;
      const gMeta = ATLAS_META_MAP.get(gId);

      if (pMeta?.interactiveText) {
        retroAudio.click();
        setStatusMessage(pMeta.interactiveText);
      } else if (gMeta?.interactiveText) {
        retroAudio.click();
        setStatusMessage(gMeta.interactiveText);
      } else if (pMeta) {
        setStatusMessage(`${pMeta.label} on ${gMeta?.label ?? 'ground'} (${col + 1}, ${row + 1})`);
      } else if (gMeta) {
        setStatusMessage(`${gMeta.label} (${col + 1}, ${row + 1})`);
      }
    },
    [mapState]
  );

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const col = Math.floor(((e.clientX - rect.left) * scaleX) / TILE_PX);
    const row = Math.floor(((e.clientY - rect.top) * scaleY) / TILE_PX);
    return { col, row };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCellFromPointer(e);
    if (!coords) return;
    if (mode === 'paint' || mode === 'erase_prop') {
      setIsPainting(true);
      paintCell(coords.col, coords.row);
    } else {
      inspectCell(coords.col, coords.row);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPainting || (mode !== 'paint' && mode !== 'erase_prop')) return;
    const coords = getCellFromPointer(e);
    if (!coords) return;
    paintCell(coords.col, coords.row);
  };

  const moveHero = useCallback(
    (dx: number, dy: number) => {
      if (dx > 0) setFacingRight(true);
      if (dx < 0) setFacingRight(false);

      setHeroPos((prev) => {
        const nx = prev.x + dx;
        const ny = prev.y + dy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return prev;

        const gId = mapState.ground[ny][nx];
        const pId = mapState.props[ny][nx];
        const gMeta = ATLAS_META_MAP.get(gId);
        const pMeta =
          pId && !pId.startsWith('custom-') ? ATLAS_META_MAP.get(pId as AtlasAssetId) : null;

        if (gMeta?.solid || pMeta?.solid) {
          const msg = pMeta?.interactiveText ?? gMeta?.interactiveText;
          if (msg) {
            retroAudio.click();
            setStatusMessage(msg);
          }
          return prev;
        }

        const stepMsg = pMeta?.interactiveText ?? gMeta?.interactiveText;
        if (stepMsg) setStatusMessage(stepMsg);
        return { x: nx, y: ny };
      });
    },
    [mapState]
  );

  useEffect(() => {
    if (mode !== 'play') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') shiftHeldRef.current = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') moveHero(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') moveHero(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveHero(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveHero(1, 0);
      if (e.key === ' ') triggerMapSkillOrAttack('attack');
      if (e.key === 'q' || e.key === 'Q') triggerMapSkillOrAttack('skill');
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') shiftHeldRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [mode, moveHero, triggerMapSkillOrAttack]);

  const filteredPalette = useMemo(() => {
    return ATLAS_PALETTE.filter((t) => {
      if (t.id === 'lotus_blossom') return false;
      if (zoneFilter === 'all') return true;
      return t.zone === zoneFilter || t.zone === 'shared';
    });
  }, [zoneFilter]);

  const handleExportMapJson = () => {
    retroAudio.click();
    const payload = {
      game: 'Azure Sword Chronicles',
      style: 'Xianxia Gongbi Ink-Wash',
      heroCharacter: activeHeroChar.id,
      dimensions: { cols: COLS, rows: ROWS, tileSizePx: TILE_PX },
      layers: {
        ground: mapState.ground,
        props: mapState.props,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, 'azure-sword-tilemap.json');
    URL.revokeObjectURL(url);
  };

  return (
    <section id="tilemap-studio" className="mx-auto max-w-[1280px] px-6 py-14 border-t border-white/8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-teal-400 mb-2">
            Interactive Xianxia Level Sandbox
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            2D Tilemap & Environment Composer
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Paint grounded Gongbi ink-wash terrain, bamboo groves, Daoist landmarks, and Bagua crypt
            tiles, then explore smoothly with walk, Qinggong sprint, and Jian strike animations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setMapState(createForestPreset());
              setHeroPos({ x: 7, y: 7 });
              visualPosRef.current = { x: 7, y: 7 };
              setStatusMessage('Loaded Spirit Bamboo Grove preset.');
            }}
            className="px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Bamboo Grove
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setMapState(createSectCourtyardPreset());
              setHeroPos({ x: 7, y: 8 });
              visualPosRef.current = { x: 7, y: 8 };
              setStatusMessage('Loaded Azure Sword Sect Courtyard preset.');
            }}
            className="px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sect Courtyard
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setMapState(createDungeonPreset());
              setHeroPos({ x: 7, y: 7 });
              visualPosRef.current = { x: 7, y: 7 };
              setStatusMessage('Loaded Ancient Cultivation Crypt preset.');
            }}
            className="px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Cultivation Crypt
          </button>
          <button
            type="button"
            onClick={handleExportMapJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-400 hover:bg-teal-300 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export Map JSON
          </button>
        </div>
      </div>

      {/* Quick Featured Cultivator & Player Switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#121A1E] border border-white/8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#EAE4D3] p-0.5 border border-white/15 shrink-0">
            <img
              src={activeHeroChar.src}
              alt={activeHeroChar.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-contain ink-render ${
                isPlayerProtagonist(activeHeroChar) ? 'mix-blend-multiply' : ''
              }`}
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-100">
              Active Character: {activeHeroChar.title}
            </p>
            <p className="text-[11px] text-slate-400">
              {activeHeroChar.id} · {activeHeroChar.gender} ·{' '}
              {isPlayerProtagonist(activeHeroChar) ? 'Player Protagonist' : activeHeroChar.ageTier}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FEATURED_HERO_IDS.map((id) => {
            const c = getCharacterById(id);
            const active = id === heroId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  retroAudio.click();
                  onChangeHeroId(id);
                }}
                title={`${c.title} (${c.gender})`}
                className={`h-9 w-9 rounded-lg p-0.5 border transition-colors cursor-pointer bg-[#EAE4D3] ${
                  active ? 'border-teal-400 ring-2 ring-teal-400/40' : 'border-white/15 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={c.src}
                  alt={c.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-contain ink-render ${
                    isPlayerProtagonist(c) ? 'mix-blend-multiply' : ''
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-[#121A1E] border border-white/8 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-slate-200">Xianxia Tile Brushes</span>
            <div className="flex items-center gap-1 bg-[#0B1012] p-1 rounded-md border border-white/8">
              {(['all', 'forest', 'dungeon'] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    setZoneFilter(z);
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    zoneFilter === z
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {z === 'all' ? 'All' : z === 'forest' ? 'Grove' : 'Crypt'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 max-h-[450px] overflow-y-auto pr-1">
            {filteredPalette.map((tile) => {
              const selected = activeBrush === tile.id && mode === 'paint';
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    setActiveBrush(tile.id);
                    setMode('paint');
                  }}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-400/15 border-teal-400/50 text-teal-200'
                      : 'bg-[#0D1316] border-white/6 text-slate-300 hover:border-white/20'
                  }`}
                >
                  <AtlasThumbnail sprite={atlas?.[tile.id]} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{tile.label}</p>
                    <p className="text-[10px] text-slate-500">
                      {tile.layer === 'prop' ? 'Prop' : tile.solid ? 'Wall / Water' : 'Ground'}
                    </p>
                  </div>
                </button>
              );
            })}

            {customBrushes.map((brush) => {
              const selected = activeBrush === brush.id && mode === 'paint';
              return (
                <button
                  key={brush.id}
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    setActiveBrush(brush.id);
                    setMode('paint');
                  }}
                  className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-400/15 border-teal-400/50 text-teal-200'
                      : 'bg-[#0D1316] border-white/6 text-slate-300 hover:border-white/20'
                  }`}
                >
                  <img
                    src={brush.dataUrl}
                    alt={brush.label}
                    className="h-8 w-8 rounded border border-white/10 ink-render shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{brush.label}</p>
                    <p className="text-[10px] text-teal-400">Sliced Brush</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                retroAudio.click();
                setMode(mode === 'erase_prop' ? 'paint' : 'erase_prop');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'erase_prop'
                  ? 'bg-amber-500/20 border-amber-400/40 text-amber-200 font-medium'
                  : 'bg-[#0D1316] hover:bg-slate-800 border-white/10 text-slate-300'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Erase Prop
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  const baseTile: AtlasAssetId =
                    zoneFilter === 'dungeon' ? 'flagstone' : 'grass';
                  setMapState({
                    ground: Array.from({ length: ROWS }, () =>
                      Array.from({ length: COLS }, () => baseTile)
                    ),
                    props: Array.from({ length: ROWS }, () =>
                      Array.from({ length: COLS }, () => null)
                    ),
                  });
                  setStatusMessage('Cleared tilemap canvas.');
                }}
                className="px-2.5 py-1.5 rounded-md bg-[#0D1316] hover:bg-slate-800 border border-white/10 text-xs text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear Map
              </button>
              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setHeroPos({ x: 7, y: 7 });
                  visualPosRef.current = { x: 7, y: 7 };
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0D1316] hover:bg-slate-800 border border-white/10 text-xs text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Hero
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-[#121A1E] border border-white/8 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/8 bg-[#0E1518]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 p-1 bg-[#0B1012] rounded-lg border border-white/8">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    setMode('paint');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'paint'
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Paintbrush className="h-3.5 w-3.5" />
                  Paint Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    setMode('play');
                    setStatusMessage(
                      'Use Arrow Keys / WASD to walk, Shift for Qinggong Sprint, Space for Jian Strike.'
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'play'
                      ? 'bg-emerald-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Footprints className="h-3.5 w-3.5" />
                  Playtest Walk
                </button>
              </div>

              {mode === 'play' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      setSprintEnabled((s) => !s);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sprintEnabled
                        ? 'bg-teal-400/20 border-teal-400/50 text-teal-200'
                        : 'bg-[#0B1012] border-white/10 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" />
                    {sprintEnabled ? 'Qinggong: On' : 'Qinggong Sprint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerMapSkillOrAttack('attack')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1012] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sword className="h-3.5 w-3.5" />
                    Jian Strike
                  </button>
                </>
              )}
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-400">
              16×10 Grid · Pos ({heroPos.x + 1}, {heroPos.y + 1})
            </span>
          </div>

          <div
            className="p-4 bg-[#0A0F12]"
            onPointerUp={() => setIsPainting(false)}
            onPointerLeave={() => setIsPainting(false)}
          >
            <canvas
              ref={canvasRef}
              width={COLS * TILE_PX}
              height={ROWS * TILE_PX}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              className="w-full h-auto block rounded-lg border border-white/10 ink-render cursor-crosshair touch-none"
            />
          </div>

          <div className="px-4 py-3 border-t border-white/8 bg-[#0E1518] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-300">{statusMessage}</p>

            {mode === 'play' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveHero(-1, 0)}
                  className="px-2.5 py-1 rounded bg-[#1A2429] hover:bg-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
                >
                  Left
                </button>
                <button
                  type="button"
                  onClick={() => moveHero(0, -1)}
                  className="px-2.5 py-1 rounded bg-[#1A2429] hover:bg-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
                >
                  Up
                </button>
                <button
                  type="button"
                  onClick={() => moveHero(0, 1)}
                  className="px-2.5 py-1 rounded bg-[#1A2429] hover:bg-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
                >
                  Down
                </button>
                <button
                  type="button"
                  onClick={() => moveHero(1, 0)}
                  className="px-2.5 py-1 rounded bg-[#1A2429] hover:bg-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
                >
                  Right
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const AtlasThumbnail: React.FC<{ sprite?: AtlasSpriteEntry }> = ({ sprite }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, 36, 36);
    if (sprite) {
      drawAtlasSpriteContain(ctx, sprite, 0, 0, 36, 0.04);
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, 36, 36);
    }
  }, [sprite]);

  return (
    <canvas
      ref={ref}
      width={36}
      height={36}
      className="h-8 w-8 rounded border border-white/10 bg-[#141D21] ink-render shrink-0"
    />
  );
};

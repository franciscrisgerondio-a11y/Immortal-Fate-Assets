import {
  PixelBuffer,
  createBuffer,
  enforceBinaryAlpha,
  inspectBuffer,
  quantizeBuffer,
} from './pixelCore';

import archedBridgeUrl from '../latest_assets/props/sect_and_shrine/arched_bridge.png';
import baguaSteleUrl from '../latest_assets/props/sect_and_shrine/bagua_stele.png';
import fountainUrl from '../latest_assets/props/sect_and_shrine/fountain.png';
import herbStallUrl from '../latest_assets/props/sect_and_shrine/herb_stall.png';
import incenseCenserUrl from '../latest_assets/props/sect_and_shrine/incense_censer.png';
import lanternTowerUrl from '../latest_assets/props/sect_and_shrine/lantern_tower.png';
import lotusSwordShrineUrl from '../latest_assets/props/sect_and_shrine/lotus_sword_shrine.png';
import noticeBoardUrl from '../latest_assets/props/sect_and_shrine/notice_board.png';
import riftGateUrl from '../latest_assets/props/sect_and_shrine/rift_gate.png';
import sectHallUrl from '../latest_assets/props/sect_and_shrine/sect_hall.png';
import stonePaifangUrl from '../latest_assets/props/sect_and_shrine/stone_paifang.png';
import waysideShrineUrl from '../latest_assets/props/sect_and_shrine/wayside_shrine.png';

export interface PropTileOffset {
  dx: number;
  dy: number;
}

export interface ConvertedPropResult {
  id: string;
  name: string;
  biome: string;
  sourcePath: string;
  width: number;
  height: number;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  anchorX: number;
  anchorY: number;
  footprintTiles: { width: number; height: number };
  blockedOffsets: PropTileOffset[];
  interactive: boolean;
  buffer: PixelBuffer;
  paletteHex: string[];
}

interface PropSpec {
  id: string;
  name: string;
  biome: string;
  sourcePath: string;
  assetUrl: string;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  anchorX: number;
  anchorY: number;
  footprintTiles: { width: number; height: number };
  blockedOffsets: PropTileOffset[];
  interactive: boolean;
}

const SOURCE_SHEET = 'assets/04_props_and_architecture/sect_settlement_landmarks.jpg';

const SECT_AND_SHRINE_PROP_SPECS: PropSpec[] = [
  {
    id: 'sect_hall',
    name: 'Sect Hall',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: sectHallUrl,
    frameWidth: 96,
    frameHeight: 80,
    frames: 1,
    fps: 0,
    anchorX: 48,
    anchorY: 80,
    footprintTiles: { width: 6, height: 3 },
    blockedOffsets: [
      { dx: -3, dy: -2 },
      { dx: -2, dy: -2 },
      { dx: -1, dy: -2 },
      { dx: 0, dy: -2 },
      { dx: 1, dy: -2 },
      { dx: 2, dy: -2 },
      { dx: -3, dy: -1 },
      { dx: -2, dy: -1 },
      { dx: -1, dy: -1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: 2, dy: -1 },
      { dx: -3, dy: 0 },
      { dx: -2, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: 2, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'stone_paifang',
    name: 'Stone Paifang Gate',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: stonePaifangUrl,
    frameWidth: 64,
    frameHeight: 64,
    frames: 1,
    fps: 0,
    anchorX: 32,
    anchorY: 64,
    footprintTiles: { width: 4, height: 1 },
    blockedOffsets: [
      { dx: -2, dy: 0 },
      { dx: 1, dy: 0 },
    ],
    interactive: false,
  },
  {
    id: 'lotus_sword_shrine',
    name: 'Lotus Sword Shrine',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: lotusSwordShrineUrl,
    frameWidth: 32,
    frameHeight: 48,
    frames: 1,
    fps: 0,
    anchorX: 16,
    anchorY: 48,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'rift_gate',
    name: 'Rift Gate (6-Frame Swirl)',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: riftGateUrl,
    frameWidth: 80,
    frameHeight: 80,
    frames: 6,
    fps: 6,
    anchorX: 40,
    anchorY: 80,
    footprintTiles: { width: 5, height: 1 },
    blockedOffsets: [
      { dx: -2, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: 2, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'bagua_stele',
    name: 'Bagua Stele',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: baguaSteleUrl,
    frameWidth: 32,
    frameHeight: 48,
    frames: 1,
    fps: 0,
    anchorX: 16,
    anchorY: 48,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'notice_board',
    name: 'Sect Notice Board',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: noticeBoardUrl,
    frameWidth: 32,
    frameHeight: 32,
    frames: 1,
    fps: 0,
    anchorX: 16,
    anchorY: 32,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'wayside_shrine',
    name: 'Wayside Shrine',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: waysideShrineUrl,
    frameWidth: 32,
    frameHeight: 32,
    frames: 1,
    fps: 0,
    anchorX: 16,
    anchorY: 32,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'lantern_tower',
    name: 'Lantern Tower (4-Frame Flame)',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: lanternTowerUrl,
    frameWidth: 32,
    frameHeight: 48,
    frames: 4,
    fps: 5,
    anchorX: 16,
    anchorY: 48,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: false,
  },
  {
    id: 'herb_stall',
    name: 'Apothecary Herb Stall',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: herbStallUrl,
    frameWidth: 48,
    frameHeight: 32,
    frames: 1,
    fps: 0,
    anchorX: 24,
    anchorY: 32,
    footprintTiles: { width: 3, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'arched_bridge',
    name: 'Cinnabar Arched Bridge',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: archedBridgeUrl,
    frameWidth: 48,
    frameHeight: 32,
    frames: 1,
    fps: 0,
    anchorX: 24,
    anchorY: 32,
    footprintTiles: { width: 3, height: 2 },
    blockedOffsets: [],
    interactive: false,
  },
  {
    id: 'fountain',
    name: 'Spirit Lotus Fountain (4-Frame)',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: fountainUrl,
    frameWidth: 32,
    frameHeight: 32,
    frames: 4,
    fps: 6,
    anchorX: 16,
    anchorY: 32,
    footprintTiles: { width: 2, height: 1 },
    blockedOffsets: [
      { dx: -1, dy: 0 },
      { dx: 0, dy: 0 },
    ],
    interactive: true,
  },
  {
    id: 'incense_censer',
    name: 'Incense Censer (4-Frame Smoke)',
    biome: 'sect_and_shrine',
    sourcePath: SOURCE_SHEET,
    assetUrl: incenseCenserUrl,
    frameWidth: 16,
    frameHeight: 32,
    frames: 4,
    fps: 4,
    anchorX: 8,
    anchorY: 32,
    footprintTiles: { width: 1, height: 1 },
    blockedOffsets: [{ dx: 0, dy: 0 }],
    interactive: true,
  },
];

async function decodePngAsset(
  url: string,
  expectedWidth: number,
  expectedHeight: number
): Promise<PixelBuffer> {
  if (typeof document === 'undefined') {
    return createBuffer(expectedWidth, expectedHeight);
  }
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to decode prop PNG: ${url}`));
    el.src = url;
  });

  const w = img.naturalWidth || expectedWidth;
  const h = img.naturalHeight || expectedHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return createBuffer(w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);

  const raw: PixelBuffer = {
    width: w,
    height: h,
    data: new Uint8ClampedArray(imgData.data),
  };
  return quantizeBuffer(enforceBinaryAlpha(raw), 32);
}

export async function convertSectAndShrineProps(): Promise<{
  props: ConvertedPropResult[];
}> {
  const props = await Promise.all(
    SECT_AND_SHRINE_PROP_SPECS.map(async (spec) => {
      const expectedW = spec.frameWidth * spec.frames;
      const expectedH = spec.frameHeight;
      const buffer = await decodePngAsset(spec.assetUrl, expectedW, expectedH);
      const info = inspectBuffer(buffer);
      return {
        id: spec.id,
        name: spec.name,
        biome: spec.biome,
        sourcePath: spec.sourcePath,
        width: buffer.width,
        height: buffer.height,
        frameWidth: spec.frameWidth,
        frameHeight: spec.frameHeight,
        frames: spec.frames,
        fps: spec.fps,
        anchorX: spec.anchorX,
        anchorY: spec.anchorY,
        footprintTiles: spec.footprintTiles,
        blockedOffsets: spec.blockedOffsets,
        interactive: spec.interactive,
        buffer,
        paletteHex: info.hexPalette,
      };
    })
  );

  return { props };
}

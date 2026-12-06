import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { PixelBuffer } from '../pipeline/pixelCore';
import {
  BIT_E,
  BIT_N,
  BIT_NE,
  BIT_NW,
  BIT_S,
  BIT_SE,
  BIT_SW,
  BIT_W,
  ConvertedTilesetResult,
  MASK_TO_BLOB_INDEX,
  normalizeBlobMask,
} from '../pipeline/tilesetConverter';
import {
  ConvertedCharacterResult,
  Direction,
} from '../pipeline/characterConverter';
import { ConvertedPropResult } from '../pipeline/propsConverter';

const MAP_W = 30;
const MAP_H = 17;
const VIEW_W = 480;
const VIEW_H = 270;

type TerrainLayer = 'ground' | 'path' | 'water' | 'deep_water' | 'cliff';

interface PlacedProp {
  propId: string;
  anchorTileX: number;
  anchorTileY: number;
}

interface NpcInstance {
  charId: string;
  label: string;
  tileX: number;
  tileY: number;
  dir: Direction;
}

function bufferToOffscreenCanvas(buf: PixelBuffer): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = buf.width;
  c.height = buf.height;
  const ctx = c.getContext('2d')!;
  const img = new ImageData(new Uint8ClampedArray(buf.data), buf.width, buf.height);
  ctx.putImageData(img, 0, 0);
  return c;
}

function buildPilotMap(): {
  grid: TerrainLayer[][];
  placedProps: PlacedProp[];
  npcs: NpcInstance[];
  spawn: { x: number; y: number };
} {
  const grid: TerrainLayer[][] = Array.from({ length: MAP_H }, () =>
    Array.from({ length: MAP_W }, () => 'ground' as TerrainLayer)
  );

  // Northern mountain snow-slate cliff ridge
  for (let x = 0; x < MAP_W; x++) {
    grid[0][x] = 'cliff';
    if (x < 9 || x > 20) grid[1][x] = 'cliff';
  }
  // West cliff overlook
  for (let y = 1; y <= 5; y++) {
    grid[y][0] = 'cliff';
    grid[y][1] = 'cliff';
  }

  // Main courtyard ice-slate plaza (center) + connecting roads (crossroads + L-turn + bridge path)
  for (let y = 5; y <= 9; y++) {
    for (let x = 11; x <= 18; x++) {
      grid[y][x] = 'path';
    }
  }
  // North approach to Sect Hall
  for (let y = 3; y <= 5; y++) {
    grid[y][14] = 'path';
    grid[y][15] = 'path';
  }
  // South road past Stone Paifang
  for (let y = 10; y < MAP_H; y++) {
    grid[y][14] = 'path';
    grid[y][15] = 'path';
  }
  // West road to Rift Gate + L-turn
  for (let x = 4; x <= 11; x++) {
    grid[7][x] = 'path';
    grid[8][x] = 'path';
  }
  for (let y = 8; y <= 13; y++) {
    grid[y][5] = 'path';
    grid[y][6] = 'path';
  }
  // East road spanning glacier stream across Arched Bridge
  for (let x = 18; x <= 27; x++) {
    grid[7][x] = 'path';
    grid[8][x] = 'path';
  }

  // Glacier water pond & stream on the right (x=21..24) + shoreline bend
  for (let y = 2; y <= 15; y++) {
    grid[y][22] = 'water';
    grid[y][23] = 'water';
  }
  for (let y = 10; y <= 14; y++) {
    for (let x = 21; x <= 27; x++) {
      grid[y][x] = 'water';
    }
  }
  // Deep water core inside pond
  for (let y = 11; y <= 13; y++) {
    for (let x = 23; x <= 25; x++) {
      grid[y][x] = 'deep_water';
    }
  }
  // Restore bridge crossing tiles at y=7..8 so player walks over the arched bridge!
  grid[7][22] = 'water';
  grid[7][23] = 'water';
  grid[8][22] = 'water';
  grid[8][23] = 'water';

  const placedProps: PlacedProp[] = [
    { propId: 'sect_hall', anchorTileX: 15, anchorTileY: 4 },
    { propId: 'stone_paifang', anchorTileX: 15, anchorTileY: 13 },
    { propId: 'rift_gate', anchorTileX: 6, anchorTileY: 5 },
    { propId: 'lantern_tower', anchorTileX: 11, anchorTileY: 5 },
    { propId: 'lantern_tower', anchorTileX: 19, anchorTileY: 5 },
    { propId: 'fountain', anchorTileX: 15, anchorTileY: 7 },
    { propId: 'incense_censer', anchorTileX: 13, anchorTileY: 5 },
    { propId: 'notice_board', anchorTileX: 18, anchorTileY: 10 },
    { propId: 'bagua_stele', anchorTileX: 10, anchorTileY: 10 },
    { propId: 'lotus_sword_shrine', anchorTileX: 27, anchorTileY: 5 },
    { propId: 'herb_stall', anchorTileX: 7, anchorTileY: 13 },
    { propId: 'wayside_shrine', anchorTileX: 28, anchorTileY: 13 },
    { propId: 'arched_bridge', anchorTileX: 23, anchorTileY: 8 },
  ];

  const npcs: NpcInstance[] = [
    { charId: 'sword_disciple_youth', label: 'Youth Disciple', tileX: 17, tileY: 11, dir: 'left' },
    { charId: 'sword_disciple_young_adult', label: 'Inner Disciple', tileX: 12, tileY: 7, dir: 'right' },
    { charId: 'sword_disciple_middle_aged', label: 'Martial Instructor', tileX: 16, tileY: 13, dir: 'down' },
    { charId: 'sword_disciple_elder', label: 'Pavilion Elder', tileX: 13, tileY: 4, dir: 'down' },
  ];

  return {
    grid,
    placedProps,
    npcs,
    spawn: { x: 14, y: 9 },
  };
}

interface Props {
  tileset: ConvertedTilesetResult;
  characters: ConvertedCharacterResult[];
  props: ConvertedPropResult[];
}

export function LiveOverworldPreview({ tileset, characters, props }: Props) {
  const tilePx = tileset.tileSize;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleMode, setScaleMode] = useState<'4x' | '2x' | 'fit'>('2x');
  const mapData = useMemo(() => buildPilotMap(), []);

  // Build lookup tables & collision grid
  const { propMap, charMap, blockedTiles, bridgeTiles } = useMemo(() => {
    const pMap = new Map<string, ConvertedPropResult>();
    props.forEach((p) => pMap.set(p.id, p));

    const cMap = new Map<string, ConvertedCharacterResult>();
    characters.forEach((c) => cMap.set(c.id, c));

    const blocked = new Set<string>();
    const bridge = new Set<string>();

    // Terrain collisions
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const cell = mapData.grid[y][x];
        if (cell === 'water' || cell === 'deep_water' || cell === 'cliff') {
          blocked.add(`${x},${y}`);
        }
      }
    }

    // Bridge makes water tiles underneath walkable
    for (const placed of mapData.placedProps) {
      const def = pMap.get(placed.propId);
      if (!def) continue;
      if (placed.propId === 'arched_bridge') {
        for (let dy = -1; dy <= 0; dy++) {
          for (let dx = -2; dx <= 1; dx++) {
            const tx = placed.anchorTileX + dx;
            const ty = placed.anchorTileY + dy;
            blocked.delete(`${tx},${ty}`);
            bridge.add(`${tx},${ty}`);
          }
        }
      } else {
        for (const off of def.blockedOffsets) {
          blocked.add(`${placed.anchorTileX + off.dx},${placed.anchorTileY + off.dy}`);
        }
      }
    }

    for (const npc of mapData.npcs) {
      blocked.add(`${npc.tileX},${npc.tileY}`);
    }

    return { propMap: pMap, charMap: cMap, blockedTiles: blocked, bridgeTiles: bridge };
  }, [mapData, props, characters]);

  // Player state in ref for 60fps crisp pixel loop without React re-render overhead
  const playerRef = useRef({
    tileX: mapData.spawn.x,
    tileY: mapData.spawn.y,
    pixelX: mapData.spawn.x * tilePx,
    pixelY: mapData.spawn.y * tilePx,
    targetX: mapData.spawn.x,
    targetY: mapData.spawn.y,
    moving: false,
    dir: 'down' as Direction,
    walkTimer: 0,
    stepToggle: 0,
  });

  // Sync pixel coordinates if user toggles between 16px and 32px tile grids
  useEffect(() => {
    const p = playerRef.current;
    p.moving = false;
    p.targetX = p.tileX;
    p.targetY = p.tileY;
    p.pixelX = p.tileX * tilePx;
    p.pixelY = p.tileY * tilePx;
  }, [tilePx]);

  const heldDirRef = useRef<Direction | null>(null);
  const [hudPos, setHudPos] = useState({ x: mapData.spawn.x, y: mapData.spawn.y, dir: 'down' as Direction });

  const tryStep = (dir: Direction) => {
    const p = playerRef.current;
    if (p.moving) return;
    p.dir = dir;
    const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    const nx = p.tileX + dx;
    const ny = p.tileY + dy;
    if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) {
      setHudPos({ x: p.tileX, y: p.tileY, dir });
      return;
    }
    if (blockedTiles.has(`${nx},${ny}`)) {
      setHudPos({ x: p.tileX, y: p.tileY, dir });
      return;
    }
    p.targetX = nx;
    p.targetY = ny;
    p.moving = true;
    p.stepToggle = p.stepToggle === 1 ? 3 : 1;
  };

  useEffect(() => {
    const keyToDir = (key: string): Direction | null => {
      if (key === 'ArrowUp' || key === 'w' || key === 'W') return 'up';
      if (key === 'ArrowDown' || key === 's' || key === 'S') return 'down';
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') return 'left';
      if (key === 'ArrowRight' || key === 'd' || key === 'D') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const d = keyToDir(e.key);
      if (!d) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      heldDirRef.current = d;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const d = keyToDir(e.key);
      if (d && heldDirRef.current === d) {
        heldDirRef.current = null;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const atlasCanvas = bufferToOffscreenCanvas(tileset.atlas);
    const propCanvases = new Map<string, HTMLCanvasElement>();
    props.forEach((p) => propCanvases.set(p.id, bufferToOffscreenCanvas(p.buffer)));
    const charCanvases = new Map<string, HTMLCanvasElement>();
    characters.forEach((c) => charCanvases.set(c.id, bufferToOffscreenCanvas(c.sheet)));

    let rafId = 0;
    let lastTime = performance.now();

    const getCellSame = (x: number, y: number, kind: TerrainLayer): boolean => {
      if (x < 0 || x >= MAP_W || y < 0 || y >= MAP_H) {
        return kind === 'cliff';
      }
      const c = mapData.grid[y][x];
      if (kind === 'water') return c === 'water' || c === 'deep_water';
      return c === kind;
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Update grid movement
      const p = playerRef.current;
      if (!p.moving && heldDirRef.current) {
        tryStep(heldDirRef.current);
      }
      if (p.moving) {
        const speedPx = tilePx * 4; // 4 tiles/sec Pokemon Gen 4/5 walking cadence
        const targetPxX = p.targetX * tilePx;
        const targetPxY = p.targetY * tilePx;
        const dx = targetPxX - p.pixelX;
        const dy = targetPxY - p.pixelY;
        const dist = Math.abs(dx) + Math.abs(dy);
        const step = speedPx * dt;
        if (step >= dist) {
          p.pixelX = targetPxX;
          p.pixelY = targetPxY;
          p.tileX = p.targetX;
          p.tileY = p.targetY;
          p.moving = false;
          setHudPos({ x: p.tileX, y: p.tileY, dir: p.dir });
        } else {
          p.pixelX += Math.sign(dx) * Math.min(Math.abs(dx), step);
          p.pixelY += Math.sign(dy) * Math.min(Math.abs(dy), step);
        }
      }

      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      const worldW = MAP_W * tilePx;
      const worldH = MAP_H * tilePx;
      const camX =
        worldW <= VIEW_W
          ? 0
          : Math.max(
              0,
              Math.min(worldW - VIEW_W, Math.round(p.pixelX + tilePx / 2 - VIEW_W / 2))
            );
      const camY =
        worldH <= VIEW_H
          ? 0
          : Math.max(
              0,
              Math.min(worldH - VIEW_H, Math.round(p.pixelY + tilePx / 2 - VIEW_H / 2))
            );

      ctx.save();
      ctx.translate(-camX, -camY);

      const waterFrame = Math.floor(now / 250) % 4;

      // 1. Draw tilePx terrain & 47-tile autotiles
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const cell = mapData.grid[y][x];
          let col = 0;
          let row = 0;

          if (cell === 'ground') {
            col = (x * 5 + y * 3) % 7 === 0 ? 1 : (x + y * 2) % 9 === 0 ? 2 : (x * 7 + y) % 13 === 0 ? 3 : 0;
            row = 0;
          } else if (cell === 'deep_water') {
            col = 4 + waterFrame;
            row = 1;
          } else {
            let mask = 0;
            if (getCellSame(x, y - 1, cell)) mask |= BIT_N;
            if (getCellSame(x + 1, y - 1, cell)) mask |= BIT_NE;
            if (getCellSame(x + 1, y, cell)) mask |= BIT_E;
            if (getCellSame(x + 1, y + 1, cell)) mask |= BIT_SE;
            if (getCellSame(x, y + 1, cell)) mask |= BIT_S;
            if (getCellSame(x - 1, y + 1, cell)) mask |= BIT_SW;
            if (getCellSame(x - 1, y, cell)) mask |= BIT_W;
            if (getCellSame(x - 1, y - 1, cell)) mask |= BIT_NW;
            const norm = normalizeBlobMask(mask);

            if (cell === 'water' && norm === 255) {
              col = waterFrame;
              row = 1;
            } else if (cell === 'path' && norm === 255) {
              col = (x + y) % 5 === 0 ? 5 : 4;
              row = 0;
            } else {
              const idx = MASK_TO_BLOB_INDEX.get(norm) ?? 46;
              const baseRow = cell === 'water' ? 2 : cell === 'path' ? 5 : 8;
              col = idx % 16;
              row = baseRow + Math.floor(idx / 16);
            }
          }

          ctx.drawImage(
            atlasCanvas,
            col * tilePx,
            row * tilePx,
            tilePx,
            tilePx,
            x * tilePx,
            y * tilePx,
            tilePx,
            tilePx
          );
        }
      }

      // Draw Arched Bridge flat deck before Y-sorted actors so player walks OVER bridge cleanly
      const bridgePlaced = mapData.placedProps.find((pp) => pp.propId === 'arched_bridge');
      if (bridgePlaced) {
        const bDef = propMap.get('arched_bridge');
        const bImg = propCanvases.get('arched_bridge');
        if (bDef && bImg) {
          const drawX = bridgePlaced.anchorTileX * tilePx + Math.floor(tilePx / 2) - bDef.anchorX;
          const drawY = (bridgePlaced.anchorTileY + 1) * tilePx - bDef.anchorY;
          ctx.drawImage(bImg, 0, 0, bDef.frameWidth, bDef.frameHeight, drawX, drawY, bDef.frameWidth, bDef.frameHeight);
        }
      }

      // 2. Collect Y-sorted renderables (Props + NPCs + Player)
      const renderables: Array<{ sortY: number; draw: () => void }> = [];

      for (const placed of mapData.placedProps) {
        if (placed.propId === 'arched_bridge') continue;
        const def = propMap.get(placed.propId);
        const img = propCanvases.get(placed.propId);
        if (!def || !img) continue;
        const frameIdx = def.frames > 1 ? Math.floor((now / 1000) * def.fps) % def.frames : 0;
        const anchorPxY = (placed.anchorTileY + 1) * tilePx;
        const drawX = placed.anchorTileX * tilePx + Math.floor(tilePx / 2) - def.anchorX;
        const drawY = anchorPxY - def.anchorY;
        renderables.push({
          sortY: anchorPxY - (placed.propId === 'stone_paifang' ? Math.floor(tilePx / 2) : 0),
          draw: () => {
            ctx.drawImage(
              img,
              frameIdx * def.frameWidth,
              0,
              def.frameWidth,
              def.frameHeight,
              drawX,
              drawY,
              def.frameWidth,
              def.frameHeight
            );
          },
        });
      }

      const dirRow: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };

      for (const npc of mapData.npcs) {
        const ch = charMap.get(npc.charId);
        const img = charCanvases.get(npc.charId);
        if (!ch || !img) continue;
        const fw = ch.frameWidth;
        const fh = ch.frameHeight;
        const charScale = fh > tilePx * 2 ? (tilePx * 2) / fh : 1;
        const drawW = Math.round(fw * charScale);
        const drawH = Math.round(fh * charScale);
        const anchorPxY = (npc.tileY + 1) * tilePx;
        const drawX = npc.tileX * tilePx + Math.floor((tilePx - drawW) / 2);
        const drawY = anchorPxY - drawH;
        const row = dirRow[npc.dir];
        renderables.push({
          sortY: anchorPxY,
          draw: () => {
            ctx.drawImage(img, 0, row * fh, fw, fh, drawX, drawY, drawW, drawH);
          },
        });
      }

      // Hero Jian Qingxuan
      const heroDef = charMap.get('jian_qingxuan');
      const heroImg = charCanvases.get('jian_qingxuan');
      if (heroDef && heroImg) {
        const fw = heroDef.frameWidth;
        const fh = heroDef.frameHeight;
        const charScale = fh > tilePx * 2 ? (tilePx * 2) / fh : 1;
        const drawW = Math.round(fw * charScale);
        const drawH = Math.round(fh * charScale);
        const anchorPxY = Math.round(p.pixelY) + tilePx;
        const drawX = Math.round(p.pixelX) + Math.floor((tilePx - drawW) / 2);
        const drawY = anchorPxY - drawH;
        const row = dirRow[p.dir];
        let col = 0;
        if (p.moving) {
          const frac = (Math.abs(p.targetX * tilePx - p.pixelX) + Math.abs(p.targetY * tilePx - p.pixelY)) / tilePx;
          col = frac > 0.25 && frac < 0.85 ? p.stepToggle : 0;
        }
        renderables.push({
          sortY: anchorPxY,
          draw: () => {
            ctx.drawImage(
              heroImg,
              col * fw,
              row * fh,
              fw,
              fh,
              drawX,
              drawY,
              drawW,
              drawH
            );
          },
        });
      }

      renderables.sort((a, b) => a.sortY - b.sortY);
      for (const r of renderables) r.draw();

      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [tileset, props, characters, mapData, propMap, charMap, blockedTiles, bridgeTiles, tilePx]);

  const handleReset = () => {
    playerRef.current = {
      tileX: mapData.spawn.x,
      tileY: mapData.spawn.y,
      pixelX: mapData.spawn.x * tilePx,
      pixelY: mapData.spawn.y * tilePx,
      targetX: mapData.spawn.x,
      targetY: mapData.spawn.y,
      moving: false,
      dir: 'down',
      walkTimer: 0,
      stepToggle: 0,
    };
    setHudPos({ x: mapData.spawn.x, y: mapData.spawn.y, dir: 'down' });
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#10171B] overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Live Overworld Verification · 480×270 Native Viewport
          </h3>
          <p className="text-xs text-slate-400">
            Use Arrow keys or WASD (4-direction grid, no diagonals) to walk Jian Qingxuan across Sword Jian tiles, bridge, and props.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/10 bg-[#0B1013] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScaleMode('4x')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                scaleMode === '4x' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              4× (1920×1080)
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('2x')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                scaleMode === '2x' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              2× (960×540)
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('fit')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                scaleMode === 'fit' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Fit Window
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#151F24] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="p-4 bg-[#090D10] overflow-auto">
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={VIEW_W}
            height={VIEW_H}
            tabIndex={0}
            style={{
              imageRendering: 'pixelated',
              width: scaleMode === '4x' ? '1920px' : scaleMode === '2x' ? '960px' : '100%',
              height: scaleMode === '4x' ? '1080px' : scaleMode === '2x' ? '540px' : 'auto',
              maxWidth: scaleMode === 'fit' ? '1200px' : 'none',
              aspectRatio: '480 / 270',
            }}
            className="border border-white/15 bg-[#0D1316] outline-none focus:ring-2 focus:ring-teal-400/60 shrink-0"
          />
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
          <span>Viewport: 480×270</span>
          <span>Tile Grid: {tilePx}×{tilePx}px</span>
          <span>Sprite: {characters[0]?.frameWidth ?? 256}×{characters[0]?.frameHeight ?? 256}px (5×5)</span>
          <span>Pos: ({hudPos.x}, {hudPos.y})</span>
          <span>Facing: {hudPos.dir}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => tryStep('left')}
            aria-label="Move Left"
            className="p-1.5 rounded border border-white/10 bg-[#151F24] hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => tryStep('up')}
            aria-label="Move Up"
            className="p-1.5 rounded border border-white/10 bg-[#151F24] hover:bg-slate-800 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => tryStep('down')}
            aria-label="Move Down"
            className="p-1.5 rounded border border-white/10 bg-[#151F24] hover:bg-slate-800 cursor-pointer"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => tryStep('right')}
            aria-label="Move Right"
            className="p-1.5 rounded border border-white/10 bg-[#151F24] hover:bg-slate-800 cursor-pointer"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

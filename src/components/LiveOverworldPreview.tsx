import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { PixelBuffer, downsampleSpriteSheet } from '../pipeline/pixelCore';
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
const BASE_VIEW_W = 480;
const BASE_VIEW_H = 270;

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

  for (let x = 0; x < MAP_W; x++) {
    grid[0][x] = 'cliff';
    if (x < 9 || x > 20) grid[1][x] = 'cliff';
  }
  for (let y = 1; y <= 5; y++) {
    grid[y][0] = 'cliff';
    grid[y][1] = 'cliff';
  }

  for (let y = 5; y <= 9; y++) {
    for (let x = 11; x <= 18; x++) {
      grid[y][x] = 'path';
    }
  }
  for (let y = 3; y <= 5; y++) {
    grid[y][14] = 'path';
    grid[y][15] = 'path';
  }
  for (let y = 10; y < MAP_H; y++) {
    grid[y][14] = 'path';
    grid[y][15] = 'path';
  }
  for (let x = 4; x <= 11; x++) {
    grid[7][x] = 'path';
    grid[8][x] = 'path';
  }
  for (let y = 8; y <= 13; y++) {
    grid[y][5] = 'path';
    grid[y][6] = 'path';
  }
  for (let x = 18; x <= 27; x++) {
    grid[7][x] = 'path';
    grid[8][x] = 'path';
  }

  for (let y = 2; y <= 15; y++) {
    grid[y][22] = 'water';
    grid[y][23] = 'water';
  }
  for (let y = 10; y <= 14; y++) {
    for (let x = 21; x <= 27; x++) {
      grid[y][x] = 'water';
    }
  }
  for (let y = 11; y <= 13; y++) {
    for (let x = 23; x <= 25; x++) {
      grid[y][x] = 'deep_water';
    }
  }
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
  const heroFrameH = characters[0]?.frameHeight ?? 32;
  // 8x native canvas resolution for 256x256 characters (16px*8 = 128px tile, 256px tall 1:1 native characters!)
  const worldScale = heroFrameH >= 200 ? (tilePx === 16 ? 8 : 4) : 1;
  const cellPx = tilePx * worldScale; // 128px in 256x256 HD mode
  const viewW = BASE_VIEW_W * worldScale; // 3840px in 256x256 HD mode
  const viewH = BASE_VIEW_H * worldScale; // 2160px in 256x256 HD mode

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleMode, setScaleMode] = useState<'fit' | 'native' | '2x'>('fit');
  const mapData = useMemo(() => buildPilotMap(), []);

  const { propMap, charMap, blockedTiles, bridgeTiles } = useMemo(() => {
    const pMap = new Map<string, ConvertedPropResult>();
    props.forEach((p) => pMap.set(p.id, p));

    const cMap = new Map<string, ConvertedCharacterResult>();
    characters.forEach((c) => cMap.set(c.id, c));

    const blocked = new Set<string>();
    const bridge = new Set<string>();

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const cell = mapData.grid[y][x];
        if (cell === 'water' || cell === 'deep_water' || cell === 'cliff') {
          blocked.add(`${x},${y}`);
        }
      }
    }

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

  const playerRef = useRef({
    tileX: mapData.spawn.x,
    tileY: mapData.spawn.y,
    pixelX: mapData.spawn.x * cellPx,
    pixelY: mapData.spawn.y * cellPx,
    targetX: mapData.spawn.x,
    targetY: mapData.spawn.y,
    moving: false,
    dir: 'down' as Direction,
    walkTimer: 0,
  });

  useEffect(() => {
    const p = playerRef.current;
    p.moving = false;
    p.targetX = p.tileX;
    p.targetY = p.tileY;
    p.pixelX = p.tileX * cellPx;
    p.pixelY = p.tileY * cellPx;
  }, [cellPx]);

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

    // Render characters at crisp high resolution (matching cellPx * 2 = 160px tall in 5x HD mode!)
    const charCanvases = new Map<
      string,
      { canvas: HTMLCanvasElement; fw: number; fh: number; drawW: number; drawH: number }
    >();
    const targetCharH = cellPx * 2;
    characters.forEach((c) => {
      const scale = c.frameHeight > targetCharH ? targetCharH / c.frameHeight : c.frameHeight < targetCharH ? targetCharH / c.frameHeight : 1;
      const drawW = Math.max(16, Math.round(c.frameWidth * scale));
      const drawH = Math.max(16, Math.round(c.frameHeight * scale));
      if (c.frameHeight > targetCharH) {
        const crispSheet = downsampleSpriteSheet(
          c.sheet,
          c.cols,
          c.rows,
          c.frameWidth,
          c.frameHeight,
          drawW,
          drawH
        );
        charCanvases.set(c.id, {
          canvas: bufferToOffscreenCanvas(crispSheet),
          fw: drawW,
          fh: drawH,
          drawW,
          drawH,
        });
      } else {
        // Exact 1:1 native pixels when c.frameHeight === targetCharH (160 === 160 in 5x HD mode!)
        charCanvases.set(c.id, {
          canvas: bufferToOffscreenCanvas(c.sheet),
          fw: c.frameWidth,
          fh: c.frameHeight,
          drawW,
          drawH,
        });
      }
    });

    const getCellSame = (x: number, y: number, kind: TerrainLayer): boolean => {
      if (x < 0 || x >= MAP_W || y < 0 || y >= MAP_H) {
        return kind === 'cliff';
      }
      const c = mapData.grid[y][x];
      if (kind === 'water') return c === 'water' || c === 'deep_water';
      return c === kind;
    };

    // Pre-cache static non-water terrain once for smooth 60fps even at 2400x1350
    const staticTerrainCanvas = document.createElement('canvas');
    staticTerrainCanvas.width = MAP_W * cellPx;
    staticTerrainCanvas.height = MAP_H * cellPx;
    const stCtx = staticTerrainCanvas.getContext('2d')!;
    stCtx.imageSmoothingEnabled = false;

    const waterCells: Array<{ x: number; y: number; kind: 'water' | 'deep_water'; isBlob: boolean; col: number; row: number }> = [];

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const cell = mapData.grid[y][x];
        if (cell === 'deep_water') {
          waterCells.push({ x, y, kind: 'deep_water', isBlob: false, col: 4, row: 1 });
          continue;
        }
        let col = 0;
        let row = 0;
        if (cell === 'ground') {
          col = (x * 5 + y * 3) % 7 === 0 ? 1 : (x + y * 2) % 9 === 0 ? 2 : (x * 7 + y) % 13 === 0 ? 3 : 0;
          row = 0;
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
            waterCells.push({ x, y, kind: 'water', isBlob: false, col: 0, row: 1 });
            continue;
          } else if (cell === 'water') {
            const idx = MASK_TO_BLOB_INDEX.get(norm) ?? 46;
            col = idx % 16;
            row = 2 + Math.floor(idx / 16);
          } else if (cell === 'path' && norm === 255) {
            col = (x + y) % 5 === 0 ? 5 : 4;
            row = 0;
          } else {
            const idx = MASK_TO_BLOB_INDEX.get(norm) ?? 46;
            const baseRow = cell === 'path' ? 5 : 8;
            col = idx % 16;
            row = baseRow + Math.floor(idx / 16);
          }
        }
        stCtx.drawImage(
          atlasCanvas,
          col * tilePx,
          row * tilePx,
          tilePx,
          tilePx,
          x * cellPx,
          y * cellPx,
          cellPx,
          cellPx
        );
      }
    }

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const p = playerRef.current;
      if (!p.moving && heldDirRef.current) {
        tryStep(heldDirRef.current);
      }
      if (p.moving || heldDirRef.current) {
        p.walkTimer += dt;
      } else {
        p.walkTimer = 0;
      }
      if (p.moving) {
        const speedPx = cellPx * 4;
        const targetPxX = p.targetX * cellPx;
        const targetPxY = p.targetY * cellPx;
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

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, viewW, viewH);

      const worldW = MAP_W * cellPx;
      const worldH = MAP_H * cellPx;
      const camX =
        worldW <= viewW
          ? 0
          : Math.max(0, Math.min(worldW - viewW, Math.round(p.pixelX + cellPx / 2 - viewW / 2)));
      const camY =
        worldH <= viewH
          ? 0
          : Math.max(0, Math.min(worldH - viewH, Math.round(p.pixelY + cellPx / 2 - viewH / 2)));

      ctx.save();
      ctx.translate(-camX, -camY);

      // 1. Blit pre-cached terrain + animated water tiles
      ctx.drawImage(staticTerrainCanvas, 0, 0);
      const waterFrame = Math.floor(now / 250) % 4;
      for (const wc of waterCells) {
        const col = wc.kind === 'deep_water' ? 4 + waterFrame : waterFrame;
        ctx.drawImage(
          atlasCanvas,
          col * tilePx,
          wc.row * tilePx,
          tilePx,
          tilePx,
          wc.x * cellPx,
          wc.y * cellPx,
          cellPx,
          cellPx
        );
      }

      // Draw Arched Bridge flat deck before Y-sorted actors so player walks OVER bridge cleanly
      const bridgePlaced = mapData.placedProps.find((pp) => pp.propId === 'arched_bridge');
      if (bridgePlaced) {
        const bDef = propMap.get('arched_bridge');
        const bImg = propCanvases.get('arched_bridge');
        if (bDef && bImg) {
          const drawX = bridgePlaced.anchorTileX * cellPx + Math.floor(cellPx / 2) - bDef.anchorX * worldScale;
          const drawY = (bridgePlaced.anchorTileY + 1) * cellPx - bDef.anchorY * worldScale;
          ctx.drawImage(
            bImg,
            0,
            0,
            bDef.frameWidth,
            bDef.frameHeight,
            drawX,
            drawY,
            bDef.frameWidth * worldScale,
            bDef.frameHeight * worldScale
          );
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
        const anchorPxY = (placed.anchorTileY + 1) * cellPx;
        const drawX = placed.anchorTileX * cellPx + Math.floor(cellPx / 2) - def.anchorX * worldScale;
        const drawY = anchorPxY - def.anchorY * worldScale;
        renderables.push({
          sortY: anchorPxY - (placed.propId === 'stone_paifang' ? Math.floor(cellPx / 2) : 0),
          draw: () => {
            ctx.drawImage(
              img,
              frameIdx * def.frameWidth,
              0,
              def.frameWidth,
              def.frameHeight,
              drawX,
              drawY,
              def.frameWidth * worldScale,
              def.frameHeight * worldScale
            );
          },
        });
      }

      const dirRow: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };

      for (const npc of mapData.npcs) {
        const ch = charMap.get(npc.charId);
        const sprite = charCanvases.get(npc.charId);
        if (!ch || !sprite) continue;
        const anchorPxY = (npc.tileY + 1) * cellPx;
        const drawX = npc.tileX * cellPx + Math.floor((cellPx - sprite.drawW) / 2);
        const drawY = anchorPxY - sprite.drawH;
        const row = dirRow[npc.dir];
        renderables.push({
          sortY: anchorPxY,
          draw: () => {
            ctx.drawImage(
              sprite.canvas,
              0,
              row * sprite.fh,
              sprite.fw,
              sprite.fh,
              drawX,
              drawY,
              sprite.drawW,
              sprite.drawH
            );
          },
        });
      }

      // Hero Jian Qingxuan
      const heroDef = charMap.get('jian_qingxuan');
      const heroSprite = charCanvases.get('jian_qingxuan');
      if (heroDef && heroSprite) {
        const anchorPxY = Math.round(p.pixelY) + cellPx;
        const drawX = Math.round(p.pixelX) + Math.floor((cellPx - heroSprite.drawW) / 2);
        const drawY = anchorPxY - heroSprite.drawH;
        const row = dirRow[p.dir];
        const walkFramesCount = Math.max(1, heroDef.cols - 1);
        const col =
          p.moving || heldDirRef.current
            ? 1 + (Math.floor(p.walkTimer * 10) % walkFramesCount)
            : 0;
        renderables.push({
          sortY: anchorPxY,
          draw: () => {
            ctx.drawImage(
              heroSprite.canvas,
              col * heroSprite.fw,
              row * heroSprite.fh,
              heroSprite.fw,
              heroSprite.fh,
              drawX,
              drawY,
              heroSprite.drawW,
              heroSprite.drawH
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
  }, [tileset, props, characters, mapData, propMap, charMap, blockedTiles, bridgeTiles, tilePx, worldScale, cellPx, viewW, viewH]);

  const handleReset = () => {
    playerRef.current = {
      tileX: mapData.spawn.x,
      tileY: mapData.spawn.y,
      pixelX: mapData.spawn.x * cellPx,
      pixelY: mapData.spawn.y * cellPx,
      targetX: mapData.spawn.x,
      targetY: mapData.spawn.y,
      moving: false,
      dir: 'down',
      walkTimer: 0,
    };
    setHudPos({ x: mapData.spawn.x, y: mapData.spawn.y, dir: 'down' });
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#10171B] overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Live Overworld Verification · {viewW}×{viewH} ({worldScale}× HD Viewport)
          </h3>
          <p className="text-xs text-slate-400">
            Use Arrow keys or WASD (4-direction grid) to walk Jian Qingxuan with 8-frame human gait at {characters[0]?.frameWidth ?? 160}×{characters[0]?.frameHeight ?? 160}px native detail.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/10 bg-[#0B1013] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScaleMode('fit')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                scaleMode === 'fit' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Fit Window
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('native')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                scaleMode === 'native' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              1× ({viewW}×{viewH})
            </button>
            {worldScale === 1 && (
              <button
                type="button"
                onClick={() => setScaleMode('2x')}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  scaleMode === '2x' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                2× (960×540)
              </button>
            )}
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
            width={viewW}
            height={viewH}
            tabIndex={0}
            style={{
              imageRendering: 'pixelated',
              width:
                scaleMode === 'native'
                  ? `${viewW}px`
                  : scaleMode === '2x'
                    ? `${viewW * 2}px`
                    : '100%',
              height:
                scaleMode === 'native'
                  ? `${viewH}px`
                  : scaleMode === '2x'
                    ? `${viewH * 2}px`
                    : 'auto',
              maxWidth: scaleMode === 'fit' ? '1280px' : 'none',
              aspectRatio: `${viewW} / ${viewH}`,
            }}
            className="border border-white/15 bg-[#0D1316] outline-none focus:ring-2 focus:ring-teal-400/60 shrink-0"
          />
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
          <span>Viewport: {viewW}×{viewH} ({worldScale}×)</span>
          <span>Cell Grid: {cellPx}×{cellPx}px</span>
          <span>Sprite: {characters[0]?.frameWidth ?? 160}×{characters[0]?.frameHeight ?? 160}px ({characters[0]?.cols ?? 8}×{characters[0]?.rows ?? 4})</span>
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

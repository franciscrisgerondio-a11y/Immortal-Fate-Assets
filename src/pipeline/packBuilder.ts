import { CHAR_COLS, CHAR_ROWS } from './characterConverter';
import { bytesToBase64, encodePngBytes, utf8ToBase64 } from './pixelCore';
import { PilotBundleData, ValidationReport } from './validator';

export interface PackFileEntry {
  path: string;
  base64: string;
  kind: 'png' | 'tres' | 'json' | 'txt';
  byteLength: number;
}

export function buildReadmeTxt(bundle?: PilotBundleData): string {
  const tsSize = bundle?.tileset.tileSize ?? 32;
  const cw = bundle?.characters[0]?.frameWidth ?? 256;
  const ch = bundle?.characters[0]?.frameHeight ?? 256;
  const sheetW = cw * CHAR_COLS;
  const sheetH = ch * CHAR_ROWS;
  const overworldScale = ch > tsSize * 2 ? Number(((tsSize * 2) / ch).toFixed(4)) : 1;
  const rift = bundle?.props.find((p) => p.id === 'rift_gate');
  const atlasW = bundle?.tileset.atlas.width ?? tsSize * 16;
  const atlasH = bundle?.tileset.atlas.height ?? tsSize * 11;

  return `TIANXU — GODOT 4.3+ PIXEL ART PILOT PACK
=========================================

Scope in this Pilot Pack:
- Hero: jian_qingxuan (${sheetW}x${sheetH} SpriteFrames, ${CHAR_COLS}x${CHAR_ROWS} of ${cw}x${ch})
- NPCs: sword_disciple_youth, sword_disciple_young_adult, sword_disciple_middle_aged, sword_disciple_elder
- Tileset: sword_jian_atlas.png (${atlasW}x${atlasH}, ${tsSize}x${tsSize} tiles, 3x47 blob autotiles, 4-frame animated water)
- Props: sect_and_shrine (${bundle?.props.length ?? 12} props in 16px multiples, including ${rift?.frameWidth ?? 160}x${rift?.frameHeight ?? 160} x 6-frame rift_gate)
- Originals: Untouched source artwork preserved under godot_pack/originals/

1. GODOT 4.3+ PROJECT SETTINGS
-----------------------------------------
Open Project -> Project Settings -> Display -> Window:
- Size -> Viewport Width:  480
- Size -> Viewport Height: 270
- Stretch -> Mode:         viewport
- Stretch -> Aspect:       keep
- Stretch -> Scale Mode:   integer

Open Project -> Project Settings -> Rendering -> Textures:
- Canvas Textures -> Default Texture Filter: Nearest

Open Project -> Project Settings -> Rendering -> 2D:
- Snap -> Snap 2D Transforms to Pixel: ON
- Snap -> Snap 2D Vertices to Pixel:   ON

2. DEFAULT PNG IMPORT SETTINGS (Recommended)
-----------------------------------------
In the Import dock for all converted PNG files (characters/, tilesets/, props/):
- Compress -> Mode:         Lossless
- Mipmaps -> Generate:      OFF
- Process -> Fix Alpha Border: OFF (alpha is already strict 0/255)
Click "Set as Default for 'Texture2D'" then Reimport.

3. HOW TO USE IN GODOT 4.3+
-----------------------------------------
- Characters: Add an AnimatedSprite2D node and assign
  res://assets/characters/<name>/<name>.tres to Sprite Frames.
  Animations included: idle_down/left/right/up, walk_down/left/right/up (8 fps, looping),
  ready_down/left/right/up (col 4), and action (row 4, frames 0..4, 8 fps).
  Set Offset -> Centered: ON, Offset: Vector2(0, -${Math.floor(ch / 2)})${overworldScale !== 1 ? `, Scale: Vector2(${overworldScale}, ${overworldScale})` : ''} so the y=${ch - 1} foot row
  aligns directly onto your ${tsSize}x${tsSize} tile center!

- Tileset: Add a TileMapLayer node and assign
  res://assets/tilesets/sword_jian/sword_jian.tres to Tile Set.
  Terrain Set 0 includes 4 terrains (ground, water, path, cliff) with
  full 47-tile 3x3 Minimal blob peering bits + 4-frame animated water
  + Physics Layer 0 collision + Custom Data layers:
  walkable (bool), water_depth (int), ledge_dir (String),
  footstep (String), encounter (String).

- Props: Place Sprite2D (or AnimatedSprite2D for rift_gate, lantern_tower,
  fountain, incense_censer) using the bottom-center anchor and tile footprints
  listed in godot_pack/manifest.json.
`;
}

export function buildValidationReportTxt(report: ValidationReport): string {
  const lines: string[] = [];
  lines.push('TIANXU GODOT PILOT PACK — VALIDATION REPORT');
  lines.push(`Timestamp: ${report.timestamp}`);
  lines.push(`Auto-Fix Passes Used: ${report.attemptsUsed}/3`);
  lines.push(`Overall Status: ${report.allPassed ? 'ALL CHECKS PASSED' : 'ISSUES FOUND'}`);
  lines.push('');
  for (const c of report.checks) {
    lines.push(`[${c.status}] ${c.id}. ${c.title}`);
    lines.push(`    ${c.summary}`);
    for (const d of c.details) {
      lines.push(`      - ${d}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function buildGodotPackFiles(
  bundle: PilotBundleData,
  report: ValidationReport
): PackFileEntry[] {
  const files: PackFileEntry[] = [];

  const addBinary = (path: string, bytes: Uint8Array, kind: PackFileEntry['kind']) => {
    files.push({
      path,
      base64: bytesToBase64(bytes),
      kind,
      byteLength: bytes.length,
    });
  };

  const addText = (path: string, content: string, kind: 'tres' | 'json' | 'txt') => {
    const bytes = new TextEncoder().encode(content);
    files.push({
      path,
      base64: utf8ToBase64(content),
      kind,
      byteLength: bytes.length,
    });
  };

  // 1. Characters (.png + .tres)
  for (const ch of bundle.characters) {
    addBinary(
      `godot_pack/assets/characters/${ch.id}/${ch.id}.png`,
      encodePngBytes(ch.sheet),
      'png'
    );
    addText(
      `godot_pack/assets/characters/${ch.id}/${ch.id}.tres`,
      ch.tresContent,
      'tres'
    );
  }

  // 2. Tileset (.png + .tres + 5x5 verification PNGs)
  addBinary(
    'godot_pack/assets/tilesets/sword_jian/sword_jian_atlas.png',
    encodePngBytes(bundle.tileset.atlas),
    'png'
  );
  addText(
    'godot_pack/assets/tilesets/sword_jian/sword_jian.tres',
    bundle.tileset.tresContent,
    'tres'
  );
  for (const seam of bundle.tileset.seamTests) {
    addBinary(
      `godot_pack/assets/tilesets/sword_jian/seam_tests/${seam.id}_5x5.png`,
      encodePngBytes(seam.test5x5),
      'png'
    );
  }

  // 3. Props (.png)
  for (const pr of bundle.props) {
    addBinary(
      `godot_pack/assets/props/${pr.biome}/${pr.id}.png`,
      encodePngBytes(pr.buffer),
      'png'
    );
  }

  // 4. manifest.json
  const manifest = {
    packName: 'Tianxu Godot 4.3+ Pixel Art Pilot Pack',
    godotMinVersion: '4.3',
    scope: 'pilot_batch_1',
    viewport: {
      width: 480,
      height: 270,
      tileSize: bundle.tileset.tileSize,
      movement: '4-direction grid (no diagonals)',
      stretchMode: 'viewport',
      stretchScale: 'integer',
    },
    pendingNextBatch: {
      remainingSchoolTilesets: 11,
      remainingPropsAndCharacters: 'Awaiting user approval after Pilot review',
    },
    tilesets: [
      {
        id: bundle.tileset.id,
        biome: bundle.tileset.biome,
        atlasPath: 'assets/tilesets/sword_jian/sword_jian_atlas.png',
        tresPath: 'assets/tilesets/sword_jian/sword_jian.tres',
        sourceOriginal: bundle.tileset.sourcePath,
        dimensions: {
          width: bundle.tileset.atlas.width,
          height: bundle.tileset.atlas.height,
        },
        tileSize: bundle.tileset.tileSize,
        margins: 0,
        spacing: 0,
        paletteCount: bundle.tileset.paletteHex.length,
        palette: bundle.tileset.paletteHex,
        customDataLayers: [
          { name: 'walkable', type: 'bool' },
          { name: 'water_depth', type: 'int' },
          { name: 'ledge_dir', type: 'String' },
          { name: 'footstep', type: 'String' },
          { name: 'encounter', type: 'String' },
        ],
        namedTiles: bundle.tileset.namedTiles,
        animatedTiles: {
          shallow_water: { col: 0, row: 1, frames: 4, fps: 4 },
          deep_water: { col: 4, row: 1, frames: 4, fps: 4 },
        },
        autotiles: {
          ground_to_water: { count: 47, startRow: 2, bitmaskMode: '3x3 Minimal' },
          ground_to_path: { count: 47, startRow: 5, bitmaskMode: '3x3 Minimal' },
          ground_to_cliff: { count: 47, startRow: 8, bitmaskMode: '3x3 Minimal' },
        },
      },
    ],
    characters: bundle.characters.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      sheetPath: `assets/characters/${c.id}/${c.id}.png`,
      tresPath: `assets/characters/${c.id}/${c.id}.tres`,
      sourceOriginal: c.sourcePath,
      detailMode: c.detailMode,
      grid: { cols: c.cols, rows: c.rows },
      sheetDimensions: { width: c.sheet.width, height: c.sheet.height },
      frameDimensions: { width: c.frameWidth, height: c.frameHeight },
      recommendedOverworldScale:
        c.frameHeight > bundle.tileset.tileSize * 2
          ? Number(((bundle.tileset.tileSize * 2) / c.frameHeight).toFixed(4))
          : 1,
      rows: ['down', 'left', 'right', 'up', 'action'],
      columns: ['stand', 'left_foot_forward', 'stand', 'right_foot_forward', 'ready'],
      animations: {
        idle: { fps: 5, frames: [0] },
        walk: { fps: 8, frames: [0, 1, 2, 3], loop: true },
        ready: { fps: 6, frames: [4], loop: false },
        action: { row: 4, fps: 8, frames: [0, 1, 2, 3, 4], loop: false },
      },
      anchorBottomCenter: { x: Math.floor(c.frameWidth / 2), y: c.frameHeight },
      paletteCount: c.paletteHex.length,
      palette: c.paletteHex,
    })),
    props: bundle.props.map((p) => ({
      id: p.id,
      name: p.name,
      biome: p.biome,
      pngPath: `assets/props/${p.biome}/${p.id}.png`,
      sourceOriginal: p.sourcePath,
      pngDimensions: { width: p.width, height: p.height },
      frameDimensions: { width: p.frameWidth, height: p.frameHeight },
      frames: p.frames,
      fps: p.fps,
      anchorBottomCenter: { x: p.anchorX, y: p.anchorY },
      collisionFootprintTiles: p.footprintTiles,
      blockedTileOffsetsFromAnchor: p.blockedOffsets,
      interactive: p.interactive,
      paletteCount: p.paletteHex.length,
    })),
  };

  addText('godot_pack/manifest.json', JSON.stringify(manifest, null, 2), 'json');
  addText('godot_pack/README.txt', buildReadmeTxt(bundle), 'txt');
  addText('godot_pack/validation_report.json', JSON.stringify(report, null, 2), 'json');
  addText('godot_pack/validation_report.txt', buildValidationReportTxt(report), 'txt');

  return files;
}

export async function downloadGodotPackZip(
  files: PackFileEntry[],
  originalsScope: 'all' | 'pilot' = 'all'
): Promise<void> {
  const res = await fetch('/api/pack-zip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      originalsScope,
      files: files.map((f) => ({ path: f.path, base64: f.base64 })),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ZIP packaging failed: ${errText}`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tianxu_godot_pilot_pack.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

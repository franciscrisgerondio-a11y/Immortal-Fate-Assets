import { bytesToBase64, encodePngBytes, utf8ToBase64 } from './pixelCore';
import { PilotBundleData, ValidationReport } from './validator';

export interface PackFileEntry {
  path: string;
  base64: string;
  kind: 'png' | 'tres' | 'json' | 'txt';
  byteLength: number;
}

export function buildReadmeTxt(): string {
  return `TIANXU — GODOT 4.3+ PIXEL ART PILOT PACK
=========================================

Scope in this Pilot Pack:
- Hero: jian_qingxuan (2048x1024 SpriteFrames, 8x4 of 256x256, 8-frame human walk per direction)
- NPCs: sword_disciple_youth, sword_disciple_young_adult, sword_disciple_middle_aged, sword_disciple_elder
- Tileset: sword_jian_atlas.png (256x176, 16x16 tiles, 3x47 blob autotiles, 4-frame animated water)
- Props: sect_and_shrine (12 props in 16px multiples, including 80x80 x 6-frame rift_gate)
- Export Scope: Generated Godot-ready assets, .tres resources, manifest, and validation reports only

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
  Animations included: idle_down, idle_left, idle_right, idle_up,
  walk_down, walk_left, walk_right, walk_up (8 frames @ 10 fps, looping).
  Set Offset -> Centered: ON so the bottom-center foot baseline
  aligns directly onto your tile center!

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
      tileSize: 16,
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
        tileSize: 16,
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
      batch: c.batch,
      sheetPath: `assets/characters/${c.id}/${c.id}.png`,
      tresPath: `assets/characters/${c.id}/${c.id}.tres`,
      sourceOriginal: c.sourcePath,
      detailMode: c.detailMode,
      sheetDimensions: { width: c.sheet.width, height: c.sheet.height },
      frameDimensions: { width: c.frameWidth, height: c.frameHeight },
      rows: ['down', 'left', 'right', 'up'],
      columns: [
        'idle_stand',
        'walk_1_lift_near',
        'walk_2_contact',
        'walk_3_lift_far',
        'walk_4_pass',
        'walk_5_lift_far2',
        'walk_6_contact2',
        'walk_7_pass2',
      ],
      animations: {
        idle: { fps: 5, frames: [0] },
        walk: { fps: 10, frames: [0, 1, 2, 3, 4, 5, 6, 7], loop: true },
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
  addText('godot_pack/README.txt', buildReadmeTxt(), 'txt');
  addText('godot_pack/validation_report.json', JSON.stringify(report, null, 2), 'json');
  addText('godot_pack/validation_report.txt', buildValidationReportTxt(report), 'txt');

  return files;
}

const ZIP_CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function zipCrc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = ZIP_CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function writeU16LE(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = val & 0xff;
  arr[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32LE(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = val & 0xff;
  arr[offset + 1] = (val >>> 8) & 0xff;
  arr[offset + 2] = (val >>> 16) & 0xff;
  arr[offset + 3] = (val >>> 24) & 0xff;
}

export function buildZipBytes(entries: Array<{ path: string; data: Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const data = entry.data;
    const crc = zipCrc32(data);

    const lh = new Uint8Array(30 + nameBytes.length);
    writeU32LE(lh, 0, 0x04034b50);
    writeU16LE(lh, 4, 20);
    writeU32LE(lh, 14, crc);
    writeU32LE(lh, 18, data.length);
    writeU32LE(lh, 22, data.length);
    writeU16LE(lh, 26, nameBytes.length);
    lh.set(nameBytes, 30);

    localParts.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    writeU32LE(ch, 0, 0x02014b50);
    writeU16LE(ch, 4, 20);
    writeU16LE(ch, 6, 20);
    writeU32LE(ch, 16, crc);
    writeU32LE(ch, 20, data.length);
    writeU32LE(ch, 24, data.length);
    writeU16LE(ch, 28, nameBytes.length);
    writeU32LE(ch, 42, offset);
    ch.set(nameBytes, 46);

    centralParts.push(ch);
    offset += lh.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  writeU32LE(eocd, 0, 0x06054b50);
  writeU16LE(eocd, 8, entries.length);
  writeU16LE(eocd, 10, entries.length);
  writeU32LE(eocd, 12, centralSize);
  writeU32LE(eocd, 16, offset);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) {
    out.set(p, pos);
    pos += p.length;
  }
  for (const p of centralParts) {
    out.set(p, pos);
    pos += p.length;
  }
  out.set(eocd, pos);
  return out;
}

export async function buildCharactersZipBlob(
  characters: PilotBundleData['characters'],
  label = 'remaining_characters',
  onProgress?: (percent: number) => void
): Promise<Blob> {
  const encoder = new TextEncoder();
  const entries: Array<{ path: string; data: Uint8Array }> = [];
  const total = Math.max(1, characters.length);

  onProgress?.(4);
  await new Promise<void>((r) => setTimeout(r, 0));

  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    entries.push({
      path: `characters/${ch.id}/${ch.id}.png`,
      data: encodePngBytes(ch.sheet),
    });
    entries.push({
      path: `characters/${ch.id}/${ch.id}.tres`,
      data: encoder.encode(ch.tresContent),
    });
    const pct = Math.round(8 + ((i + 1) / total) * 78);
    onProgress?.(pct);
    await new Promise<void>((r) => setTimeout(r, 0));
  }

  const manifest = {
    packName: `Tianxu Godot 4.3+ Characters (${label})`,
    godotMinVersion: '4.3',
    frameResolution: '256x256',
    sheetGrid: '8x4 (2048x1024)',
    rows: ['down', 'left', 'right', 'up'],
    characters: characters.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      batch: c.batch,
      sheetPath: `characters/${c.id}/${c.id}.png`,
      tresPath: `characters/${c.id}/${c.id}.tres`,
      sourceOriginal: c.sourcePath,
      sheetDimensions: { width: c.sheet.width, height: c.sheet.height },
      frameDimensions: { width: c.frameWidth, height: c.frameHeight },
      paletteCount: c.paletteHex.length,
      palette: c.paletteHex,
    })),
  };

  entries.push({
    path: 'characters/manifest.json',
    data: encoder.encode(JSON.stringify(manifest, null, 2)),
  });

  onProgress?.(92);
  await new Promise<void>((r) => setTimeout(r, 0));

  const zipBytes = buildZipBytes(entries);
  const copy = new Uint8Array(zipBytes.length);
  copy.set(zipBytes);
  onProgress?.(100);
  return new Blob([copy.buffer], { type: 'application/zip' });
}

export async function downloadCharactersZip(
  characters: PilotBundleData['characters'],
  filename = 'tianxu_remaining_characters_256x256.zip',
  label = 'remaining_characters',
  onProgress?: (percent: number) => void
): Promise<void> {
  const blob = await buildCharactersZipBlob(characters, label, onProgress);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function decodeBase64Bytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export async function downloadGodotPackZip(
  files: PackFileEntry[],
  onProgress?: (percent: number) => void
): Promise<void> {
  const report = (pct: number) => onProgress?.(Math.max(1, Math.min(100, Math.round(pct))));
  report(4);

  const zipEntries: Array<{ path: string; data: Uint8Array }> = [];
  const totalGenerated = Math.max(1, files.length);

  // Decode generated Godot pack files locally (4% -> 86%)
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    zipEntries.push({
      path: f.path,
      data: decodeBase64Bytes(f.base64),
    });
    report(4 + ((i + 1) / totalGenerated) * 82);
    await new Promise<void>((r) => setTimeout(r, 0));
  }

  // Assemble generated-only ZIP blob locally (86% -> 100%)
  report(92);
  await new Promise<void>((r) => setTimeout(r, 0));

  const zipBytes = buildZipBytes(zipEntries);
  const copy = new Uint8Array(zipBytes.length);
  copy.set(zipBytes);
  const blob = new Blob([copy.buffer], { type: 'application/zip' });
  report(100);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tianxu_godot_pilot_pack.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

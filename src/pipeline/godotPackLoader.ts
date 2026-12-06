import {
  PixelBuffer,
  RGB,
  cropBuffer,
  hexToRgb,
  inspectBuffer,
} from './pixelCore';
import {
  ATLAS_COLS,
  AutotileEntry,
  BLOB_47_MASKS,
  ConvertedTilesetResult,
  TILE_SIZE,
} from './tilesetConverter';
import {
  CharacterDetailMode,
  ConvertedCharacterResult,
} from './characterConverter';
import {
  ConvertedPropResult,
  PropTileOffset,
} from './propsConverter';
import {
  PilotBundleData,
  ValidationReport,
} from './validator';

interface ManifestTileset {
  id: string;
  biome: string;
  atlasPath: string;
  tresPath: string;
  sourceOriginal: string;
  tileSize: number;
  namedTiles: Record<string, { x: number; y: number }>;
  autotiles: {
    ground_to_water: { count: number; startRow: number };
    ground_to_path: { count: number; startRow: number };
    ground_to_cliff: { count: number; startRow: number };
  };
}

interface ManifestCharacter {
  id: string;
  name: string;
  role: string;
  sheetPath: string;
  tresPath: string;
  sourceOriginal: string;
  detailMode?: CharacterDetailMode;
  frameDimensions: { width: number; height: number };
}

interface ManifestProp {
  id: string;
  name: string;
  biome: string;
  pngPath: string;
  sourceOriginal: string;
  pngDimensions: { width: number; height: number };
  frameDimensions: { width: number; height: number };
  frames: number;
  fps: number;
  anchorBottomCenter: { x: number; y: number };
  collisionFootprintTiles: { width: number; height: number };
  blockedTileOffsetsFromAnchor: PropTileOffset[];
  interactive: boolean;
}

interface GodotPackApiResponse {
  loadedAt: number;
  manifest: {
    packName: string;
    tilesets: ManifestTileset[];
    characters: ManifestCharacter[];
    props: ManifestProp[];
  };
  readme: string;
  validationReport: ValidationReport | null;
  tresFiles: Record<string, string>;
  seamTests: Array<{ id: string; path: string }>;
  diskFiles: Array<{ path: string; byteLength: number }>;
}

export interface LoadedGodotPackResult {
  bundle: PilotBundleData;
  diskReport: ValidationReport | null;
  diskFiles: Array<{ path: string; byteLength: number }>;
  loadedAt: number;
  packName: string;
}

const SEAM_LABELS: Record<string, { label: string; tileKey: string }> = {
  ground_0: { label: 'Highland Ground (Base)', tileKey: 'ground_0' },
  ground_variants: { label: 'Ground Variants (0..3 Mixed)', tileKey: 'ground_1' },
  path_0: { label: 'Ice Slate Paver', tileKey: 'path_0' },
  shallow_water: { label: 'Shallow Glacier Water (F0)', tileKey: 'shallow_water_f0' },
  deep_water: { label: 'Deep Glacier Water (F0)', tileKey: 'deep_water_f0' },
  cliff_face: { label: 'Snow-Capped Slate Cliff', tileKey: 'cliff_face' },
};

async function decodePngToPixelBuffer(url: string): Promise<PixelBuffer> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to decode image from ${url}`));
    el.src = url;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  return {
    width: canvas.width,
    height: canvas.height,
    data: new Uint8ClampedArray(imgData.data),
  };
}

function buildAutotileEntries(startRow: number): AutotileEntry[] {
  return BLOB_47_MASKS.map((mask, idx) => ({
    index: idx,
    mask,
    atlasCol: idx % ATLAS_COLS,
    atlasRow: startRow + Math.floor(idx / ATLAS_COLS),
  }));
}

export async function loadGodotPackFromDisk(): Promise<LoadedGodotPackResult> {
  const res = await fetch(`/api/godot-pack?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to load assets/godot_pack (HTTP ${res.status})`);
  }
  const payload = (await res.json()) as GodotPackApiResponse;
  const { manifest, loadedAt, tresFiles, seamTests: seamFiles, diskFiles, validationReport } = payload;

  const tsMeta = manifest.tilesets[0];
  if (!tsMeta) {
    throw new Error('No tilesets found in assets/godot_pack/manifest.json');
  }

  const fileUrl = (relPath: string) =>
    `/api/godot-pack/file?path=${encodeURIComponent(relPath)}&t=${loadedAt}`;

  const [atlasBuf, seamBuffers, charBuffers, propBuffers] = await Promise.all([
    decodePngToPixelBuffer(fileUrl(tsMeta.atlasPath)),
    Promise.all(
      seamFiles.map(async (s) => ({
        id: s.id,
        buf: await decodePngToPixelBuffer(fileUrl(s.path)),
      }))
    ),
    Promise.all(
      manifest.characters.map(async (ch) => ({
        meta: ch,
        buf: await decodePngToPixelBuffer(fileUrl(ch.sheetPath)),
      }))
    ),
    Promise.all(
      manifest.props.map(async (pr) => ({
        meta: pr,
        buf: await decodePngToPixelBuffer(fileUrl(pr.pngPath)),
      }))
    ),
  ]);

  const atlasInfo = inspectBuffer(atlasBuf);
  const paletteRgb: RGB[] = atlasInfo.hexPalette.map((h) => hexToRgb(h));

  const tileSize: 16 | 32 = tsMeta.tileSize === 32 ? 32 : 16;
  const seamTests = seamBuffers.map(({ id, buf }) => {
    const info = SEAM_LABELS[id] ?? { label: id, tileKey: 'ground_0' };
    const coord = tsMeta.namedTiles[info.tileKey] ?? { x: 0, y: 0 };
    const tile = cropBuffer(atlasBuf, coord.x * tileSize, coord.y * tileSize, tileSize, tileSize);
    return {
      id,
      label: info.label,
      tile,
      test5x5: buf,
    };
  });

  const tileset: ConvertedTilesetResult = {
    id: tsMeta.id,
    biome: tsMeta.biome,
    sourcePath: tsMeta.sourceOriginal,
    tileSize,
    atlas: atlasBuf,
    palette: paletteRgb,
    paletteHex: atlasInfo.hexPalette,
    extractedFromOriginal: paletteRgb,
    seamTests,
    autotiles: {
      ground_to_water: buildAutotileEntries(tsMeta.autotiles?.ground_to_water?.startRow ?? 2),
      ground_to_path: buildAutotileEntries(tsMeta.autotiles?.ground_to_path?.startRow ?? 5),
      ground_to_cliff: buildAutotileEntries(tsMeta.autotiles?.ground_to_cliff?.startRow ?? 8),
    },
    namedTiles: tsMeta.namedTiles,
    tresContent: tresFiles[tsMeta.tresPath] ?? '',
  };

  const characters: ConvertedCharacterResult[] = charBuffers.map(({ meta, buf }) => {
    const info = inspectBuffer(buf);
    const fw = meta.frameDimensions?.width ?? Math.floor(buf.width / 8);
    const fh = meta.frameDimensions?.height ?? Math.floor(buf.height / 4);
    const cols = Math.max(1, Math.round(buf.width / fw));
    const rows = Math.max(1, Math.round(buf.height / fh));
    const detailMode: CharacterDetailMode = '256x256';
    return {
      id: meta.id,
      name: meta.name,
      role: meta.role,
      sourcePath: meta.sourceOriginal,
      frameWidth: fw,
      frameHeight: fh,
      cols,
      rows,
      detailMode,
      sheet: buf,
      paletteHex: info.hexPalette,
      extractedFromOriginal: info.hexPalette.map((h) => hexToRgb(h)),
      tresContent: tresFiles[meta.tresPath] ?? '',
    };
  });

  const props: ConvertedPropResult[] = propBuffers.map(({ meta, buf }) => {
    const info = inspectBuffer(buf);
    return {
      id: meta.id,
      name: meta.name,
      biome: meta.biome,
      sourcePath: meta.sourceOriginal,
      width: buf.width,
      height: buf.height,
      frameWidth: meta.frameDimensions?.width ?? meta.pngDimensions.width,
      frameHeight: meta.frameDimensions?.height ?? meta.pngDimensions.height,
      frames: meta.frames,
      fps: meta.fps,
      anchorX: meta.anchorBottomCenter.x,
      anchorY: meta.anchorBottomCenter.y,
      footprintTiles: meta.collisionFootprintTiles,
      blockedOffsets: meta.blockedTileOffsetsFromAnchor ?? [],
      interactive: meta.interactive,
      buffer: buf,
      paletteHex: info.hexPalette,
    };
  });

  return {
    bundle: {
      tileset,
      characters,
      props,
    },
    diskReport: validationReport,
    diskFiles,
    loadedAt,
    packName: manifest.packName,
  };
}

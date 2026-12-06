import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ASSETS_DIR = path.resolve(__dirname, 'assets');
const PUBLIC_ASSETS_DIR = path.resolve(__dirname, 'public/assets');
const SRC_IMAGES_DIR = path.resolve(__dirname, 'src/assets/images');

export interface InventoryItem {
  path: string;
  sourceRoot: 'assets' | 'public_assets' | 'src_images';
  category: string;
  ext: string;
  bytes: number;
  width: number | null;
  height: number | null;
  inPilotScope: boolean;
}

const PILOT_PATHS = new Set([
  'assets/02_protagonists/male_lin_qingxuan/portrait.jpg',
  'assets/02_protagonists/male_lin_qingxuan/action_sheet.jpg',
  'assets/06_characters/01_human_cultivators/sword_disciple/C001_male_youth.png',
  'assets/06_characters/01_human_cultivators/sword_disciple/C002_male_young_adult.png',
  'assets/06_characters/01_human_cultivators/sword_disciple/C003_male_middle_aged.png',
  'assets/06_characters/01_human_cultivators/sword_disciple/C004_male_elder.png',
  'assets/03_tilesets/dominions/03_sword_dominion.jpg',
  'assets/04_props_and_architecture/sect_settlement_landmarks.jpg',
]);

function readImageDimensions(filePath: string): { width: number | null; height: number | null } {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(65536);
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const slice = buf.subarray(0, bytesRead);

    // PNG signature
    if (
      bytesRead >= 24 &&
      slice[0] === 0x89 &&
      slice[1] === 0x50 &&
      slice[2] === 0x4e &&
      slice[3] === 0x47
    ) {
      return {
        width: slice.readUInt32BE(16),
        height: slice.readUInt32BE(20),
      };
    }

    // JPEG SOF0/SOF2
    if (bytesRead >= 4 && slice[0] === 0xff && slice[1] === 0xd8) {
      let i = 2;
      while (i + 9 < bytesRead) {
        if (slice[i] !== 0xff) break;
        const marker = slice[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: slice.readUInt16BE(i + 5),
            width: slice.readUInt16BE(i + 7),
          };
        }
        const len = slice.readUInt16BE(i + 2);
        if (len < 2) break;
        i += 2 + len;
      }
    }
  } catch {
    // ignore unreadable header
  }
  return { width: null, height: null };
}

function classifyAsset(relPath: string): string {
  if (relPath.startsWith('assets/characters_godot/')) return 'Godot Characters (_godot)';
  if (relPath.startsWith('assets/tilesets_godot/')) return 'Godot Tilesets (_godot)';
  if (relPath.startsWith('assets/props_godot/')) return 'Godot Props (_godot)';
  if (relPath.startsWith('assets/01_key_art/')) return 'Key Art';
  if (relPath.startsWith('assets/02_protagonists/')) return 'Protagonist Cards & Action Sheets';
  if (relPath.startsWith('assets/03_tilesets/core_zones/')) return 'Core Zone Tilesets';
  if (relPath.startsWith('assets/03_tilesets/dominions/')) return 'School / Dominion Tilesets';
  if (relPath.startsWith('assets/04_props_and_architecture/')) return 'Props & Architecture Sheets';
  if (relPath.startsWith('assets/05_battle_backgrounds/')) return 'Zone Battle Backdrops';
  if (relPath.startsWith('assets/06_characters/')) return 'Character Cards (512 Roster)';
  if (relPath.startsWith('public/assets/')) return 'Legacy Prototype / Reference Images';
  if (relPath.startsWith('src/assets/images/')) return 'Web Source Reference Sheets';
  return 'Other';
}

function walkImages(
  dir: string,
  rootPrefix: string,
  sourceRoot: InventoryItem['sourceRoot'],
  out: InventoryItem[]
) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = `${rootPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      walkImages(full, rel, sourceRoot, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.webp') {
        const stat = fs.statSync(full);
        const dims = readImageDimensions(full);
        out.push({
          path: rel,
          sourceRoot,
          category: classifyAsset(rel),
          ext: ext.slice(1),
          bytes: stat.size,
          width: dims.width,
          height: dims.height,
          inPilotScope: PILOT_PATHS.has(rel) || isInGodotFolder(rel),
        });
      }
    }
  }
}

function isInGodotFolder(relPath: string): boolean {
  const clean = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const lastSlash = clean.lastIndexOf('/');
  if (lastSlash <= 0) return false;
  const dirPart = clean.slice(0, lastSlash);
  return dirPart.split('/').some((seg) => seg.includes('_godot'));
}

function scanInventory(godotFoldersOnly = false) {
  const allItems: InventoryItem[] = [];
  walkImages(ASSETS_DIR, 'assets', 'assets', allItems);
  walkImages(PUBLIC_ASSETS_DIR, 'public/assets', 'public_assets', allItems);
  walkImages(SRC_IMAGES_DIR, 'src/assets/images', 'src_images', allItems);

  const items = godotFoldersOnly
    ? allItems.filter((item) => isInGodotFolder(item.path))
    : allItems;

  items.sort((a, b) => a.path.localeCompare(b.path));

  const countsByCategory: Record<string, { count: number; totalBytes: number }> = {};
  for (const item of items) {
    if (!countsByCategory[item.category]) {
      countsByCategory[item.category] = { count: 0, totalBytes: 0 };
    }
    countsByCategory[item.category].count++;
    countsByCategory[item.category].totalBytes += item.bytes;
  }

  return {
    totalFiles: items.length,
    primaryKitFiles: items.filter((i) => i.sourceRoot === 'assets').length,
    pilotSourceCount: items.filter((i) => i.inPilotScope).length,
    countsByCategory,
    items,
  };
}

function safeResolveOriginal(relPath: string): string | null {
  const normalized = path.posix.normalize(relPath).replace(/^\/+/, '');
  const allowedPrefixes = ['assets/', 'public/assets/', 'src/assets/images/'];
  if (!allowedPrefixes.some((p) => normalized.startsWith(p))) return null;
  const resolved = path.resolve(__dirname, normalized);
  if (!resolved.startsWith(__dirname + path.sep)) return null;
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) return null;
  return resolved;
}

// --- Zero-dependency Store ZIP builder for server-side packaging ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries: Array<{ path: string; data: Uint8Array }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = Buffer.from(entry.path, 'utf-8');
    const data = Buffer.from(entry.data.buffer, entry.data.byteOffset, entry.data.byteLength);
    const crc = crc32(data);

    const lh = Buffer.alloc(30 + nameBytes.length);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(0, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(data.length, 18);
    lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nameBytes.length, 26);
    lh.writeUInt16LE(0, 28);
    nameBytes.copy(lh, 30);

    localParts.push(lh, data);

    const ch = Buffer.alloc(46 + nameBytes.length);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0, 8);
    ch.writeUInt16LE(0, 10);
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nameBytes.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);
    nameBytes.copy(ch, 46);

    centralParts.push(ch);
    offset += lh.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128mb' }));

  // 1. Read-only asset inventory restricted strictly to *_godot folders
  app.get('/api/inventory', (_req, res) => {
    const inv = scanInventory(true);
    res.json(inv);
  });

  // 2. Read-only untouched original asset file streamer
  app.get('/api/original', (req, res) => {
    const rel = typeof req.query.path === 'string' ? req.query.path : '';
    const resolved = safeResolveOriginal(rel);
    if (!resolved) {
      res.status(404).json({ error: 'Original file not found' });
      return;
    }
    res.sendFile(resolved);
  });

  // 3. Server-side Gemini image-assist endpoint (only invoked on explicit user request for non-front views)
  app.post('/api/gemini/assist-view', async (req, res) => {
    try {
      const { sourcePath, prompt } = req.body as { sourcePath?: string; prompt?: string };
      if (!sourcePath || !prompt) {
        res.status(400).json({ error: 'sourcePath and prompt are required' });
        return;
      }
      const resolved = safeResolveOriginal(sourcePath);
      if (!resolved) {
        res.status(404).json({ error: 'Original asset not found' });
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(400).json({ error: 'GEMINI_API_KEY is not configured in Secrets.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const imgBytes = fs.readFileSync(resolved);
      const ext = path.extname(resolved).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [
            { inlineData: { mimeType, data: imgBytes.toString('base64') } },
            { text: prompt },
          ],
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const imagePart = parts.find((p) => p.inlineData?.data);
      if (!imagePart?.inlineData?.data) {
        res.status(502).json({ error: 'No image returned by Gemini model' });
        return;
      }

      res.json({
        mimeType: imagePart.inlineData.mimeType || 'image/png',
        base64: imagePart.inlineData.data,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini API error';
      res.status(500).json({ error: message });
    }
  });

  // 4. Package complete Godot Pack ZIP (including untouched originals/ copies from disk + converted files sent from client pipeline)
  app.post('/api/pack-zip', (req, res) => {
    try {
      const { files, originalsScope } = req.body as {
        files: Array<{ path: string; base64: string }>;
        originalsScope?: 'all' | 'pilot';
      };
      if (!Array.isArray(files)) {
        res.status(400).json({ error: 'files array is required' });
        return;
      }

      const zipEntries: Array<{ path: string; data: Uint8Array }> = [];

      // Converted Godot Pack files
      for (const f of files) {
        const cleanPath = path.posix.normalize(f.path).replace(/^\/+/, '');
        if (cleanPath.includes('..')) continue;
        zipEntries.push({
          path: cleanPath,
          data: Buffer.from(f.base64, 'base64'),
        });
      }

      // Untouched originals copied directly from disk into godot_pack/originals/
      const inv = scanInventory();
      const scope = originalsScope ?? 'all';
      for (const item of inv.items) {
        if (item.sourceRoot !== 'assets') continue;
        if (isInGodotFolder(item.path)) continue;
        if (scope === 'pilot' && !item.inPilotScope) continue;
        const resolved = safeResolveOriginal(item.path);
        if (!resolved) continue;
        const relUnderAssets = item.path.replace(/^assets\//, '');
        zipEntries.push({
          path: `godot_pack/originals/${relUnderAssets}`,
          data: fs.readFileSync(resolved),
        });
      }

      // Also include untouched assets/manifest.json & assets/README.txt inside originals/
      for (const extra of ['manifest.json', 'README.txt']) {
        const extraPath = path.join(ASSETS_DIR, extra);
        if (fs.existsSync(extraPath)) {
          zipEntries.push({
            path: `godot_pack/originals/${extra}`,
            data: fs.readFileSync(extraPath),
          });
        }
      }

      const zipBuf = buildZip(zipEntries);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="tianxu_godot_pilot_pack.zip"'
      );
      res.send(zipBuf);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ZIP packaging failed';
      res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileArchive,
  FolderOpen,
  Gamepad2,
  Layers,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  PixelBuffer,
  bufferToPngDataUrl,
} from './pipeline/pixelCore';
import {
  ConvertedTilesetResult,
  convertSwordJianTileset,
} from './pipeline/tilesetConverter';
import {
  CharacterDetailMode,
  ConvertedCharacterResult,
  Direction,
  convertAllPilotCharacters,
} from './pipeline/characterConverter';
import {
  ConvertedPropResult,
  convertSectAndShrineProps,
} from './pipeline/propsConverter';
import {
  PilotBundleData,
  ValidationReport,
  validatePilotBundle,
} from './pipeline/validator';
import {
  PackFileEntry,
  buildGodotPackFiles,
  downloadGodotPackZip,
} from './pipeline/packBuilder';
import { LiveOverworldPreview } from './components/LiveOverworldPreview';

interface InventoryResponse {
  totalFiles: number;
  primaryKitFiles: number;
  pilotSourceCount: number;
  countsByCategory: Record<string, { count: number; totalBytes: number }>;
  items: Array<{
    path: string;
    sourceRoot: string;
    category: string;
    ext: string;
    bytes: number;
    width: number | null;
    height: number | null;
    inPilotScope: boolean;
  }>;
}

function PixelImage({
  buffer,
  scale = 1,
  alt,
  className = '',
}: {
  buffer: PixelBuffer;
  scale?: number;
  alt: string;
  className?: string;
}) {
  const src = useMemo(() => bufferToPngDataUrl(buffer), [buffer]);
  return (
    <img
      src={src}
      alt={alt}
      width={buffer.width * scale}
      height={buffer.height * scale}
      style={{
        imageRendering: 'pixelated',
        width: `${buffer.width * scale}px`,
        height: `${buffer.height * scale}px`,
      }}
      className={`block shrink-0 ${className}`}
    />
  );
}

function AnimatedCharacterPreview({
  character,
  dir,
  playing,
  scale = 4,
}: {
  character: ConvertedCharacterResult;
  dir: Direction;
  playing: boolean;
  scale?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef(0);

  const fw = character.frameWidth;
  const fh = character.frameHeight;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = character.sheet.width;
    sheetCanvas.height = character.sheet.height;
    const sCtx = sheetCanvas.getContext('2d')!;
    sCtx.putImageData(
      new ImageData(
        new Uint8ClampedArray(character.sheet.data),
        character.sheet.width,
        character.sheet.height
      ),
      0,
      0
    );

    const dirRow: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };
    const draw = () => {
      const col = playing ? frameRef.current % 4 : 0;
      const row = dirRow[dir];
      ctx.clearRect(0, 0, fw, fh);
      ctx.drawImage(
        sheetCanvas,
        col * fw,
        row * fh,
        fw,
        fh,
        0,
        0,
        fw,
        fh
      );
    };

    draw();
    if (!playing) return;
    const timer = window.setInterval(() => {
      frameRef.current = (frameRef.current + 1) % 4;
      draw();
    }, 125); // 8 fps walk loop
    return () => window.clearInterval(timer);
  }, [character, dir, playing, fw, fh]);

  return (
    <canvas
      ref={canvasRef}
      width={fw}
      height={fh}
      style={{
        imageRendering: 'pixelated',
        width: `${fw * scale}px`,
        height: `${fh * scale}px`,
      }}
      className="block shrink-0"
    />
  );
}

function AnimatedPropPreview({
  prop,
  scale = 2,
}: {
  prop: ConvertedPropResult;
  scale?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const strip = document.createElement('canvas');
    strip.width = prop.buffer.width;
    strip.height = prop.buffer.height;
    const sCtx = strip.getContext('2d')!;
    sCtx.putImageData(
      new ImageData(new Uint8ClampedArray(prop.buffer.data), prop.buffer.width, prop.buffer.height),
      0,
      0
    );

    let frameIdx = 0;
    const draw = () => {
      ctx.clearRect(0, 0, prop.frameWidth, prop.frameHeight);
      ctx.drawImage(
        strip,
        frameIdx * prop.frameWidth,
        0,
        prop.frameWidth,
        prop.frameHeight,
        0,
        0,
        prop.frameWidth,
        prop.frameHeight
      );
    };
    draw();
    if (prop.frames <= 1) return;
    const intervalMs = Math.max(100, Math.round(1000 / Math.max(1, prop.fps)));
    const timer = window.setInterval(() => {
      frameIdx = (frameIdx + 1) % prop.frames;
      draw();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [prop]);

  return (
    <canvas
      ref={canvasRef}
      width={prop.frameWidth}
      height={prop.frameHeight}
      style={{
        imageRendering: 'pixelated',
        width: `${prop.frameWidth * scale}px`,
        height: `${prop.frameHeight * scale}px`,
      }}
      className="block shrink-0"
    />
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function App() {
  const [inventory, setInventory] = useState<InventoryResponse | null>(null);
  const [invError, setInvError] = useState<string | null>(null);

  const [pilotBundle, setPilotBundle] = useState<PilotBundleData | null>(null);
  const [validation, setValidation] = useState<ValidationReport | null>(null);
  const [packFiles, setPackFiles] = useState<PackFileEntry[]>([]);
  const [converting, setConverting] = useState<boolean>(true);
  const [convertError, setConvertError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'characters' | 'tileset' | 'props' | 'live' | 'pack'
  >('overview');

  const [charDir, setCharDir] = useState<Direction>('down');
  const [charPlaying, setCharPlaying] = useState(true);
  const [charDetailMode, setCharDetailMode] = useState<CharacterDetailMode>('16x32');
  const [selectedTresTab, setSelectedTresTab] = useState<string>('sword_jian');

  const [zipDownloading, setZipDownloading] = useState(false);
  const [originalsScope, setOriginalsScope] = useState<'all' | 'pilot'>('all');
  const [zipError, setZipError] = useState<string | null>(null);

  const runPipeline = async (modeOverride?: CharacterDetailMode) => {
    const mode = modeOverride ?? charDetailMode;
    setConverting(true);
    setConvertError(null);
    try {
      const [tileset, characters, propsRes] = await Promise.all([
        convertSwordJianTileset(),
        convertAllPilotCharacters(mode),
        convertSectAndShrineProps(),
      ]);

      const rawBundle: PilotBundleData = {
        tileset,
        characters,
        props: propsRes.props,
      };
      const { bundle, report } = validatePilotBundle(rawBundle, true);
      const files = buildGodotPackFiles(bundle, report);

      setPilotBundle(bundle);
      setValidation(report);
      setPackFiles(files);
    } catch (err) {
      setConvertError(err instanceof Error ? err.message : 'Pipeline conversion failed');
    } finally {
      setConverting(false);
    }
  };

  useEffect(() => {
    fetch('/api/inventory')
      .then((r) => {
        if (!r.ok) throw new Error(`Inventory HTTP ${r.status}`);
        return r.json();
      })
      .then((data: InventoryResponse) => setInventory(data))
      .catch((err) => setInvError(err instanceof Error ? err.message : 'Inventory failed'));

    runPipeline('16x32');
  }, []);

  const handleDownloadZip = async () => {
    if (packFiles.length === 0) return;
    setZipDownloading(true);
    setZipError(null);
    try {
      await downloadGodotPackZip(packFiles, originalsScope);
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'ZIP download failed');
    } finally {
      setZipDownloading(false);
    }
  };

  const pilotItems = useMemo(
    () => (inventory?.items ?? []).filter((i) => i.inPilotScope),
    [inventory]
  );

  const activeTresPreview = useMemo(() => {
    if (!pilotBundle) return '';
    if (selectedTresTab === 'sword_jian') return pilotBundle.tileset.tresContent;
    const ch = pilotBundle.characters.find((c) => c.id === selectedTresTab);
    if (ch) return ch.tresContent;
    return pilotBundle.tileset.tresContent;
  }, [pilotBundle, selectedTresTab]);

  return (
    <div className="min-h-screen bg-[#0B1013] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1013]/95 backdrop-blur">
        <div className="mx-auto max-w-[1360px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-teal-400/15 border border-teal-400/30 flex items-center justify-center text-teal-300 font-display font-bold text-sm">
              天
            </div>
            <div>
              <h1 className="font-display text-base font-bold tracking-tight text-slate-50">
                Tianxu Godot 4.3+ Pixel Pipeline
              </h1>
              <p className="text-xs text-slate-400">
                Pilot Batch 1 · 16×16 Tiles · {charDetailMode} Characters · 480×270 Viewport
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={charDetailMode}
              onChange={(e) => {
                const next = e.target.value as CharacterDetailMode;
                setCharDetailMode(next);
                runPipeline(next);
              }}
              aria-label="Character sprite grid resolution"
              className="rounded-lg border border-white/12 bg-[#141D21] px-3 py-2 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <option value="16x32">16×32 Gen 4/5 (64×128)</option>
              <option value="32x32">32×32 High-Detail Silhouette (128×128)</option>
            </select>
            <button
              type="button"
              onClick={() => runPipeline()}
              disabled={converting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#141D21] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${converting ? 'animate-spin' : ''}`} />
              Re-run Pilot
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={zipDownloading || packFiles.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {zipDownloading ? 'Packaging ZIP...' : 'Download Godot Pilot Pack (.zip)'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1360px] px-5 flex items-center gap-1 overflow-x-auto border-t border-white/5">
          {[
            { id: 'overview', label: '1. Inventory & Validation', icon: ShieldCheck },
            { id: 'characters', label: '2. Characters (5 Sheets)', icon: Users },
            { id: 'tileset', label: '3. Sword Jian Tileset (47-Tile)', icon: Layers },
            { id: 'props', label: '4. Sect & Shrine Props (12)', icon: FolderOpen },
            { id: 'live', label: '5. Live 480×270 (4×)', icon: Gamepad2 },
            { id: 'pack', label: '6. Godot Pack & .tres', icon: FileArchive },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-teal-400 text-teal-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 py-6 space-y-6">
        {/* Pilot Stop Checkpoint Banner */}
        <section className="rounded-xl border border-amber-400/30 bg-amber-950/20 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Pilot Checkpoint · Awaiting Approval Before Batch 2
            </p>
            <p className="text-sm text-slate-200">
              Converted ONLY Pilot Scope: <span className="font-semibold text-white">Jian Qingxuan</span>,{' '}
              <span className="font-semibold text-white">4 Sword Disciples (Youth–Elder)</span>,{' '}
              <span className="font-semibold text-white">Sword Jian Tileset</span>, and{' '}
              <span className="font-semibold text-white">Sect & Shrine Props</span>. All{' '}
              <span className="font-mono text-amber-200">{inventory?.primaryKitFiles ?? '...'}</span>{' '}
              original files remain untouched and are included in <code className="text-teal-300">originals/</code> inside the ZIP.
            </p>
            <p className="text-xs text-slate-400">
              Next batch held: remaining 11 school tilesets, 3 core zones, and remaining prop/character sheets. Tell me if the pilot passes your Godot check before I convert the rest.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <select
              value={originalsScope}
              onChange={(e) => setOriginalsScope(e.target.value as 'all' | 'pilot')}
              aria-label="Originals scope in ZIP"
              className="rounded-lg border border-white/15 bg-[#10171B] px-3 py-2 text-xs text-slate-200"
            >
              <option value="all">ZIP originals/: All {inventory?.primaryKitFiles ?? 545} kit files</option>
              <option value="pilot">ZIP originals/: Pilot 8 files only (smaller)</option>
            </select>
          </div>
        </section>

        {(invError || convertError || zipError) && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
            {invError || convertError || zipError}
          </div>
        )}

        {/* TAB 1: INVENTORY & 6-POINT VALIDATION */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Validation Report */}
            <section className="rounded-xl border border-white/10 bg-[#10171B] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-50">
                    6-Point Godot Pixel Validation Report
                  </h2>
                  <p className="text-xs text-slate-400">
                    Verified on actual exported RGBA PNG bytes, palette counts, character y=31 baselines, and 5×5 tile seams.
                  </p>
                </div>
                {validation && (
                  <div
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      validation.allPassed
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {validation.allPassed ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {validation.allPassed ? '6/6 CHECKS PASSED' : 'VALIDATION FAILED'} (Passes:{' '}
                    {validation.attemptsUsed}/3)
                  </div>
                )}
              </div>

              {validation ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {validation.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className="rounded-lg border border-white/10 bg-[#0B1013] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          {chk.id}. {chk.title}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                            chk.status === 'PASS'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {chk.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{chk.summary}</p>
                      <ul className="space-y-1 pt-1 border-t border-white/5 text-[11px] font-mono text-slate-400">
                        {chk.details.slice(0, 5).map((d, i) => (
                          <li key={i} className="truncate" title={d}>
                            · {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">Running conversion and validation...</p>
              )}
            </section>

            {/* Step 1: Repository Inventory */}
            <section className="rounded-xl border border-white/10 bg-[#10171B] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-50">
                    Step 1 — Full Repository Asset Inventory (Read-Only Scan)
                  </h2>
                  <p className="text-xs text-slate-400">
                    All existing files scanned in place. Zero originals modified, deleted, or renamed.
                  </p>
                </div>
                {inventory && (
                  <div className="text-xs font-mono text-slate-300">
                    Total Scanned: <span className="text-teal-300 font-semibold">{inventory.totalFiles}</span> images (
                    {inventory.primaryKitFiles} in <code>assets/</code>, {inventory.pilotSourceCount} in Pilot)
                  </div>
                )}
              </div>

              {inventory ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-6 overflow-x-auto rounded-lg border border-white/10 bg-[#0B1013]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-slate-400">
                        <tr>
                          <th className="px-3.5 py-2.5 font-medium">Category</th>
                          <th className="px-3.5 py-2.5 font-medium text-right">Files</th>
                          <th className="px-3.5 py-2.5 font-medium text-right">Size</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {Object.entries(inventory.countsByCategory).map(([cat, info]) => (
                          <tr key={cat} className="hover:bg-white/[0.02]">
                            <td className="px-3.5 py-2 text-slate-200">{cat}</td>
                            <td className="px-3.5 py-2 text-right font-mono tabular-nums text-teal-300">
                              {info.count}
                            </td>
                            <td className="px-3.5 py-2 text-right font-mono tabular-nums text-slate-400">
                              {formatBytes(info.totalBytes)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="lg:col-span-6 rounded-lg border border-white/10 bg-[#0B1013] p-4 space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                      Pilot Scope Source Files ({pilotItems.length}/8)
                    </h3>
                    <div className="space-y-1.5 text-xs font-mono">
                      {pilotItems.map((item) => (
                        <div
                          key={item.path}
                          className="flex items-center justify-between gap-2 rounded border border-white/5 bg-[#10171B] px-3 py-1.5"
                        >
                          <span className="truncate text-slate-200" title={item.path}>
                            {item.path}
                          </span>
                          <span className="shrink-0 text-slate-400">
                            {item.width && item.height ? `${item.width}×${item.height}` : formatBytes(item.bytes)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Scanning `/api/inventory`...</p>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: CHARACTERS */}
        {activeTab === 'characters' && pilotBundle && (
          <section className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-[#10171B] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-50">
                  Pilot Characters · {charDetailMode === '32x32' ? '128×128 High-Detail Sheets (4×4 of 32×32)' : '64×128 Sprite Sheets (4×4 of 16×32)'}
                </h2>
                <p className="text-xs text-slate-400">
                  Rows: Down, Left, Right, Up · Cols: Stand, Left Step, Stand (=== Col 0), Right Step · Pigments & silhouettes sampled directly from originals · Lowest opaque y=31 · ≤16 colors
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-white/10 bg-[#0B1013] p-0.5 text-xs mr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCharDetailMode('16x32');
                      runPipeline('16x32');
                    }}
                    className={`px-2.5 py-1 rounded cursor-pointer ${
                      charDetailMode === '16x32' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    16×32
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCharDetailMode('32x32');
                      runPipeline('32x32');
                    }}
                    className={`px-2.5 py-1 rounded cursor-pointer ${
                      charDetailMode === '32x32' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    32×32 High-Detail
                  </button>
                </div>
                {(['down', 'left', 'right', 'up'] as Direction[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCharDir(d)}
                    className={`px-2.5 py-1 rounded text-xs capitalize cursor-pointer ${
                      charDir === d
                        ? 'bg-teal-400 text-slate-950 font-semibold'
                        : 'bg-[#0B1013] text-slate-300 border border-white/10'
                    }`}
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCharPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#151F24] border border-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  {charPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {charPlaying ? 'Pause' : 'Play'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {pilotBundle.characters.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl border border-white/10 bg-[#10171B] p-4 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-50">{ch.name}</h3>
                      <p className="text-xs text-slate-400">{ch.role}</p>
                      <p className="text-[11px] font-mono text-teal-300 mt-1">
                        {ch.id}.png · {ch.sheet.width}×{ch.sheet.height} ({ch.frameWidth}×{ch.frameHeight}) · {ch.paletteHex.length}/16 colors
                      </p>
                    </div>
                    <img
                      src={`/api/original?path=${encodeURIComponent(ch.sourcePath)}`}
                      alt={`Original ${ch.name}`}
                      className="h-16 w-16 rounded border border-white/10 object-contain bg-white/95 shrink-0"
                    />
                  </div>

                  <div className="flex flex-wrap items-end gap-5 rounded-lg border border-white/10 bg-[#1C262B] p-4">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-mono text-slate-300">1× ({ch.frameWidth}×{ch.frameHeight})</span>
                      <div className="p-2 rounded bg-[#D8C9B5]/20 border border-white/10">
                        <AnimatedCharacterPreview
                          character={ch}
                          dir={charDir}
                          playing={charPlaying}
                          scale={1}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-mono text-slate-300">4× Walk ({charDir})</span>
                      <div className="p-2 rounded bg-[#D8C9B5]/20 border border-white/10">
                        <AnimatedCharacterPreview
                          character={ch}
                          dir={charDir}
                          playing={charPlaying}
                          scale={4}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-1.5">
                      <span className="text-[11px] font-mono text-slate-300">Full 4×4 Sheet ({ch.frameWidth === 32 ? '1×' : '2×'})</span>
                      <div className="p-1.5 rounded bg-[#0B1013] border border-white/10">
                        <PixelImage
                          buffer={ch.sheet}
                          scale={ch.frameWidth === 32 ? 1 : 2}
                          alt={`${ch.name} 4x4 sheet`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {ch.paletteHex.map((hex) => (
                      <div
                        key={hex}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="h-4 w-4 rounded-sm border border-white/20"
                      />
                    ))}
                    <span className="ml-2 text-[11px] font-mono text-slate-400">
                      {ch.paletteHex.length} colors (no #000000)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: TILESET & 5x5 SEAM TESTS */}
        {activeTab === 'tileset' && pilotBundle && (
          <section className="space-y-6">
            <div className="rounded-xl border border-white/10 bg-[#10171B] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-50">
                    Sword Jian Atlas · {pilotBundle.tileset.atlas.width}×{pilotBundle.tileset.atlas.height} px (16×16 Grid, 0px Gutter)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Row 0: Ground (base + 3 variants), Path (0..1), Cliff Face, 4 Ledges · Row 1: 4-frame Shallow & Deep Water · Rows 2–10: Three 47-tile blob autotile sets (water, path, cliff)
                  </p>
                </div>
                <img
                  src={`/api/original?path=${encodeURIComponent(pilotBundle.tileset.sourcePath)}`}
                  alt="Original 03_sword_dominion.jpg"
                  className="h-16 w-16 rounded border border-white/10 object-cover"
                />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-7 overflow-auto rounded-lg border border-white/10 bg-[#0B1013] p-4">
                  <p className="text-[11px] font-mono text-slate-400 mb-2">
                    sword_jian_atlas.png (2× Nearest-Neighbor · 512×352)
                  </p>
                  <PixelImage
                    buffer={pilotBundle.tileset.atlas}
                    scale={2}
                    alt="Sword Jian 16x16 Atlas"
                    className="border border-white/10"
                  />
                </div>

                <div className="xl:col-span-5 space-y-4 rounded-lg border border-white/10 bg-[#0B1013] p-4">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-200">
                      Extracted Atlas Palette ({pilotBundle.tileset.paletteHex.length}/32 colors)
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pilotBundle.tileset.paletteHex.map((hex) => (
                        <div key={hex} className="flex items-center gap-1 rounded bg-[#141D21] px-1.5 py-0.5 border border-white/10">
                          <span
                            style={{ backgroundColor: hex }}
                            className="h-3 w-3 rounded-xs border border-white/20"
                          />
                          <span className="text-[10px] font-mono text-slate-300">{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="border-t border-white/10 pt-3 text-xs text-slate-300 space-y-1 font-mono">
                    <p>· ground_to_water: {pilotBundle.tileset.autotiles.ground_to_water.length} masks</p>
                    <p>· ground_to_path: {pilotBundle.tileset.autotiles.ground_to_path.length} masks</p>
                    <p>· ground_to_cliff: {pilotBundle.tileset.autotiles.ground_to_cliff.length} masks</p>
                    <p>· Custom layers: walkable, water_depth, ledge_dir, footstep, encounter</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 5x5 Seamless Verification Grid */}
            <div className="rounded-xl border border-white/10 bg-[#10171B] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-50">
                  5×5 Seamless Repeat Tests (80×80 Native · Displayed 2×)
                </h3>
                <p className="text-xs text-slate-400">
                  Every repeating tile wraps identically across 25 adjacent cells with zero visible borders or seams.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {pilotBundle.tileset.seamTests.map((seam) => (
                  <div
                    key={seam.id}
                    className="rounded-lg border border-white/10 bg-[#0B1013] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{seam.label}</span>
                      <span className="font-mono text-emerald-300">80×80</span>
                    </div>
                    <div className="flex items-end gap-3">
                      <div>
                        <p className="text-[10px] font-mono text-slate-400 mb-1">1× Tile</p>
                        <PixelImage buffer={seam.tile} scale={2} alt={seam.label} className="border border-white/10" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-slate-400 mb-1">5×5 Seamless</p>
                        <PixelImage buffer={seam.test5x5} scale={2} alt={`${seam.label} 5x5`} className="border border-white/10" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: PROPS */}
        {activeTab === 'props' && pilotBundle && (
          <section className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-[#10171B] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-50">
                  Sect & Shrine Landmarks & Animated Props (12 Assets)
                </h2>
                <p className="text-xs text-slate-400">
                  All sizes in 16px multiples · Bottom-center anchor · 1px tinted dark outline (no #000000) · Includes 80×80×6 Rift Gate & 4-frame animated lantern/fountain/censer.
                </p>
              </div>
              <img
                src="/api/original?path=assets%2F04_props_and_architecture%2Fsect_settlement_landmarks.jpg"
                alt="Original sect_settlement_landmarks.jpg"
                className="h-14 w-20 rounded border border-white/10 object-cover"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pilotBundle.props.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border border-white/10 bg-[#10171B] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">{pr.name}</h3>
                        <p className="text-[11px] font-mono text-teal-300">{pr.id}.png</p>
                      </div>
                      {pr.frames > 1 && (
                        <span className="rounded bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 text-[10px] font-mono text-cyan-200">
                          {pr.frames}F @ {pr.fps}fps
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-end justify-center gap-4 min-h-[140px] rounded-lg border border-white/10 bg-[#182226] p-3 overflow-auto">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] font-mono text-slate-400">1×</span>
                      <AnimatedPropPreview prop={pr} scale={1} />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] font-mono text-slate-400">2× Animated</span>
                      <AnimatedPropPreview prop={pr} scale={2} />
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 space-y-0.5 border-t border-white/5 pt-2">
                    <p>
                      PNG: {pr.width}×{pr.height} · Frame: {pr.frameWidth}×{pr.frameHeight}
                    </p>
                    <p>
                      Anchor (bottom-center): ({pr.anchorX}, {pr.anchorY})
                    </p>
                    <p>
                      Footprint: {pr.footprintTiles.width}×{pr.footprintTiles.height} tiles ({pr.blockedOffsets.length} blocked) · {pr.paletteHex.length} colors
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: LIVE 480x270 PLAYABLE OVERWORLD */}
        {activeTab === 'live' && pilotBundle && (
          <LiveOverworldPreview
            tileset={pilotBundle.tileset}
            characters={pilotBundle.characters}
            props={pilotBundle.props}
          />
        )}

        {/* TAB 6: GODOT PACK & .TRES INSPECTOR */}
        {activeTab === 'pack' && pilotBundle && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#10171B] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-100">
                  Generated Godot Pack Files ({packFiles.length} + Originals)
                </h2>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={zipDownloading}
                  className="inline-flex items-center gap-1.5 rounded bg-teal-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-teal-300 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download ZIP
                </button>
              </div>
              <div className="max-h-[480px] overflow-y-auto space-y-1 pr-1 font-mono text-[11px]">
                {packFiles.map((f) => (
                  <div
                    key={f.path}
                    className="flex items-center justify-between gap-2 rounded border border-white/5 bg-[#0B1013] px-2.5 py-1.5"
                  >
                    <span className="truncate text-slate-200" title={f.path}>
                      {f.path}
                    </span>
                    <span className="shrink-0 text-slate-400">{formatBytes(f.byteLength)}</span>
                  </div>
                ))}
                <div className="rounded border border-amber-400/20 bg-amber-950/20 px-2.5 py-2 text-amber-200">
                  + godot_pack/originals/* ({originalsScope === 'all' ? `${inventory?.primaryKitFiles ?? 545} untouched kit files` : '8 untouched pilot files'})
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#10171B] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100">
                  Godot 4.3+ Resource (.tres) Inspector
                </h2>
                <select
                  value={selectedTresTab}
                  onChange={(e) => setSelectedTresTab(e.target.value)}
                  className="rounded border border-white/15 bg-[#0B1013] px-2.5 py-1 text-xs font-mono text-slate-200"
                >
                  <option value="sword_jian">sword_jian.tres (TileSet + 3×47 Autotiles)</option>
                  {pilotBundle.characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}.tres (SpriteFrames)
                    </option>
                  ))}
                </select>
              </div>
              <pre className="max-h-[480px] overflow-auto rounded-lg border border-white/10 bg-[#070A0C] p-3 text-[11px] font-mono text-teal-200/90 leading-relaxed">
                {activeTresPreview}
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileArchive,
  FolderOpen,
  Gamepad2,
  Layers,
  Loader2,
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
  ConvertedCharacterResult,
  Direction,
  convertAllCharacters,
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
  downloadCharactersZip,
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
    const totalCols = Math.max(1, character.cols || 8);
    const draw = () => {
      const col = playing ? frameRef.current % totalCols : 0;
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
      frameRef.current = (frameRef.current + 1) % totalCols;
      draw();
    }, 100); // 10 fps smooth 8-frame gait loop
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
  const [charBatchFilter, setCharBatchFilter] = useState<'all' | 'remaining' | 'pilot'>('all');
  const [selectedTresTab, setSelectedTresTab] = useState<string>('sword_jian');

  const [zipDownloading, setZipDownloading] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [charZipDownloading, setCharZipDownloading] = useState(false);
  const [charZipScope, setCharZipScope] = useState<'remaining' | 'all' | null>(null);
  const [charZipProgress, setCharZipProgress] = useState(0);
  const [zipError, setZipError] = useState<string | null>(null);

  const runPipeline = async () => {
    setConverting(true);
    setConvertError(null);
    try {
      const [tileset, characters, propsRes] = await Promise.all([
        convertSwordJianTileset(),
        convertAllCharacters('256x256'),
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

    runPipeline();
  }, []);

  const handleDownloadZip = async () => {
    if (packFiles.length === 0 || zipDownloading) return;
    setZipDownloading(true);
    setZipProgress(2);
    setZipError(null);
    try {
      await downloadGodotPackZip(packFiles, (pct) => {
        setZipProgress(pct);
      });
      setZipProgress(100);
      await new Promise((r) => setTimeout(r, 220));
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'ZIP download failed');
    } finally {
      setZipDownloading(false);
      setZipProgress(0);
    }
  };

  const remainingCharacters = useMemo(
    () => (pilotBundle?.characters ?? []).filter((c) => c.batch === 'remaining'),
    [pilotBundle]
  );

  const pilotCharacters = useMemo(
    () => (pilotBundle?.characters ?? []).filter((c) => c.batch !== 'remaining'),
    [pilotBundle]
  );

  const displayedCharacters = useMemo(() => {
    if (!pilotBundle) return [];
    if (charBatchFilter === 'remaining') return remainingCharacters;
    if (charBatchFilter === 'pilot') return pilotCharacters;
    // Show remaining newly generated characters first, followed by pilot characters
    return [...remainingCharacters, ...pilotCharacters];
  }, [pilotBundle, charBatchFilter, remainingCharacters, pilotCharacters]);

  const handleDownloadCharactersZip = async (scope: 'remaining' | 'all') => {
    const list = scope === 'remaining' ? remainingCharacters : (pilotBundle?.characters ?? []);
    if (list.length === 0 || charZipDownloading) return;
    setCharZipDownloading(true);
    setCharZipScope(scope);
    setCharZipProgress(4);
    setZipError(null);
    try {
      const filename =
        scope === 'remaining'
          ? 'tianxu_remaining_characters_256x256.zip'
          : 'tianxu_all_characters_256x256.zip';
      await downloadCharactersZip(
        list,
        filename,
        scope === 'remaining' ? 'remaining_characters' : 'all_characters',
        (pct) => setCharZipProgress(pct)
      );
      setCharZipProgress(100);
      await new Promise((r) => setTimeout(r, 220));
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'Character ZIP download failed');
    } finally {
      setCharZipDownloading(false);
      setCharZipScope(null);
      setCharZipProgress(0);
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
                256×256 Ultra HD · 8×4 Seamless Human Walk · 2048×1024 Sprite Sheets
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-teal-400/30 bg-teal-400/10 px-3 py-2 text-xs font-mono font-semibold text-teal-300">
              256×256 (8×4 · 2048×1024)
            </span>
            <button
              type="button"
              onClick={() => runPipeline()}
              disabled={converting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#141D21] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${converting ? 'animate-spin' : ''}`} />
              Re-run Generator
            </button>
            <button
              type="button"
              onClick={() => handleDownloadCharactersZip('remaining')}
              disabled={remainingCharacters.length === 0 || (charZipDownloading && charZipScope !== 'remaining')}
              data-testid="download-remaining-characters-zip"
              className={`relative overflow-hidden inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                charZipDownloading && charZipScope === 'remaining'
                  ? 'border-teal-400/60 bg-[#0D2125] text-teal-100 cursor-wait'
                  : 'border-teal-400/40 bg-[#13262A] text-teal-200 hover:bg-[#193338] disabled:opacity-50 cursor-pointer'
              }`}
            >
              {charZipDownloading && charZipScope === 'remaining' && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-teal-400/25 transition-all duration-150"
                    style={{ width: `${charZipProgress}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] bg-teal-400 transition-all duration-150"
                    style={{ width: `${charZipProgress}%` }}
                  />
                </>
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {charZipDownloading && charZipScope === 'remaining' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-300" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {charZipDownloading && charZipScope === 'remaining'
                  ? `Packing Characters... ${charZipProgress}%`
                  : 'Download Remaining Characters (.zip)'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={packFiles.length === 0}
              data-testid="download-full-godot-pack-zip"
              className={`relative overflow-hidden inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                zipDownloading
                  ? 'border border-teal-400/60 bg-[#0E2E2B] text-teal-50 cursor-wait'
                  : 'bg-teal-400 text-slate-950 hover:bg-teal-300 disabled:opacity-50 cursor-pointer'
              }`}
            >
              {zipDownloading && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-teal-500/50 transition-all duration-150"
                    style={{ width: `${zipProgress}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] bg-teal-300 transition-all duration-150"
                    style={{ width: `${zipProgress}%` }}
                  />
                </>
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {zipDownloading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-200" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {zipDownloading ? `Packaging ZIP... ${zipProgress}%` : 'Download Full Godot Pack (.zip)'}
              </span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1360px] px-5 flex items-center gap-1 overflow-x-auto border-t border-white/5">
          {[
            { id: 'overview', label: '1. Inventory & Validation', icon: ShieldCheck },
            {
              id: 'characters',
              label: `2. Characters (${pilotBundle?.characters.length ?? 10} Sheets)`,
              icon: Users,
            },
            { id: 'tileset', label: '3. Sword Jian Tileset (47-Tile)', icon: Layers },
            { id: 'props', label: '4. Sect & Shrine Props (12)', icon: FolderOpen },
            { id: 'live', label: '5. Live Overworld (256×256 HD)', icon: Gamepad2 },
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
        {/* Character Roster & Export Banner */}
        <section className="rounded-xl border border-teal-400/25 bg-teal-950/20 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              All Character Sprites Generated · 256×256 (8×4)
            </p>
            <p className="text-sm text-slate-200">
              Converted <span className="font-semibold text-white">5 Pilot Characters</span> (Jian Qingxuan + Sword Disciples) and{' '}
              <span className="font-semibold text-white">5 Remaining Characters</span> (Su Lanqing + Azure Cloud Disciples C017–C020). All{' '}
              <span className="font-mono text-teal-200">{inventory?.primaryKitFiles ?? '...'}</span>{' '}
              original files remain untouched.
            </p>
            <p className="text-xs text-slate-400">
              Use <span className="text-teal-300">Download Remaining Characters (.zip)</span> for just the newly generated character sheets & .tres files, or download the full generated pack.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-white/10 bg-[#10171B] px-3 py-2 text-xs font-mono text-teal-200">
            Generated ZIP: {packFiles.length} files only (no originals)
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
                    Verified on actual exported RGBA PNG bytes, palette counts, character y=255 baselines, and 5×5 tile seams.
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
                  All Character Sprites · 256×256 Frames (8×4 Seamless Human Walk)
                </h2>
                <p className="text-xs text-slate-400">
                  Rows (4): Down, Left, Right, Up · Cols (8): Idle Stand + 7 Continuous Stride Phases · Faithful Gongbi Colors (≤32 HD palette)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${pilotBundle.characters.length})` },
                    { id: 'remaining', label: `Remaining (${remainingCharacters.length})` },
                    { id: 'pilot', label: `Pilot (${pilotCharacters.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCharBatchFilter(f.id)}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                      charBatchFilter === f.id
                        ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 font-semibold'
                        : 'bg-[#0B1013] text-slate-300 border border-white/10'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <span className="h-4 w-px bg-white/10 mx-1" />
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
                <button
                  type="button"
                  onClick={() => handleDownloadCharactersZip('remaining')}
                  disabled={remainingCharacters.length === 0 || (charZipDownloading && charZipScope !== 'remaining')}
                  className={`relative overflow-hidden inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition-colors ${
                    charZipDownloading && charZipScope === 'remaining'
                      ? 'border border-teal-400/60 bg-[#0E2E2B] text-teal-50 cursor-wait'
                      : 'bg-teal-400 text-slate-950 hover:bg-teal-300 disabled:opacity-50 cursor-pointer'
                  }`}
                >
                  {charZipDownloading && charZipScope === 'remaining' && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-teal-500/50 transition-all duration-150"
                        style={{ width: `${charZipProgress}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-[2px] bg-teal-300 transition-all duration-150"
                        style={{ width: `${charZipProgress}%` }}
                      />
                    </>
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {charZipDownloading && charZipScope === 'remaining' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-200" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {charZipDownloading && charZipScope === 'remaining'
                      ? `Packing... ${charZipProgress}%`
                      : 'Remaining (.zip)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCharactersZip('all')}
                  disabled={pilotBundle.characters.length === 0 || (charZipDownloading && charZipScope !== 'all')}
                  data-testid="download-all-characters-zip"
                  className={`relative overflow-hidden inline-flex items-center gap-1.5 rounded border px-3 py-1 text-xs font-semibold transition-colors ${
                    charZipDownloading && charZipScope === 'all'
                      ? 'border-teal-400/60 bg-[#0D2125] text-teal-100 cursor-wait'
                      : 'border-teal-400/40 bg-[#13262A] text-teal-200 hover:bg-[#193338] disabled:opacity-50 cursor-pointer'
                  }`}
                >
                  {charZipDownloading && charZipScope === 'all' && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-teal-400/25 transition-all duration-150"
                        style={{ width: `${charZipProgress}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-[2px] bg-teal-400 transition-all duration-150"
                        style={{ width: `${charZipProgress}%` }}
                      />
                    </>
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {charZipDownloading && charZipScope === 'all' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-300" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {charZipDownloading && charZipScope === 'all'
                      ? `Packing... ${charZipProgress}%`
                      : `All ${pilotBundle.characters.length} (.zip)`}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {displayedCharacters.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl border border-white/10 bg-[#10171B] p-4 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-50">{ch.name}</h3>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-mono uppercase ${
                            ch.batch === 'remaining'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-700/40 text-slate-300 border border-white/10'
                          }`}
                        >
                          {ch.batch === 'remaining' ? 'Remaining Batch' : 'Pilot'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{ch.role}</p>
                      <p className="text-[11px] font-mono text-teal-300 mt-1">
                        {ch.id}.png · {ch.sheet.width}×{ch.sheet.height} ({ch.cols}×{ch.rows} of {ch.frameWidth}×{ch.frameHeight}) · {ch.paletteHex.length} colors
                      </p>
                    </div>
                    <img
                      src={`/api/original?path=${encodeURIComponent(ch.sourcePath)}`}
                      alt={`Original ${ch.name}`}
                      className="h-16 w-16 rounded border border-white/10 object-contain bg-white/95 shrink-0"
                    />
                  </div>

                  <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#1C262B] p-4">
                    <div className="flex flex-wrap items-end gap-5">
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[11px] font-mono text-slate-300">Walk ({charDir} · {ch.frameWidth}×{ch.frameHeight})</span>
                        <div className="p-2 rounded bg-[#D8C9B5]/20 border border-white/10">
                          <AnimatedCharacterPreview
                            character={ch}
                            dir={charDir}
                            playing={charPlaying}
                            scale={ch.frameWidth >= 128 ? 1 : 4}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-1.5 overflow-x-auto">
                      <span className="text-[11px] font-mono text-slate-300">
                        Full {ch.cols}×{ch.rows} Sheet ({ch.sheet.width}×{ch.sheet.height}px)
                      </span>
                      <div className="p-1.5 rounded bg-[#0B1013] border border-white/10 overflow-auto max-w-full">
                        <PixelImage
                          buffer={ch.sheet}
                          scale={ch.sheet.width >= 1800 ? 0.28 : ch.sheet.width >= 1000 ? 0.42 : ch.frameWidth === 32 ? 1 : 2}
                          alt={`${ch.name} ${ch.cols}x${ch.rows} sheet`}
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
                  Generated Godot Pack Files ({packFiles.length})
                </h2>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={packFiles.length === 0}
                  className={`relative overflow-hidden inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    zipDownloading
                      ? 'border border-teal-400/60 bg-[#0E2E2B] text-teal-50 cursor-wait'
                      : 'bg-teal-400 text-slate-950 hover:bg-teal-300 disabled:opacity-50 cursor-pointer'
                  }`}
                >
                  {zipDownloading && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-teal-500/50 transition-all duration-150"
                        style={{ width: `${zipProgress}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-[2px] bg-teal-300 transition-all duration-150"
                        style={{ width: `${zipProgress}%` }}
                      />
                    </>
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {zipDownloading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-200" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {zipDownloading ? `Packaging... ${zipProgress}%` : 'Download ZIP'}
                  </span>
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

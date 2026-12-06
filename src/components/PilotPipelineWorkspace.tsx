import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileCode2,
  FolderArchive,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CharacterDetailMode,
  CharacterRowKey,
  ConvertedCharacterResult,
} from '../pipeline/characterConverter';
import { ConvertedPropResult } from '../pipeline/propsConverter';
import { ConvertedTilesetResult } from '../pipeline/tilesetConverter';
import { PackFileEntry } from '../pipeline/packBuilder';
import { bufferToPngDataUrl } from '../pipeline/pixelCore';
import { PilotBundleData, ValidationReport } from '../pipeline/validator';
import { isInGodotFolder } from '../utils/assetVisibility';
import { PixelBufferCanvas } from './PixelBufferCanvas';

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

export interface InventoryResponse {
  totalFiles: number;
  primaryKitFiles: number;
  pilotSourceCount: number;
  countsByCategory: Record<string, { count: number; totalBytes: number }>;
  items: InventoryItem[];
}

interface PilotPipelineWorkspaceProps {
  loading: boolean;
  error: string | null;
  tileSize: 16 | 32;
  detailMode: CharacterDetailMode;
  onChangePreset: (tileSize: 16 | 32, charMode: CharacterDetailMode) => void;
  bundle: PilotBundleData | null;
  report: ValidationReport | null;
  packFiles: PackFileEntry[];
  inventory: InventoryResponse | null;
  originalsScope: 'all' | 'pilot';
  onChangeOriginalsScope: (scope: 'all' | 'pilot') => void;
  onRebuild: () => void;
  onExportZip: () => void;
  exporting: boolean;
  exportError: string | null;
}

type PipelineTab = 'characters' | 'tileset' | 'props' | 'validation' | 'inventory';

const CHARACTER_ROWS: CharacterRowKey[] = ['down', 'left', 'right', 'up', 'action'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadBase64File(base64: string, filename: string, mime: string) {
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadTextFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadDataUrl(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function decodeUtf8Base64(b64: string): string {
  try {
    const raw = atob(b64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

export const PilotPipelineWorkspace: React.FC<PilotPipelineWorkspaceProps> = ({
  loading,
  error,
  tileSize,
  detailMode,
  onChangePreset,
  bundle,
  report,
  packFiles,
  inventory,
  originalsScope,
  onChangeOriginalsScope,
  onRebuild,
  onExportZip,
  exporting,
  exportError,
}) => {
  const [activeTab, setActiveTab] = useState<PipelineTab>('characters');

  // Characters inspector state
  const [selectedCharId, setSelectedCharId] = useState<string>('jian_qingxuan');
  const [previewDir, setPreviewDir] = useState<CharacterRowKey>('down');
  const [isWalking, setIsWalking] = useState<boolean>(true);
  const [showCharTres, setShowCharTres] = useState<boolean>(false);
  const [assistState, setAssistState] = useState<{
    loading: boolean;
    charId: string | null;
    imageDataUrl: string | null;
    error: string | null;
  }>({ loading: false, charId: null, imageDataUrl: null, error: null });

  // Tileset inspector state
  const [atlasZoom, setAtlasZoom] = useState<1 | 2 | 4>(1);
  const [showTilesetTres, setShowTilesetTres] = useState<boolean>(false);

  // Validation & Pack state
  const [expandedChecks, setExpandedChecks] = useState<Record<number, boolean>>({
    1: true,
    3: true,
    4: true,
  });
  const [selectedPackPath, setSelectedPackPath] = useState<string>(
    'godot_pack/manifest.json'
  );

  // Repository Inventory state
  const [invSearch, setInvSearch] = useState<string>('');
  const [invCategory, setInvCategory] = useState<string>('all');
  const [invPilotOnly, setInvPilotOnly] = useState<boolean>(false);
  const [previewInvItem, setPreviewInvItem] = useState<InventoryItem | null>(null);

  const selectedChar: ConvertedCharacterResult | null = useMemo(() => {
    if (!bundle || bundle.characters.length === 0) return null;
    return (
      bundle.characters.find((c) => c.id === selectedCharId) ?? bundle.characters[0]
    );
  }, [bundle, selectedCharId]);

  const filteredInventory = useMemo(() => {
    if (!inventory) return [];
    const q = invSearch.trim().toLowerCase();
    return inventory.items.filter((item) => {
      if (invPilotOnly && !item.inPilotScope) return false;
      if (invCategory !== 'all' && item.category !== invCategory) return false;
      if (q && !item.path.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [inventory, invSearch, invCategory, invPilotOnly]);

  const selectedTextFile = useMemo(() => {
    const entry = packFiles.find((f) => f.path === selectedPackPath);
    if (!entry || entry.kind === 'png') return null;
    return { entry, text: decodeUtf8Base64(entry.base64) };
  }, [packFiles, selectedPackPath]);

  const handleGenerateAssistView = async (ch: ConvertedCharacterResult) => {
    setAssistState({
      loading: true,
      charId: ch.id,
      imageDataUrl: null,
      error: null,
    });
    try {
      const prompt =
        'Create a clean 3-view orthogonal pixel-art turnaround reference sheet (front, side profile, and back silhouette) preserving the exact robe colors, jade hair crown/ornament, and sword silhouette of this Xianxia character on a flat plain light background.';
      const res = await fetch('/api/gemini/assist-view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourcePath: ch.sourcePath,
          prompt,
        }),
      });
      const json = (await res.json()) as {
        mimeType?: string;
        base64?: string;
        error?: string;
      };
      if (!res.ok || !json.base64) {
        throw new Error(json.error || 'View-assist request failed');
      }
      setAssistState({
        loading: false,
        charId: ch.id,
        imageDataUrl: `data:${json.mimeType || 'image/png'};base64,${json.base64}`,
        error: null,
      });
    } catch (err) {
      setAssistState({
        loading: false,
        charId: ch.id,
        imageDataUrl: null,
        error: err instanceof Error ? err.message : 'Unable to generate view assist',
      });
    }
  };

  const passedChecks = report
    ? report.checks.filter((c) => c.status === 'PASS').length
    : 0;
  const totalChecks = report ? report.checks.length : 6;

  return (
    <section id="pipeline" className="space-y-6">
      {/* Workspace Header & KPI Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-teal-400">
            Godot 4.3+ Conversion Pipeline
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Pilot Asset Workbench &amp; Pack Validator
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            High-detail pixel conversion directly from untouched Xianxia Gongbi art into Godot
            4.3+ SpriteFrames, 3×3 Minimal blob TileSets, and grid-snapped animated props.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-slate-700/80 bg-[#121A1E] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onChangePreset(32, '256x256')}
              className={`px-2.5 py-1.5 rounded font-mono transition-colors ${
                tileSize === 32
                  ? 'bg-teal-500/20 text-teal-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              5× HD (32px Tile)
            </button>
            <button
              type="button"
              onClick={() =>
                onChangePreset(
                  16,
                  detailMode === '256x256' || detailMode === '48x64' ? '16x32' : detailMode
                )
              }
              className={`px-2.5 py-1.5 rounded font-mono transition-colors ${
                tileSize === 16
                  ? 'bg-teal-500/20 text-teal-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Classic (16px Tile)
            </button>
          </div>

          <div className="inline-flex items-center rounded-md border border-slate-700/80 bg-[#121A1E] p-0.5 text-xs">
            {(['256x256', '48x64', '32x48', '32x32', '16x32'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangePreset(tileSize, m)}
                className={`px-2.5 py-1.5 rounded font-mono transition-colors ${
                  detailMode === m
                    ? 'bg-teal-500/20 text-teal-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.replace('x', '×')}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRebuild}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-700 bg-[#121A1E] hover:bg-slate-800 text-xs font-medium text-slate-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Rebuild Pack
          </button>

          <button
            type="button"
            onClick={onExportZip}
            disabled={loading || exporting || !bundle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-teal-500 hover:bg-teal-400 text-[#071114] text-xs font-semibold disabled:opacity-50 transition-colors"
          >
            <FolderArchive className="w-3.5 h-3.5" />
            {exporting ? 'Packaging ZIP...' : 'Export Godot Pack (.zip)'}
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-800 bg-[#11191D] px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Repository Sources
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-100">
              {inventory ? inventory.totalFiles : '—'}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {inventory
                ? `${inventory.primaryKitFiles} kit · ${inventory.pilotSourceCount} pilot`
                : 'Scanning disk...'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#11191D] px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Converted Pilot Output
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-100">
              {bundle ? `${bundle.characters.length + 1 + bundle.props.length}` : '—'}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {bundle
                ? `5 chars · 141 autotiles · ${bundle.props.length} props`
                : 'Building assets...'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#11191D] px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            QA Validation Gates
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-xl font-semibold ${
                report?.allPassed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {report ? `${passedChecks}/${totalChecks}` : '—'}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {report ? `${report.attemptsUsed}/3 passes · binary alpha` : 'Pending'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#11191D] px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Target Pixel Grid
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-100">
              480×270
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {bundle?.tileset.tileSize ?? tileSize}px tile · {detailMode.replace('x', '×')} char ·{' '}
              {packFiles.length} files
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200 flex items-center justify-between gap-4">
          <span>Pipeline build failed: {error}</span>
          <button
            type="button"
            onClick={onRebuild}
            className="px-3 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-xs font-medium text-rose-100 shrink-0"
          >
            Retry Build
          </button>
        </div>
      )}

      {exportError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          ZIP export error: {exportError}
        </div>
      )}

      {/* Segmented Pipeline Sub-Tabs */}
      <div className="border-b border-slate-800 flex items-center gap-1 overflow-x-auto">
        {(
          [
            { id: 'characters', label: 'Characters (5)', icon: Sparkles },
            { id: 'tileset', label: 'Tileset (Sword Jian)', icon: Grid3X3 },
            { id: 'props', label: 'Props (12)', icon: Layers },
            { id: 'validation', label: 'Validation & Pack', icon: ShieldCheck },
            { id: 'inventory', label: 'Repository Inventory', icon: ImageIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? 'border-teal-400 text-teal-300 bg-[#121C21]'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {loading && !bundle ? (
        <div className="rounded-xl border border-slate-800 bg-[#10181C] p-12 text-center text-sm text-slate-400">
          Extracting Gongbi color palettes and generating pixel buffers...
        </div>
      ) : null}

      {/* 1. CHARACTERS TAB */}
      {activeTab === 'characters' && bundle && selectedChar && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {bundle.characters.map((ch) => {
              const active = ch.id === selectedChar.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedCharId(ch.id)}
                  className={`px-3 py-2 rounded-md border text-left transition-colors ${
                    active
                      ? 'border-teal-500/70 bg-teal-500/10 text-slate-100'
                      : 'border-slate-800 bg-[#11191D] text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{ch.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {ch.role} · {ch.paletteHex.length}/16 colors
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Original Source Panel (only shown when source resides in a *_godot folder) */}
            <div className="xl:col-span-4 rounded-xl border border-slate-800 bg-[#10181C] p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Source Reference (_godot folders only)
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">Filtered</span>
                </div>
                {(() => {
                  const godotRefPath = isInGodotFolder(selectedChar.sourcePath)
                    ? selectedChar.sourcePath
                    : inventory?.items.find(
                        (i) =>
                          i.path ===
                          `assets/characters_godot/${selectedChar.id}/${selectedChar.id}.png`
                      )?.path ?? null;
                  if (godotRefPath) {
                    return (
                      <>
                        <div className="rounded-lg border border-slate-800 bg-[#0A0F12] overflow-hidden flex items-center justify-center h-64 p-4">
                          <img
                            src={`/api/original?path=${encodeURIComponent(godotRefPath)}`}
                            alt={selectedChar.name}
                            style={{ imageRendering: 'pixelated' }}
                            className="h-full w-auto object-contain"
                          />
                        </div>
                        <p className="mt-2 text-[11px] font-mono text-slate-400 break-all">
                          {godotRefPath}
                        </p>
                      </>
                    );
                  }
                  return (
                    <div className="rounded-lg border border-dashed border-slate-800 bg-[#0A0F12] h-64 flex items-center justify-center p-4 text-center text-xs text-slate-400">
                      Hidden by folder visibility rule (source folder has no &quot;_godot&quot; in its name).
                    </div>
                  );
                })()}
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => handleGenerateAssistView(selectedChar)}
                  disabled={assistState.loading}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs font-medium text-slate-200 disabled:opacity-50 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  {assistState.loading && assistState.charId === selectedChar.id
                    ? 'Generating 3-View Turnaround...'
                    : 'Generate Back/Side View Assist'}
                </button>
                {assistState.charId === selectedChar.id && assistState.error && (
                  <p className="text-[11px] text-amber-300 leading-relaxed">
                    {assistState.error}
                  </p>
                )}
                {assistState.charId === selectedChar.id && assistState.imageDataUrl && (
                  <div className="rounded-lg border border-slate-700 bg-[#0A0F12] p-2">
                    <div className="text-[11px] font-mono text-teal-300 mb-1.5">
                      Turnaround View Reference
                    </div>
                    <img
                      src={assistState.imageDataUrl}
                      alt={`${selectedChar.name} turnaround reference`}
                      className="w-full max-h-48 object-contain rounded"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Live Animated Preview & Full Sheet */}
            <div className="xl:col-span-8 rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    {selectedChar.name} — Godot SpriteFrames ({selectedChar.frameWidth}×
                    {selectedChar.frameHeight} frame · {selectedChar.sheet.width}×
                    {selectedChar.sheet.height} sheet)
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Rows: down / left / right / up / action · Cols: stand / left_step / stand / right_step / ready ·
                    Anchor: bottom-center ({Math.floor(selectedChar.frameWidth / 2)},{' '}
                    {selectedChar.frameHeight})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadDataUrl(
                        bufferToPngDataUrl(selectedChar.sheet),
                        `${selectedChar.id}.png`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(selectedChar.tresContent, `${selectedChar.id}.tres`)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs text-slate-200"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    .tres
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* Animated Direction Turntable */}
                <div className="rounded-lg border border-slate-800 bg-[#0A0F12] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      Live{' '}
                      {selectedChar.frameWidth >= 200
                        ? '1× (256px)'
                        : selectedChar.frameHeight >= 64
                          ? '3×'
                          : selectedChar.frameWidth === 16
                            ? '4×'
                            : '3×'}{' '}
                      Sprite Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsWalking((w) => !w)}
                      className="px-2.5 py-1 rounded border border-slate-700 bg-[#152026] text-[11px] font-mono text-teal-300 hover:bg-slate-800"
                    >
                      {previewDir === 'action'
                        ? isWalking
                          ? 'Action (5f @ 8fps)'
                          : 'Action Frame 0'
                        : isWalking
                          ? 'Walk (8 fps)'
                          : 'Idle (Frame 0)'}
                    </button>
                  </div>

                  <div className="flex items-center justify-center py-6 border border-slate-800/80 rounded bg-[#070B0D]">
                    <PixelBufferCanvas
                      buffer={selectedChar.sheet}
                      frameWidth={selectedChar.frameWidth}
                      frameHeight={selectedChar.frameHeight}
                      row={CHARACTER_ROWS.indexOf(previewDir)}
                      animateCols={
                        isWalking
                          ? previewDir === 'action'
                            ? [0, 1, 2, 3, 4]
                            : [0, 1, 2, 3]
                          : [0]
                      }
                      fps={8}
                      scale={
                        selectedChar.frameWidth >= 200
                          ? 1
                          : selectedChar.frameHeight >= 64
                            ? 3
                            : selectedChar.frameWidth === 16
                              ? 4
                              : 3
                      }
                      alt={`${selectedChar.name} ${previewDir}`}
                    />
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {CHARACTER_ROWS.map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setPreviewDir(dir)}
                        className={`py-1.5 rounded text-xs font-mono capitalize border transition-colors ${
                          previewDir === dir
                            ? 'border-teal-500/70 bg-teal-500/20 text-teal-200'
                            : 'border-slate-800 bg-[#121A1E] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Full 5x5 Sheet Matrix */}
                <div className="rounded-lg border border-slate-800 bg-[#0A0F12] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      Full {selectedChar.cols}×{selectedChar.rows} Sprite Sheet
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      {selectedChar.sheet.width}×{selectedChar.sheet.height}px
                    </span>
                  </div>
                  <div className="flex items-center justify-center p-4 border border-slate-800/80 rounded bg-[#070B0D] overflow-auto">
                    <PixelBufferCanvas
                      buffer={selectedChar.sheet}
                      scale={
                        selectedChar.sheet.width >= 1000
                          ? 0.25
                          : selectedChar.sheet.width >= 128
                            ? 1
                            : 2
                      }
                      alt={`${selectedChar.id} sprite sheet`}
                    />
                  </div>
                </div>
              </div>

              {/* Palette Strip */}
              <div className="border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">
                    Quantized Palette ({selectedChar.paletteHex.length}/16 colors, non-black outlines)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedChar.paletteHex.map((hex) => (
                    <div
                      key={hex}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-slate-800 bg-[#0B1114]"
                    >
                      <span
                        className="w-3 h-3 rounded-xs border border-white/15 shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-[11px] font-mono text-slate-300">{hex}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Collapsible .tres Viewer */}
              <div className="border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCharTres((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-teal-300"
                >
                  {showCharTres ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  Inspect {selectedChar.id}.tres (Godot SpriteFrames Resource)
                </button>
                {showCharTres && (
                  <pre className="mt-2 max-h-60 overflow-auto rounded-lg border border-slate-800 bg-[#080D10] p-3 text-[11px] font-mono text-slate-300 leading-relaxed">
                    {selectedChar.tresContent}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. TILESET TAB */}
      {activeTab === 'tileset' && bundle && (
        <TilesetInspectorPanel
          tileset={bundle.tileset}
          godotAtlasRefPath={
            inventory?.items.find(
              (i) => i.path === 'assets/tilesets_godot/sword_jian/sword_jian_atlas.png'
            )?.path ?? null
          }
          atlasZoom={atlasZoom}
          onChangeAtlasZoom={setAtlasZoom}
          showTres={showTilesetTres}
          onToggleTres={() => setShowTilesetTres((v) => !v)}
        />
      )}

      {/* 3. PROPS TAB */}
      {activeTab === 'props' && bundle && (
        <PropsInspectorPanel props={bundle.props} />
      )}

      {/* 4. VALIDATION & PACK TAB */}
      {activeTab === 'validation' && report && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-xl border border-slate-800 bg-[#10181C] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  6-Gate Godot Import Verification
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Passes used: {report.attemptsUsed}/3 · Overall:{' '}
                  {report.allPassed ? 'ALL CHECKS PASSED' : 'ACTION REQUIRED'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const rep = packFiles.find(
                    (f) => f.path === 'godot_pack/validation_report.txt'
                  );
                  if (rep) downloadBase64File(rep.base64, 'validation_report.txt', 'text/plain');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs text-slate-200"
              >
                <Download className="w-3.5 h-3.5" />
                validation_report.txt
              </button>
            </div>

            {report.checks.map((chk) => {
              const isOpen = !!expandedChecks[chk.id];
              return (
                <div
                  key={chk.id}
                  className="rounded-xl border border-slate-800 bg-[#10181C] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedChecks((prev) => ({ ...prev, [chk.id]: !prev[chk.id] }))
                    }
                    className="w-full px-4 py-3 flex items-start justify-between gap-3 text-left hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="flex items-start gap-2.5">
                      {chk.status === 'PASS' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-semibold text-slate-100">
                          {chk.id}. {chk.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{chk.summary}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {isOpen ? 'Hide' : 'Details'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 bg-[#0B1114] px-4 py-2.5 space-y-1">
                      {chk.details.map((d, idx) => (
                        <div key={idx} className="text-[11px] font-mono text-slate-300">
                          • {d}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="xl:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Godot Pack Export Settings
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Exports all converted PNGs, Godot 4.3+ .tres resources, 5×5 seam tests,
                  manifest.json, README.txt, and untouched source files under{' '}
                  <span className="font-mono text-slate-300">godot_pack/originals/</span>.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 block">
                  Untouched Originals Scope in ZIP
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeOriginalsScope('all')}
                    className={`px-3 py-2 rounded-md border text-xs font-medium text-left transition-colors ${
                      originalsScope === 'all'
                        ? 'border-teal-500/70 bg-teal-500/15 text-teal-200'
                        : 'border-slate-800 bg-[#0B1114] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div>All Kit Originals</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {inventory ? `${inventory.primaryKitFiles} files` : 'assets/*'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeOriginalsScope('pilot')}
                    className={`px-3 py-2 rounded-md border text-xs font-medium text-left transition-colors ${
                      originalsScope === 'pilot'
                        ? 'border-teal-500/70 bg-teal-500/15 text-teal-200'
                        : 'border-slate-800 bg-[#0B1114] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div>Pilot Sources Only</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {inventory ? `${inventory.pilotSourceCount} files` : '8 files'}
                    </div>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onExportZip}
                disabled={exporting || !bundle}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-teal-500 hover:bg-teal-400 text-[#071114] text-xs font-semibold disabled:opacity-50 transition-colors"
              >
                <FolderArchive className="w-4 h-4" />
                {exporting ? 'Building ZIP Archive...' : 'Download tianxu_godot_pilot_pack.zip'}
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                  Generated Bundle Files ({packFiles.length})
                </h3>
              </div>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#0B1114]">
                {packFiles.map((f) => (
                  <div
                    key={f.path}
                    className="px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (f.kind !== 'png') setSelectedPackPath(f.path);
                      }}
                      className={`truncate text-left ${
                        f.kind !== 'png'
                          ? f.path === selectedPackPath
                            ? 'text-teal-300 font-semibold'
                            : 'text-slate-300 hover:text-teal-300'
                          : 'text-slate-400 cursor-default'
                      }`}
                    >
                      {f.path}
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-500 tabular-nums">
                        {formatBytes(f.byteLength)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadBase64File(
                            f.base64,
                            f.path.split('/').pop() || 'file',
                            f.kind === 'png' ? 'image/png' : 'text/plain'
                          )
                        }
                        className="text-slate-400 hover:text-teal-300"
                        title={`Download ${f.path}`}
                      >
                        <Download className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {selectedTextFile && (
                <div>
                  <div className="text-[11px] font-mono text-teal-300 mb-1">
                    Preview: {selectedTextFile.entry.path}
                  </div>
                  <pre className="max-h-60 overflow-auto rounded-lg border border-slate-800 bg-[#080D10] p-3 text-[11px] font-mono text-slate-300 leading-relaxed">
                    {selectedTextFile.text}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. REPOSITORY INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {inventory && inventory.totalFiles === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#10181C] p-8 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-200">
                No &quot;_godot&quot; asset folders pulled yet
              </div>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                Assets outside folders containing &quot;_godot&quot; in their name are hidden.
                Share the GitHub repository link to pull the new &quot;_godot&quot; folders from
                assets/.
              </p>
            </div>
          ) : inventory ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {Object.entries(inventory.countsByCategory).map(([cat, stats]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setInvCategory((prev) => (prev === cat ? 'all' : cat))}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      invCategory === cat
                        ? 'border-teal-500/70 bg-teal-500/10'
                        : 'border-slate-800 bg-[#10181C] hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[11px] text-slate-400 truncate" title={cat}>
                      {cat}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between font-mono tabular-nums">
                      <span className="text-sm font-semibold text-slate-100">
                        {stats.count}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatBytes(stats.totalBytes)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className="xl:col-span-8 rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={invSearch}
                        onChange={(e) => setInvSearch(e.target.value)}
                        placeholder="Filter asset paths (e.g. sword_disciple, 03_sword)..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-700 bg-[#0B1114] text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <select
                      value={invCategory}
                      onChange={(e) => setInvCategory(e.target.value)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-700 bg-[#0B1114] text-xs text-slate-200"
                    >
                      <option value="all">All Categories ({inventory.totalFiles})</option>
                      {Object.keys(inventory.countsByCategory).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={invPilotOnly}
                        onChange={(e) => setInvPilotOnly(e.target.checked)}
                        className="accent-teal-400"
                      />
                      Pilot Scope ({inventory.pilotSourceCount})
                    </label>
                  </div>

                  <div className="max-h-96 overflow-auto rounded-lg border border-slate-800 bg-[#0B1114]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="sticky top-0 bg-[#11191D] text-slate-400 font-mono text-[11px] border-b border-slate-800">
                        <tr>
                          <th className="py-2 px-3 font-medium">Asset Path</th>
                          <th className="py-2 px-3 font-medium">Category</th>
                          <th className="py-2 px-3 font-medium text-right">Dims</th>
                          <th className="py-2 px-3 font-medium text-right">Size</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredInventory.slice(0, 200).map((item) => {
                          const selected = previewInvItem?.path === item.path;
                          return (
                            <tr
                              key={item.path}
                              onClick={() => setPreviewInvItem(item)}
                              className={`cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-teal-500/15 text-teal-200'
                                  : 'hover:bg-slate-900/60 text-slate-300'
                              }`}
                            >
                              <td className="py-1.5 px-3 font-mono text-[11px] truncate max-w-[260px]">
                                {item.inPilotScope && (
                                  <span className="text-teal-400 mr-1.5">[PILOT]</span>
                                )}
                                {item.path}
                              </td>
                              <td className="py-1.5 px-3 text-[11px] text-slate-400 truncate max-w-[160px]">
                                {item.category}
                              </td>
                              <td className="py-1.5 px-3 font-mono text-[11px] text-right tabular-nums text-slate-400">
                                {item.width && item.height
                                  ? `${item.width}×${item.height}`
                                  : '—'}
                              </td>
                              <td className="py-1.5 px-3 font-mono text-[11px] text-right tabular-nums text-slate-400">
                                {formatBytes(item.bytes)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {filteredInventory.length > 200 && (
                      <div className="px-3 py-2 text-[11px] font-mono text-slate-500 border-t border-slate-800">
                        Showing first 200 of {filteredInventory.length} matching files. Narrow
                        search to inspect specific items.
                      </div>
                    )}
                  </div>
                </div>

                <div className="xl:col-span-4 rounded-xl border border-slate-800 bg-[#10181C] p-4 flex flex-col justify-between">
                  {previewInvItem ? (
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-100">
                          Original File Preview
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 break-all mt-0.5">
                          {previewInvItem.path}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#0A0F12] h-64 flex items-center justify-center p-2">
                        <img
                          src={`/api/original?path=${encodeURIComponent(previewInvItem.path)}`}
                          alt={previewInvItem.path}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="text-xs font-mono text-slate-300 space-y-1">
                        <div>Category: {previewInvItem.category}</div>
                        <div>
                          Dimensions:{' '}
                          {previewInvItem.width && previewInvItem.height
                            ? `${previewInvItem.width}×${previewInvItem.height}px`
                            : 'Unknown'}
                        </div>
                        <div>File Size: {formatBytes(previewInvItem.bytes)}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center py-12">
                      Select any asset row on the left to inspect the untouched original file.
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#10181C] p-8 text-center text-xs text-slate-400">
              Loading disk asset inventory...
            </div>
          )}
        </div>
      )}
    </section>
  );
};

interface TilesetInspectorPanelProps {
  tileset: ConvertedTilesetResult;
  godotAtlasRefPath: string | null;
  atlasZoom: 1 | 2 | 4;
  onChangeAtlasZoom: (z: 1 | 2 | 4) => void;
  showTres: boolean;
  onToggleTres: () => void;
}

const TilesetInspectorPanel: React.FC<TilesetInspectorPanelProps> = ({
  tileset,
  godotAtlasRefPath,
  atlasZoom,
  onChangeAtlasZoom,
  showTres,
  onToggleTres,
}) => {
  const visibleRefPath = isInGodotFolder(tileset.sourcePath)
    ? tileset.sourcePath
    : godotAtlasRefPath;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Source Sheet (_godot folders only) */}
        <div className="xl:col-span-4 rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">
              Source Tileset (_godot folders only)
            </span>
            <span className="text-[11px] font-mono text-slate-400">Filtered</span>
          </div>
          {visibleRefPath ? (
            <>
              <div className="rounded-lg border border-slate-800 bg-[#0A0F12] overflow-hidden flex items-center justify-center p-2">
                <img
                  src={`/api/original?path=${encodeURIComponent(visibleRefPath)}`}
                  alt="Sword Jian _godot Tileset Reference"
                  style={{ imageRendering: 'pixelated' }}
                  className="max-h-72 w-auto object-contain rounded"
                />
              </div>
              <p className="text-[11px] font-mono text-slate-400 break-all">
                {visibleRefPath}
              </p>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#0A0F12] h-48 flex items-center justify-center p-4 text-center text-xs text-slate-400">
              Hidden by folder visibility rule (source folder has no &quot;_godot&quot; in its name).
            </div>
          )}
          <div className="border-t border-slate-800 pt-2.5 text-xs font-mono text-slate-300 space-y-1">
            <div>3×3 Minimal Autotiles:</div>
            <div className="text-slate-400">
              • ground_to_water: {tileset.autotiles.ground_to_water.length} masks
            </div>
            <div className="text-slate-400">
              • ground_to_path: {tileset.autotiles.ground_to_path.length} masks
            </div>
            <div className="text-slate-400">
              • ground_to_cliff: {tileset.autotiles.ground_to_cliff.length} masks
            </div>
          </div>
        </div>

        {/* Converted Atlas + Palette */}
        <div className="xl:col-span-8 rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                sword_jian_atlas.png — {tileset.atlas.width}×{tileset.atlas.height}px (
                {tileset.tileSize}×{tileset.tileSize} grid, 0px margin/spacing)
              </h3>
              <p className="text-xs font-mono text-slate-400">
                {tileset.paletteHex.length}/32 colors · 4-frame animated shallow &amp; deep water ·
                5 custom data layers
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded border border-slate-700 bg-[#0B1114] p-0.5 text-[11px] font-mono">
                {([1, 2, 4] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onChangeAtlasZoom(z)}
                    className={`px-2 py-1 rounded ${
                      atlasZoom === z ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'
                    }`}
                  >
                    {z}×
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadDataUrl(bufferToPngDataUrl(tileset.atlas), 'sword_jian_atlas.png')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs text-slate-200"
              >
                <Download className="w-3.5 h-3.5" />
                PNG
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile(tileset.tresContent, 'sword_jian.tres')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-700 bg-[#152026] hover:bg-slate-800 text-xs text-slate-200"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                .tres
              </button>
            </div>
          </div>

          <div className="overflow-auto rounded-lg border border-slate-800 bg-[#070B0D] p-3">
            <PixelBufferCanvas
              buffer={tileset.atlas}
              scale={atlasZoom}
              alt="Sword Jian TileSet Atlas"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-300 mb-2">
              Tileset Palette ({tileset.paletteHex.length}/32 colors)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tileset.paletteHex.map((hex) => (
                <div
                  key={hex}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-800 bg-[#0B1114]"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs border border-white/15 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="text-[10px] font-mono text-slate-300">{hex}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={onToggleTres}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-teal-300"
            >
              {showTres ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              Inspect sword_jian.tres (Godot 4.3+ TileSet Resource)
            </button>
            {showTres && (
              <pre className="mt-2 max-h-60 overflow-auto rounded-lg border border-slate-800 bg-[#080D10] p-3 text-[11px] font-mono text-slate-300 leading-relaxed">
                {tileset.tresContent}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* 5x5 Seamless Verification Grids */}
      <div className="rounded-xl border border-slate-800 bg-[#10181C] p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            5×5 Seamless Repeat Verification Grids ({tileset.tileSize * 5}×
            {tileset.tileSize * 5}px @ {tileset.tileSize >= 32 ? '1×' : '2×'})
          </h3>
          <p className="text-xs text-slate-400">
            Every ground variant shares identical perimeter texels with ground_0 and tiles cleanly
            without visible grid seams.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {tileset.seamTests.map((seam) => (
            <div
              key={seam.id}
              className="rounded-lg border border-slate-800 bg-[#0A0F12] p-2.5 flex flex-col items-center gap-2"
            >
              <PixelBufferCanvas
                buffer={seam.test5x5}
                scale={tileset.tileSize >= 32 ? 1 : 2}
                checkerboard={false}
                alt={seam.label}
              />
              <span className="text-[11px] font-mono text-slate-300 text-center">
                {seam.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PropsInspectorPanel: React.FC<{ props: ConvertedPropResult[] }> = ({ props }) => {
  const sourcePath = props[0]?.sourcePath ?? '';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-[#10181C] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Sect &amp; Shrine Architecture Props ({props.length} Sprites, Multiples of 16px)
          </h3>
          <p className="text-xs font-mono text-slate-400">
            Bottom-center anchors · Strict 0/255 alpha · &lt;=32 colors
          </p>
        </div>
        {sourcePath && isInGodotFolder(sourcePath) && (
          <a
            href={`/api/original?path=${encodeURIComponent(sourcePath)}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-teal-300 hover:text-teal-200 underline underline-offset-4 shrink-0"
          >
            View Untouched Sheet
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {props.map((pr) => {
          const animCols =
            pr.frames > 1 ? Array.from({ length: pr.frames }, (_, i) => i) : undefined;
          const displayScale =
            pr.frameWidth >= 112 || pr.frameHeight >= 112 ? 1 : pr.frameWidth >= 48 ? 2 : 3;
          return (
            <div
              key={pr.id}
              className="rounded-xl border border-slate-800 bg-[#10181C] p-3.5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-100">{pr.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {pr.id}.png · {pr.frameWidth}×{pr.frameHeight}
                      {pr.frames > 1 ? ` × ${pr.frames}f @ ${pr.fps}fps` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadDataUrl(bufferToPngDataUrl(pr.buffer), `${pr.id}.png`)
                    }
                    className="p-1.5 rounded border border-slate-800 bg-[#152026] hover:bg-slate-800 text-slate-300"
                    title={`Download ${pr.id}.png`}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-3 rounded-lg border border-slate-800 bg-[#070B0D] h-48 flex items-center justify-center overflow-hidden p-2">
                  <PixelBufferCanvas
                    buffer={pr.buffer}
                    frameWidth={pr.frameWidth}
                    frameHeight={pr.frameHeight}
                    animateCols={animCols}
                    fps={pr.fps || 5}
                    scale={displayScale}
                    alt={pr.name}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                <span>
                  Footprint: {pr.footprintTiles.width}×{pr.footprintTiles.height}t
                </span>
                <span>
                  Anchor: ({pr.anchorX}, {pr.anchorY})
                </span>
                <span>{pr.paletteHex.length}/32 col</span>
                <span className={pr.interactive ? 'text-teal-300' : 'text-slate-500'}>
                  {pr.interactive ? 'Interactive' : 'Static'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

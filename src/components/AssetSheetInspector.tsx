import React, { useEffect, useRef, useState } from 'react';
import { Download, Grid, Layers, Paintbrush, Sparkles } from 'lucide-react';
import { ASSET_CATALOG, AssetDefinition, downloadDataUrl, exportImageAsPng } from '../data/assets';
import { computeSheetSplits, stripWhiteSheetBackground } from '../utils/generatedTileAtlas';
import { retroAudio } from '../utils/sound';

export interface CustomTileBrush {
  id: string;
  label: string;
  dataUrl: string;
}

interface AssetSheetInspectorProps {
  onSendTileBrush: (brush: CustomTileBrush) => void;
}

interface GridSpec {
  label: string;
  cols: number;
  rows: number;
}

const GRID_OPTIONS: GridSpec[] = [
  { label: 'Grid Off', cols: 0, rows: 0 },
  { label: '3×3', cols: 3, rows: 3 },
  { label: '4×3', cols: 4, rows: 3 },
  { label: '4×4', cols: 4, rows: 4 },
  { label: '6×2', cols: 6, rows: 2 },
  { label: '6×6', cols: 6, rows: 6 },
  { label: '8×8', cols: 8, rows: 8 },
];

const ZOOM_OPTIONS = [
  { label: 'Fit', value: 1 },
  { label: '1.5×', value: 1.5 },
  { label: '2×', value: 2 },
];

function getInitialGrid(asset: AssetDefinition): GridSpec {
  const cols = asset.defaultCols ?? asset.defaultGrid;
  const rows = asset.defaultRows ?? asset.defaultGrid;
  return {
    label: cols > 0 && rows > 0 ? `${cols}×${rows}` : 'Grid Off',
    cols,
    rows,
  };
}

export const AssetSheetInspector: React.FC<AssetSheetInspectorProps> = ({ onSendTileBrush }) => {
  const [selectedId, setSelectedId] = useState<string>(ASSET_CATALOG[0].id);
  const [gridSpec, setGridSpec] = useState<GridSpec>(() => getInitialGrid(ASSET_CATALOG[0]));
  const [zoom, setZoom] = useState<number>(1);
  const [selectedCell, setSelectedCell] = useState<{ col: number; row: number } | null>({ col: 0, row: 0 });
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1200, h: 896 });
  const [slicedDataUrl, setSlicedDataUrl] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [brushSentNotice, setBrushSentNotice] = useState<string | null>(null);
  const [splitTracks, setSplitTracks] = useState<{ cols: string; rows: string } | null>(null);

  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeAsset: AssetDefinition =
    ASSET_CATALOG.find((item) => item.id === selectedId) ?? ASSET_CATALOG[0];

  useEffect(() => {
    loadedImageRef.current = null;
    const nextGrid = getInitialGrid(activeAsset);
    setGridSpec(nextGrid);
    setSelectedCell(nextGrid.cols > 0 && nextGrid.rows > 0 ? { col: 0, row: 0 } : null);
    setSlicedDataUrl(null);
    setImgFailed(false);
    setBrushSentNotice(null);
    setSplitTracks(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      loadedImageRef.current = null;
      setImgFailed(true);
    };
    img.src = activeAsset.src;
  }, [activeAsset]);

  // Extract selected grid cell onto offscreen preview canvas (stripping white backgrounds cleanly)
  useEffect(() => {
    const img = loadedImageRef.current;
    const canvas = previewCanvasRef.current;
    if (!img || !canvas || !selectedCell || gridSpec.cols <= 0 || gridSpec.rows <= 0) {
      setSlicedDataUrl(null);
      setSplitTracks(null);
      return;
    }

    let sx: number;
    let sy: number;
    let cellW: number;
    let cellH: number;

    if (activeAsset.stripWhiteOnSlice) {
      const splits = computeSheetSplits(img, gridSpec.cols, gridSpec.rows);
      const colFractions = Array.from({ length: gridSpec.cols }, (_, i) => {
        const span = (splits.colBounds[i + 1] ?? img.naturalWidth) - (splits.colBounds[i] ?? 0);
        return `${((span / img.naturalWidth) * 100).toFixed(3)}%`;
      }).join(' ');
      const rowFractions = Array.from({ length: gridSpec.rows }, (_, i) => {
        const span = (splits.rowBounds[i + 1] ?? img.naturalHeight) - (splits.rowBounds[i] ?? 0);
        return `${((span / img.naturalHeight) * 100).toFixed(3)}%`;
      }).join(' ');
      setSplitTracks({ cols: colFractions, rows: rowFractions });

      sx = splits.colBounds[selectedCell.col] ?? 0;
      const ex = splits.colBounds[selectedCell.col + 1] ?? img.naturalWidth;
      sy = splits.rowBounds[selectedCell.row] ?? 0;
      const ey = splits.rowBounds[selectedCell.row + 1] ?? img.naturalHeight;
      cellW = Math.max(1, ex - sx);
      cellH = Math.max(1, ey - sy);
    } else {
      setSplitTracks(null);
      cellW = Math.floor(img.naturalWidth / gridSpec.cols);
      cellH = Math.floor(img.naturalHeight / gridSpec.rows);
      sx = selectedCell.col * cellW;
      sy = selectedCell.row * cellH;
    }

    canvas.width = cellW;
    canvas.height = cellH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, cellW, cellH);
    ctx.drawImage(img, sx, sy, cellW, cellH, 0, 0, cellW, cellH);

    if (activeAsset.stripWhiteOnSlice) {
      const stripped = stripWhiteSheetBackground(canvas);
      setSlicedDataUrl(stripped.toDataURL('image/png'));
    } else {
      setSlicedDataUrl(canvas.toDataURL('image/png'));
    }
  }, [selectedCell, gridSpec, naturalSize, activeAsset]);

  const handleSelectAsset = (asset: AssetDefinition) => {
    retroAudio.click();
    setSelectedId(asset.id);
    setZoom(1);
  };

  const handleGridClick = (col: number, row: number) => {
    retroAudio.click();
    setSelectedCell({ col, row });
    setBrushSentNotice(null);
  };

  const handleDownloadFull = async () => {
    retroAudio.click();
    setExporting(true);
    try {
      await exportImageAsPng(activeAsset.src, `azure-sword-${activeAsset.id}.png`);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadSlice = () => {
    if (!slicedDataUrl || !selectedCell) return;
    retroAudio.click();
    downloadDataUrl(
      slicedDataUrl,
      `azure-sword-${activeAsset.id}-r${selectedCell.row}-c${selectedCell.col}.png`
    );
  };

  const activeCellIndex =
    selectedCell && gridSpec.cols > 0
      ? selectedCell.row * gridSpec.cols + selectedCell.col
      : -1;
  const activeCellLabel =
    activeCellIndex >= 0 &&
    gridSpec.cols === (activeAsset.defaultCols ?? activeAsset.defaultGrid) &&
    gridSpec.rows === (activeAsset.defaultRows ?? activeAsset.defaultGrid)
      ? activeAsset.cellLabels?.[activeCellIndex]
      : undefined;

  const handleUseInTilemap = () => {
    if (!slicedDataUrl || !selectedCell) return;
    retroAudio.paint();
    const label =
      activeCellLabel ??
      `${activeAsset.zone === 'dungeon' ? 'Crypt' : 'Grove'} [${selectedCell.col + 1},${selectedCell.row + 1}]`;
    onSendTileBrush({
      id: `custom-${activeAsset.id}-${selectedCell.col}-${selectedCell.row}`,
      label,
      dataUrl: slicedDataUrl,
    });
    setBrushSentNotice('Added to Tilemap Brush');
  };

  const cellWidthPx = gridSpec.cols > 0 ? Math.floor(naturalSize.w / gridSpec.cols) : naturalSize.w;
  const cellHeightPx = gridSpec.rows > 0 ? Math.floor(naturalSize.h / gridSpec.rows) : naturalSize.h;
  const gridActive = gridSpec.cols > 0 && gridSpec.rows > 0;

  return (
    <section id="asset-sheets" className="mx-auto max-w-[1280px] px-6 py-14 border-t border-white/8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-teal-400 mb-2">
            Gongbi Ink-Wash Sheets & Zone Backdrops
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            Xianxia Tilesets, Props & Battle Art
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Inspect every ink-wash prop sheet, Daoist landmark collection, biome realm card, and
            side-view battle backdrop powering the Tilemap Studio. Slice any grid cell to export
            transparent PNGs or paint directly in the Tilemap Composer.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadFull}
          disabled={exporting || imgFailed}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          {exporting ? 'Exporting PNG...' : 'Download Full PNG'}
        </button>
      </div>

      {/* Asset selector segmented bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#141D21] border border-white/8 rounded-lg mb-6">
        {ASSET_CATALOG.map((asset) => {
          const active = asset.id === activeAsset.id;
          return (
            <button
              key={asset.id}
              type="button"
              onClick={() => handleSelectAsset(asset)}
              className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-teal-400/15 text-teal-300 border border-teal-400/30'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              {asset.title}
            </button>
          );
        })}
      </div>

      {/* Main Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Sheet Canvas Viewport */}
        <div className="lg:col-span-8 bg-[#121A1E] border border-white/8 rounded-xl overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-b border-white/8 bg-[#0E1518]">
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span className="font-medium text-slate-100">{activeAsset.category}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{activeAsset.zoneLabel}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono tabular-nums text-slate-400">
                {naturalSize.w}×{naturalSize.h} px
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Grid Slicer Toggle */}
              <div className="flex items-center gap-1 bg-[#0B1012] p-1 rounded-md border border-white/8">
                <Grid className="h-3.5 w-3.5 text-slate-400 ml-1.5 mr-1" />
                {GRID_OPTIONS.map((opt) => {
                  const isActive = gridSpec.cols === opt.cols && gridSpec.rows === opt.rows;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        retroAudio.click();
                        setGridSpec(opt);
                        if (opt.cols > 0 && opt.rows > 0) {
                          setSelectedCell((prev) =>
                            prev && prev.col < opt.cols && prev.row < opt.rows
                              ? prev
                              : { col: 0, row: 0 }
                          );
                        }
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-teal-400 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1 bg-[#0B1012] p-1 rounded-md border border-white/8">
                {ZOOM_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      setZoom(opt.value);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      zoom === opt.value
                        ? 'bg-slate-700 text-slate-100 font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Viewport Container */}
          <div className="overflow-auto max-h-[620px] p-4 bg-[#0A0F12] flex items-center justify-center">
            {imgFailed ? (
              <div className="w-full py-20 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-lg bg-[#121822]">
                <Layers className="h-8 w-8 text-slate-500 mb-3" />
                <p className="text-sm font-medium text-slate-300">{activeAsset.title}</p>
                <p className="text-xs text-slate-500 mt-1">Asset image could not be loaded.</p>
              </div>
            ) : (
              <div
                className="relative inline-block select-none"
                style={{
                  width: zoom === 1 ? '100%' : `${zoom * 100}%`,
                  maxWidth: zoom === 1 ? '760px' : 'none',
                }}
              >
                <img
                  src={activeAsset.src}
                  alt={activeAsset.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-auto block ink-render rounded border border-white/10"
                />

                {gridActive && (
                  <div
                    className="absolute inset-0 grid"
                    style={{
                      gridTemplateColumns:
                        splitTracks?.cols ?? `repeat(${gridSpec.cols}, minmax(0, 1fr))`,
                      gridTemplateRows:
                        splitTracks?.rows ?? `repeat(${gridSpec.rows}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: gridSpec.cols * gridSpec.rows }).map((_, index) => {
                      const col = index % gridSpec.cols;
                      const row = Math.floor(index / gridSpec.cols);
                      const isSelected =
                        selectedCell?.col === col && selectedCell?.row === row;
                      return (
                        <button
                          key={`${col}-${row}`}
                          type="button"
                          onClick={() => handleGridClick(col, row)}
                          aria-label={`Select grid tile column ${col + 1}, row ${row + 1}`}
                          className={`border transition-colors cursor-crosshair ${
                            isSelected
                              ? 'border-teal-400 bg-teal-400/20 ring-1 ring-inset ring-teal-300'
                              : 'border-slate-500/25 hover:border-teal-400/70 hover:bg-teal-400/10'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Asset Metadata & Tile Slicer Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Asset Breakdown */}
          <div className="bg-[#121A1E] border border-white/8 rounded-xl p-5">
            <h3 className="text-base font-semibold text-slate-100">{activeAsset.title}</h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">{activeAsset.summary}</p>

            <div className="mt-5 pt-4 border-t border-white/8">
              <p className="text-xs font-medium text-slate-300 mb-2.5">Included Elements</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs text-slate-400">
                {activeAsset.contents.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-teal-400 shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-4 border-t border-white/8">
              <p className="text-xs font-medium text-slate-300 mb-2.5">Ink & Mineral Palette</p>
              <div className="grid grid-cols-2 gap-2.5">
                {activeAsset.palette.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="flex items-center gap-2.5 bg-[#0D1316] border border-white/6 rounded-lg px-2.5 py-2"
                  >
                    <span
                      className="h-4 w-4 rounded shrink-0 border border-white/15"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-200 truncate">{swatch.name}</p>
                      <p className="text-[10px] font-mono text-slate-500">{swatch.hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tile Slice Inspector */}
          <div className="bg-[#121A1E] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-100">Tile Slice Inspector</h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {gridActive && selectedCell
                  ? `Col ${selectedCell.col + 1}, Row ${selectedCell.row + 1}`
                  : 'Grid Inactive'}
              </span>
            </div>

            <canvas ref={previewCanvasRef} className="hidden" />

            {gridActive && selectedCell && slicedDataUrl ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 rounded-lg border border-white/10 bg-[#0A0F12] flex items-center justify-center p-1.5 shrink-0">
                    <img
                      src={slicedDataUrl}
                      alt="Sliced tile preview"
                      className="w-full h-full object-contain ink-render"
                    />
                  </div>
                  <div className="text-xs text-slate-400 space-y-1 font-mono tabular-nums">
                    {activeCellLabel && (
                      <p className="font-sans font-semibold text-teal-300 text-xs mb-1">
                        {activeCellLabel}
                      </p>
                    )}
                    <p>
                      Size: <span className="text-slate-200">{cellWidthPx}×{cellHeightPx} px</span>
                    </p>
                    <p>
                      Origin:{' '}
                      <span className="text-slate-200">
                        ({selectedCell.col * cellWidthPx}, {selectedCell.row * cellHeightPx})
                      </span>
                    </p>
                    <p>
                      Grid: <span className="text-slate-200">{gridSpec.cols}×{gridSpec.rows}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSlice}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1A2429] hover:bg-slate-700 border border-white/10 px-3 py-2 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Tile
                  </button>
                  <button
                    type="button"
                    onClick={handleUseInTilemap}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-400/15 hover:bg-teal-400/25 border border-teal-400/30 px-3 py-2 text-xs font-medium text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Paintbrush className="h-3.5 w-3.5" />
                    Use as Brush
                  </button>
                </div>

                {brushSentNotice && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    {brushSentNotice} — scroll to Tilemap Studio to paint it.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                Select a grid division above (such as <span className="font-mono text-slate-200">3×3</span>,{' '}
                <span className="font-mono text-slate-200">4×4</span>, or{' '}
                <span className="font-mono text-slate-200">6×6</span>) and click any cell on the
                sheet to isolate and export individual tiles or landmarks.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

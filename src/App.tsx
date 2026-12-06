import { useCallback, useEffect, useState } from 'react';
import { FolderArchive } from 'lucide-react';
import { LiveOverworldPreview } from './components/LiveOverworldPreview';
import {
  InventoryResponse,
  PilotPipelineWorkspace,
} from './components/PilotPipelineWorkspace';
import {
  CharacterDetailMode,
  convertAllPilotCharacters,
} from './pipeline/characterConverter';
import {
  buildGodotPackFiles,
  downloadGodotPackZip,
  PackFileEntry,
} from './pipeline/packBuilder';
import { convertSectAndShrineProps } from './pipeline/propsConverter';
import { convertSwordJianTileset } from './pipeline/tilesetConverter';
import {
  PilotBundleData,
  validatePilotBundle,
  ValidationReport,
} from './pipeline/validator';

export default function App() {
  const [tileSize, setTileSize] = useState<16 | 32>(32);
  const [detailMode, setDetailMode] = useState<CharacterDetailMode>('256x256');
  const [originalsScope, setOriginalsScope] = useState<'all' | 'pilot'>('all');

  const [pipelineLoading, setPipelineLoading] = useState<boolean>(true);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<PilotBundleData | null>(null);
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [packFiles, setPackFiles] = useState<PackFileEntry[]>([]);

  const [inventory, setInventory] = useState<InventoryResponse | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const runPipeline = useCallback(
    async (tilePx: 16 | 32, mode: CharacterDetailMode) => {
      setPipelineLoading(true);
      setPipelineError(null);
      try {
        const [tileset, characters, propsResult] = await Promise.all([
          convertSwordJianTileset(tilePx),
          convertAllPilotCharacters(mode),
          convertSectAndShrineProps(tilePx),
        ]);

        const rawBundle: PilotBundleData = {
          tileset,
          characters,
          props: propsResult.props,
        };

        const validated = validatePilotBundle(rawBundle, true);
        const files = buildGodotPackFiles(validated.bundle, validated.report);

        setBundle(validated.bundle);
        setReport(validated.report);
        setPackFiles(files);
      } catch (err) {
        setPipelineError(
          err instanceof Error ? err.message : 'Unexpected pipeline conversion error'
        );
      } finally {
        setPipelineLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void runPipeline(tileSize, detailMode);
  }, [tileSize, detailMode, runPipeline]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/inventory')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load repository asset inventory');
        return res.json() as Promise<InventoryResponse>;
      })
      .then((data) => {
        if (!cancelled) setInventory(data);
      })
      .catch(() => {
        // Non-blocking; inventory tab reports loading/unavailable if needed
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleExportZip = async () => {
    if (packFiles.length === 0) return;
    setExporting(true);
    setExportError(null);
    try {
      await downloadGodotPackZip(packFiles, originalsScope);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'ZIP download failed');
    } finally {
      setExporting(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1013] text-slate-100 flex flex-col">
      {/* Top Bar: 3 clean single-row zones */}
      <header className="sticky top-0 z-40 h-14 border-b border-slate-800/80 bg-[#0B1013]/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#pipeline"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('pipeline');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            Tianxu Studio
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
            <a
              href="#pipeline"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('pipeline');
              }}
              className="hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              Pipeline
            </a>
            <a
              href="#overworld"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overworld');
              }}
              className="hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              Overworld
            </a>
          </nav>

          <button
            type="button"
            onClick={handleExportZip}
            disabled={pipelineLoading || exporting || packFiles.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-teal-500 hover:bg-teal-400 text-[#071114] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
          >
            <FolderArchive className="w-3.5 h-3.5" />
            {exporting ? 'Packaging...' : 'Export Godot Pack'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* 1. Godot 4.3+ Conversion Pipeline & Validator */}
        <PilotPipelineWorkspace
          loading={pipelineLoading}
          error={pipelineError}
          tileSize={tileSize}
          detailMode={detailMode}
          onChangePreset={(nextTileSize, nextCharMode) => {
            setTileSize(nextTileSize);
            setDetailMode(nextCharMode);
          }}
          bundle={bundle}
          report={report}
          packFiles={packFiles}
          inventory={inventory}
          originalsScope={originalsScope}
          onChangeOriginalsScope={setOriginalsScope}
          onRebuild={() => void runPipeline(tileSize, detailMode)}
          onExportZip={() => void handleExportZip()}
          exporting={exporting}
          exportError={exportError}
        />

        {/* 2. Live 480x270 (4x) Overworld Test Stage */}
        {bundle && (
          <section id="overworld" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-teal-400">
                  Native 480×270 Verification Stage
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-100 mt-1">
                  Interactive Overworld Preview
                </h2>
              </div>
              <p className="text-xs font-mono text-slate-400">
                Arrow / WASD 4-direction grid movement · 4× integer nearest-neighbor · Animated
                water &amp; Rift Gate
              </p>
            </div>

            <LiveOverworldPreview
              tileset={bundle.tileset}
              characters={bundle.characters}
              props={bundle.props}
            />
          </section>
        )}
      </main>

      {/* Clean Documentation Footer */}
      <footer className="border-t border-slate-800/80 bg-[#090E11] py-5 px-4 sm:px-6 mt-12">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
          <div className="font-mono">
            Godot 4.3+ Target · Viewport 480×270 · Stretch: viewport / keep / integer · Filter:
            Nearest · Pixel Snap: ON
          </div>
          <div className="text-slate-500">
            Untouched originals remain unaltered under assets/ and godot_pack/originals/
          </div>
        </div>
      </footer>
    </div>
  );
}

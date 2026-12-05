import { useState } from 'react';
import { Download } from 'lucide-react';
import { ASSET_CATALOG, downloadDataUrl, KEY_ART_ASSET } from './data/assets';
import { PlayerAnimationStudio } from './components/PlayerAnimationStudio';
import { AssetSheetInspector, CustomTileBrush } from './components/AssetSheetInspector';
import { TilemapStudio } from './components/TilemapStudio';
import { BattlePreviewer } from './components/BattlePreviewer';
import { CharacterRoster } from './components/CharacterRoster';
import { PLAYER_CHARACTERS, XianxiaCharacter } from './data/characters';
import { retroAudio } from './utils/sound';

export default function App() {
  const [customBrushes, setCustomBrushes] = useState<CustomTileBrush[]>([]);
  const [keyArtError, setKeyArtError] = useState(false);
  const [heroId, setHeroId] = useState<string>('P001');
  const [customEnemyId, setCustomEnemyId] = useState<string | null>(null);

  const handleAddBrush = (brush: CustomTileBrush) => {
    setCustomBrushes((prev) => {
      if (prev.some((b) => b.id === brush.id)) return prev;
      return [...prev, brush];
    });
  };

  const handleSelectHero = (char: XianxiaCharacter) => {
    setHeroId(char.id);
    const el = document.getElementById('battle-preview');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectEnemy = (char: XianxiaCharacter) => {
    setCustomEnemyId(char.id);
    const el = document.getElementById('battle-preview');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportManifest = () => {
    retroAudio.click();
    const manifest = {
      title: 'Azure Sword Chronicles — Xianxia Gongbi Asset Kit',
      style: 'Chinese Gongbi Ink-Wash & Mineral Watercolor',
      zones: ['Spirit Bamboo Grove', 'Ancient Cultivation Crypt'],
      playerProtagonists: PLAYER_CHARACTERS.map((p) => ({
        id: p.id,
        name: p.name,
        gender: p.gender,
        portraitSrc: p.src,
        actionSheetSrc: p.actionSheetSrc,
      })),
      characterPackCount: 512,
      assets: [KEY_ART_ASSET, ...ASSET_CATALOG].map((asset) => ({
        id: asset.id,
        title: asset.title,
        category: asset.category,
        zone: asset.zoneLabel,
        aspectRatio: asset.aspectRatio,
        recommendedGrid:
          (asset.defaultCols ?? asset.defaultGrid) > 0
            ? `${asset.defaultCols ?? asset.defaultGrid}x${asset.defaultRows ?? asset.defaultGrid}`
            : 'Full Frame',
        src: asset.src,
        contents: asset.contents,
        palette: asset.palette,
      })),
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, 'azure-sword-chronicles-manifest.json');
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0D1316] text-slate-100">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0D1316]/95 backdrop-blur border-b border-white/8">
        <div className="mx-auto max-w-[1280px] px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            Azure Sword Chronicles
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <a
              href="#protagonists"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Protagonists
            </a>
            <a
              href="#asset-sheets"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Asset Sheets
            </a>
            <a
              href="#tilemap-studio"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Tilemap Studio
            </a>
            <a
              href="#battle-preview"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Battle Preview
            </a>
            <a
              href="#character-roster"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              512 Characters
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportManifest}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export Manifest
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Overview */}
        <section id="overview" className="mx-auto max-w-[1280px] px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium tracking-wider text-teal-400 mb-3">
                  Chinese Gongbi Ink-Wash Xianxia Kit
                </p>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-50 leading-tight text-balance">
                  Protagonists, Animated Sprites & Worlds for Azure Sword Chronicles
                </h1>
                <p className="mt-4 text-sm md:text-base text-slate-300 leading-relaxed">
                  Featuring dedicated Male and Female player protagonists with 4-pose action sheets,
                  10 grounded movement and combat animations, anchored environment props, and 512
                  Xianxia characters across the Bamboo Grove and Cultivation Crypt.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#protagonists"
                  onClick={() => retroAudio.click()}
                  className="rounded-lg bg-teal-400 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-teal-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Player Heroes & Animations
                </a>
                <a
                  href="#battle-preview"
                  onClick={() => retroAudio.click()}
                  className="rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 px-5 py-2.5 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Preview Battle Stages
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-full min-h-[300px] rounded-xl overflow-hidden border border-white/10 bg-[#121A1E]">
                {keyArtError ? (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-[#121A1E]">
                    <p className="font-display text-lg text-slate-200">{KEY_ART_ASSET.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{KEY_ART_ASSET.summary}</p>
                  </div>
                ) : (
                  <img
                    src={KEY_ART_ASSET.src}
                    alt={KEY_ART_ASSET.title}
                    referrerPolicy="no-referrer"
                    onError={() => setKeyArtError(true)}
                    className="w-full h-full object-cover ink-render"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                    <span className="font-semibold">{KEY_ART_ASSET.title}</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span>Gongbi Ink-Wash</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span>Bamboo Grove & Demon Crypt</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Summary Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-white/8 rounded-xl bg-[#121A1E] divide-y lg:divide-y-0 lg:divide-x divide-white/8">
            <div className="p-5">
              <p className="text-xs text-slate-400">Player Protagonists</p>
              <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-100">
                Male & Female
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">Sprite Animations</p>
              <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-100">
                10 States
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">Roster + Heroes</p>
              <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-100">
                514 Sprites
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">World Assets</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">
                {ASSET_CATALOG.filter((a) => a.category !== 'Battle Background').length} Sheets · 2 Stages
              </p>
            </div>
          </div>
        </section>

        {/* Unique Male & Female Protagonists + All 10 Sprite Animations */}
        <PlayerAnimationStudio heroId={heroId} onSelectHeroId={setHeroId} />

        {/* Interactive Asset Sheets & Slicer */}
        <AssetSheetInspector onSendTileBrush={handleAddBrush} />

        {/* Interactive 2D Tilemap Studio */}
        <TilemapStudio
          customBrushes={customBrushes}
          heroId={heroId}
          onChangeHeroId={setHeroId}
        />

        {/* Bamboo Grove & Crypt Battle Stage Previewer */}
        <BattlePreviewer
          heroId={heroId}
          customEnemyId={customEnemyId}
          onClearCustomEnemy={() => setCustomEnemyId(null)}
        />

        {/* 512 Multi-Race Xianxia Character Roster */}
        <CharacterRoster
          selectedHeroId={heroId}
          selectedEnemyId={customEnemyId ?? ''}
          onSelectHero={handleSelectHero}
          onSelectEnemy={handleSelectEnemy}
        />
      </main>

      <footer className="border-t border-white/8 bg-[#0A0F12]">
        <div className="mx-auto max-w-[1280px] px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>Azure Sword Chronicles — Xianxia Gongbi Asset Studio</p>
          <div className="flex items-center gap-6">
            <a href="#protagonists" className="hover:text-slate-200 transition-colors">
              Protagonists
            </a>
            <a href="#asset-sheets" className="hover:text-slate-200 transition-colors">
              Asset Sheets
            </a>
            <a href="#tilemap-studio" className="hover:text-slate-200 transition-colors">
              Tilemap Studio
            </a>
            <a href="#battle-preview" className="hover:text-slate-200 transition-colors">
              Battle Preview
            </a>
            <a href="#character-roster" className="hover:text-slate-200 transition-colors">
              512 Characters
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}


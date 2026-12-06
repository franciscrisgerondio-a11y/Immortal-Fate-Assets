import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Swords, User } from 'lucide-react';
import {
  REALM_LIST,
  RealmId,
  XIANXIA_CHARACTERS,
  XianxiaCharacter,
} from '../data/characters';
import { retroAudio } from '../utils/sound';

interface CharacterRosterProps {
  selectedHeroId: string;
  selectedEnemyId: string;
  onSelectHero: (char: XianxiaCharacter) => void;
  onSelectEnemy: (char: XianxiaCharacter) => void;
}

const PAGE_SIZE = 16;

export const CharacterRoster: React.FC<CharacterRosterProps> = ({
  selectedHeroId,
  selectedEnemyId,
  onSelectHero,
  onSelectEnemy,
}) => {
  const [activeRealm, setActiveRealm] = useState<RealmId>('cultivator');
  const [ageFilter, setAgeFilter] = useState<'all' | XianxiaCharacter['ageTier']>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'Male' | 'Female'>('all');
  const [page, setPage] = useState<number>(0);

  const filtered = useMemo(() => {
    return XIANXIA_CHARACTERS.filter((c) => {
      if (c.realm !== activeRealm) return false;
      if (ageFilter !== 'all' && c.ageTier !== ageFilter) return false;
      if (genderFilter !== 'all' && c.gender !== genderFilter) return false;
      return true;
    });
  }, [activeRealm, ageFilter, genderFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const realmMeta = REALM_LIST.find((r) => r.id === activeRealm) ?? REALM_LIST[0];

  const handleRealmChange = (id: RealmId) => {
    retroAudio.click();
    setActiveRealm(id);
    setPage(0);
  };

  return (
    <section id="character-roster" className="mx-auto max-w-[1280px] px-6 py-14 border-t border-white/8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-teal-400 mb-2">
            512 Unedited Gongbi Ink-Wash Sprites
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            Xianxia Multi-Realm Character Roster
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Browse all 512 unedited Chinese ink-wash character portraits across 8 realms. Assign any
            character directly as the active Tilemap cultivator or Battle Stage opponent.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <span className="font-mono tabular-nums text-teal-300">
            {filtered.length} Characters
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>{realmMeta.range}</span>
        </div>
      </div>

      {/* Realm Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#141D21] border border-white/8 rounded-lg mb-5">
        {REALM_LIST.map((realm) => {
          const active = realm.id === activeRealm;
          return (
            <button
              key={realm.id}
              type="button"
              onClick={() => handleRealmChange(realm.id)}
              className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-teal-400/15 text-teal-300 border border-teal-400/30'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              {realm.label}
            </button>
          );
        })}
      </div>

      {/* Filter & Pagination Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <p className="text-xs text-slate-400">{realmMeta.summary}</p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#121A1E] p-1 rounded-md border border-white/8">
            {(['all', 'Male', 'Female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setGenderFilter(g);
                  setPage(0);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  genderFilter === g
                    ? 'bg-teal-400 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {g === 'all' ? 'All Genders' : g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-[#121A1E] p-1 rounded-md border border-white/8">
            {(['all', 'Youth', 'Young Adult', 'Middle-Aged', 'Elder'] as const).map((age) => (
              <button
                key={age}
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setAgeFilter(age);
                  setPage(0);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ageFilter === age
                    ? 'bg-slate-700 text-slate-100 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {age === 'all' ? 'All Ages' : age}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 16-Character Xuan-Paper Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {pageItems.map((char) => {
          const isHero = selectedHeroId === char.id;
          const isEnemy = selectedEnemyId === char.id;
          return (
            <div
              key={char.id}
              className={`rounded-xl border overflow-hidden transition-colors flex flex-col ${
                isHero
                  ? 'border-teal-400/70 bg-[#152226]'
                  : isEnemy
                  ? 'border-amber-400/70 bg-[#201B16]'
                  : 'border-white/8 bg-[#121A1E]'
              }`}
            >
              {/* Warm Xuan-paper backing so Gongbi dark-ink lineart reads cleanly */}
              <div className="aspect-square bg-[#EAE4D3] p-2 flex items-center justify-center relative">
                <img
                  src={char.src}
                  alt={`${char.title} (${char.gender}, ${char.ageTier})`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain ink-render"
                />
                <span className="absolute top-1.5 left-2 text-[10px] font-mono tabular-nums text-stone-700 font-semibold">
                  {char.id}
                </span>
              </div>

              <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-100 truncate">{char.title}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {char.gender} · {char.ageTier}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      onSelectHero(char);
                    }}
                    className={`inline-flex items-center justify-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isHero
                        ? 'bg-teal-400 text-slate-950 font-semibold'
                        : 'bg-[#0D1316] hover:bg-slate-800 text-slate-300 border border-white/8'
                    }`}
                  >
                    <User className="h-3 w-3" />
                    Hero
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      onSelectEnemy(char);
                    }}
                    className={`inline-flex items-center justify-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isEnemy
                        ? 'bg-amber-400 text-slate-950 font-semibold'
                        : 'bg-[#0D1316] hover:bg-slate-800 text-slate-300 border border-white/8'
                    }`}
                  >
                    <Swords className="h-3 w-3" />
                    Foe
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono tabular-nums">
            Page {safePage + 1} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => {
                retroAudio.click();
                setPage((p) => Math.max(0, p - 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#121A1E] hover:bg-slate-800 disabled:opacity-40 border border-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => {
                retroAudio.click();
                setPage((p) => Math.min(totalPages - 1, p + 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#121A1E] hover:bg-slate-800 disabled:opacity-40 border border-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

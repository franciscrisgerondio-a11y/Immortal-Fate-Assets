import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, EyeOff, RotateCcw, Shield, Sparkles, Sword, Volume2, VolumeX } from 'lucide-react';
import { exportImageAsPng } from '../data/assets';
import {
  DUNGEON_ENEMY_PAIRS,
  FOREST_ENEMY_PAIRS,
  getCharacterById,
  isPlayerProtagonist,
  XianxiaCharacter,
} from '../data/characters';
import { retroAudio } from '../utils/sound';
import {
  CharacterSpriteBundle,
  drawAnimatedCharacter,
  loadCharacterSpriteBundle,
  SPRITE_ANIMATIONS,
  SpriteAnimState,
} from '../utils/spriteAnimator';

type BattleZone = 'forest' | 'dungeon';

interface ZoneConfig {
  id: BattleZone;
  label: string;
  title: string;
  bgSrc: string;
  downloadName: string;
  enemyMaxHp: number;
  encounters: { lead: string; companion: string; label: string }[];
}

const BATTLE_ZONES: Record<BattleZone, ZoneConfig> = {
  forest: {
    id: 'forest',
    label: 'Bamboo Grove',
    title: 'Spirit Bamboo Grove Mountain Trail',
    bgSrc: '/src/assets/images/xianxia_battle_forest_1796400062051.jpg',
    downloadName: 'azure-sword-battle-bg-bamboo-grove.png',
    enemyMaxHp: 120,
    encounters: FOREST_ENEMY_PAIRS,
  },
  dungeon: {
    id: 'dungeon',
    label: 'Cultivation Crypt',
    title: 'Ancient Cultivation Crypt Vault',
    bgSrc: '/src/assets/images/xianxia_battle_dungeon_1796400062001.jpg',
    downloadName: 'azure-sword-battle-bg-cultivation-crypt.png',
    enemyMaxHp: 150,
    encounters: DUNGEON_ENEMY_PAIRS,
  },
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface DamagePopup {
  id: number;
  text: string;
  color: string;
  target: 'hero' | 'enemy';
}

interface AnimTrack {
  state: SpriteAnimState;
  startMs: number;
}

interface BattlePreviewerProps {
  heroId: string;
  customEnemyId: string | null;
  onClearCustomEnemy: () => void;
}

export const BattlePreviewer: React.FC<BattlePreviewerProps> = ({
  heroId,
  customEnemyId,
  onClearCustomEnemy,
}) => {
  const [zone, setZone] = useState<BattleZone>('forest');
  const [encounterIdx, setEncounterIdx] = useState<number>(0);
  const [showCombatHud, setShowCombatHud] = useState<boolean>(true);
  const [showParticles, setShowParticles] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [heroHp, setHeroHp] = useState<number>(100);
  const [heroMp, setHeroMp] = useState<number>(40);
  const [enemyHp, setEnemyHp] = useState<number>(BATTLE_ZONES.forest.enemyMaxHp);
  const [busy, setBusy] = useState<boolean>(false);
  const [battleLog, setBattleLog] = useState<string>(
    'Encounter ready. Test Jian Strike, Azure Sword Qi, Qi Guard, and Spirit Pill animations.'
  );
  const [popups, setPopups] = useState<DamagePopup[]>([]);
  const [exporting, setExporting] = useState<boolean>(false);

  const [heroBundle, setHeroBundle] = useState<CharacterSpriteBundle | null>(null);
  const [leadBundle, setLeadBundle] = useState<CharacterSpriteBundle | null>(null);
  const [compBundle, setCompBundle] = useState<CharacterSpriteBundle | null>(null);

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const timeoutsRef = useRef<number[]>([]);

  const heroAnimRef = useRef<AnimTrack>({ state: 'idle', startMs: performance.now() });
  const leadAnimRef = useRef<AnimTrack>({ state: 'idle', startMs: performance.now() });
  const compAnimRef = useRef<AnimTrack>({ state: 'idle', startMs: performance.now() });

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
  };

  const clearPendingTimeouts = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  const config = BATTLE_ZONES[zone];
  const encounter = config.encounters[encounterIdx % config.encounters.length];
  const heroChar: XianxiaCharacter = useMemo(() => getCharacterById(heroId), [heroId]);
  const leadChar: XianxiaCharacter = useMemo(
    () => getCharacterById(customEnemyId ?? encounter.lead),
    [customEnemyId, encounter.lead]
  );
  const compChar: XianxiaCharacter = useMemo(
    () => getCharacterById(encounter.companion),
    [encounter.companion]
  );

  useEffect(() => {
    retroAudio.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      clearPendingTimeouts();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const heroSheet = isPlayerProtagonist(heroChar) ? heroChar.actionSheetSrc : undefined;
    loadCharacterSpriteBundle(heroChar.src, heroSheet)
      .then((b) => {
        if (!cancelled) setHeroBundle(b);
      })
      .catch(() => {});

    loadCharacterSpriteBundle(leadChar.src)
      .then((b) => {
        if (!cancelled) setLeadBundle(b);
      })
      .catch(() => {});

    loadCharacterSpriteBundle(compChar.src)
      .then((b) => {
        if (!cancelled) setCompBundle(b);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [heroChar, leadChar.src, compChar.src]);

  const setTrack = (ref: React.MutableRefObject<AnimTrack>, state: SpriteAnimState) => {
    ref.current = { state, startMs: performance.now() };
  };

  const resetEncounter = (nextZone: BattleZone = zone, nextLeadName = leadChar.title) => {
    clearPendingTimeouts();
    setHeroHp(100);
    setHeroMp(40);
    setEnemyHp(BATTLE_ZONES[nextZone].enemyMaxHp);
    setBusy(false);
    setPopups([]);
    setTrack(heroAnimRef, 'idle');
    setTrack(leadAnimRef, 'idle');
    setTrack(compAnimRef, 'idle');
    setBattleLog(`${nextLeadName} blocks the mountain path!`);
  };

  const handleZoneSwitch = (nextZone: BattleZone) => {
    retroAudio.click();
    onClearCustomEnemy();
    setZone(nextZone);
    setEncounterIdx(0);
    const nextLead = getCharacterById(BATTLE_ZONES[nextZone].encounters[0].lead);
    resetEncounter(nextZone, nextLead.title);
  };

  const spawnPopup = (text: string, color: string, target: 'hero' | 'enemy') => {
    const id = Date.now() + Math.random();
    setPopups((prev) => [...prev, { id, text, color, target }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  useEffect(() => {
    const colors =
      zone === 'forest'
        ? ['#A7F3D0', '#FDE68A', '#FBCFE8']
        : ['#5EEAD4', '#38BDF8', '#F59E0B'];

    particlesRef.current = Array.from({ length: 26 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 450,
      vx: (Math.random() - 0.5) * 0.35,
      vy: zone === 'forest' ? (Math.random() - 0.5) * 0.25 : -0.3 - Math.random() * 0.35,
      size: Math.random() > 0.5 ? 3 : 2,
      alpha: 0.35 + Math.random() * 0.45,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, [zone]);

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = stageCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (showParticles) {
            particlesRef.current.forEach((p) => {
              p.x += p.vx;
              p.y += p.vy;
              if (p.x < 0) p.x = canvas.width;
              if (p.x > canvas.width) p.x = 0;
              if (p.y < 0) p.y = canvas.height;
              if (p.y > canvas.height) p.y = 0;

              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.globalAlpha = 1;
          }

          if (showCombatHud) {
            // Auto-return finished one-shot animations (except victory / defeat) back to idle
            const resolveTrack = (ref: React.MutableRefObject<AnimTrack>, isAlive: boolean) => {
              const t = ref.current;
              const meta = SPRITE_ANIMATIONS.find((a) => a.id === t.state);
              if (
                meta &&
                !meta.loop &&
                t.state !== 'defeat' &&
                t.state !== 'victory' &&
                now - t.startMs > meta.durationMs
              ) {
                ref.current = { state: isAlive ? 'idle' : 'defeat', startMs: now };
              }
              return ref.current;
            };

            const hTrack = resolveTrack(heroAnimRef, heroHp > 0);
            const lTrack = resolveTrack(leadAnimRef, enemyHp > 0);
            const cTrack = resolveTrack(compAnimRef, enemyHp > 0);

            // Grounded stage positions squarely inside the flat stone arena terrace
            const heroFootY = 396;
            const compFootY = 376;
            const leadFootY = 398;

            // Back-row companion enemy first
            if (compBundle) {
              drawAnimatedCharacter(ctx, compBundle, {
                state: cTrack.state,
                elapsedMs: now - cTrack.startMs,
                anchorX: 650,
                footY: compFootY,
                targetHeight: 158,
                facingRight: false,
              });
            }

            // Front-row lead enemy
            if (leadBundle) {
              drawAnimatedCharacter(ctx, leadBundle, {
                state: lTrack.state,
                elapsedMs: now - lTrack.startMs,
                anchorX: 545,
                footY: leadFootY,
                targetHeight: 182,
                facingRight: false,
              });
            }

            // Player hero
            if (heroBundle) {
              drawAnimatedCharacter(ctx, heroBundle, {
                state: hTrack.state,
                elapsedMs: now - hTrack.startMs,
                anchorX: 215,
                footY: heroFootY,
                targetHeight: 178,
                facingRight: true,
              });
            }
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    zone,
    showParticles,
    showCombatHud,
    heroHp,
    enemyHp,
    heroBundle,
    leadBundle,
    compBundle,
  ]);

  const scheduleEnemyTurn = (nextEnemyHp: number, isGuarding: boolean) => {
    if (nextEnemyHp <= 0) {
      scheduleTimeout(() => {
        retroAudio.victory();
        setTrack(heroAnimRef, 'victory');
        setTrack(leadAnimRef, 'defeat');
        setTrack(compAnimRef, 'defeat');
        setBattleLog(`Victory! ${leadChar.title} defeated in ${config.label}.`);
        setBusy(false);
      }, 460);
      return;
    }

    scheduleTimeout(() => {
      const useSkill = Math.random() > 0.55;
      setTrack(leadAnimRef, useSkill ? 'skill' : 'attack');
      setTrack(compAnimRef, 'attack');
      retroAudio.slash();

      scheduleTimeout(() => {
        const rawDmg = zone === 'dungeon' ? 18 : 14;
        const dmg = isGuarding ? Math.max(4, Math.floor(rawDmg / 2)) : rawDmg;
        retroAudio.hit();
        setHeroHp((prev) => {
          const updated = Math.max(0, prev - dmg);
          if (updated === 0) {
            setTrack(heroAnimRef, 'defeat');
            setTrack(leadAnimRef, 'victory');
            setBattleLog('Cultivator fallen! Click Reset to replay the duel.');
          } else {
            setTrack(heroAnimRef, isGuarding ? 'guard' : 'hit');
            setBattleLog(
              `${leadChar.title} strikes for ${dmg} damage${isGuarding ? ' (Qi Guarded)' : ''}.`
            );
          }
          return updated;
        });
        spawnPopup(`-${dmg}`, '#FB7185', 'hero');
        setBusy(false);
      }, 280);
    }, 760);
  };

  const handleAction = (action: 'attack' | 'azure' | 'guard' | 'heal') => {
    if (busy || heroHp <= 0 || enemyHp <= 0) return;

    if (action === 'azure' && heroMp < 10) {
      retroAudio.click();
      setBattleLog('Insufficient Spirit Qi (requires 10 MP).');
      return;
    }

    setBusy(true);

    if (action === 'attack' || action === 'azure') {
      const isSkill = action === 'azure';
      const dmg = isSkill ? 36 : 20;
      setTrack(heroAnimRef, isSkill ? 'skill' : 'attack');
      if (isSkill) {
        retroAudio.azureSkill();
        setHeroMp((m) => Math.max(0, m - 10));
      } else {
        retroAudio.slash();
      }

      const nextEnemyHp = Math.max(0, enemyHp - dmg);
      scheduleTimeout(() => {
        setTrack(leadAnimRef, 'hit');
        setTrack(compAnimRef, 'hit');
        setEnemyHp(nextEnemyHp);
        spawnPopup(`-${dmg}`, isSkill ? '#5EEAD4' : '#F8FAFC', 'enemy');
        setBattleLog(
          isSkill
            ? `Azure Sword Qi cleaves through for ${dmg} spirit damage!`
            : `Jian Strike deals ${dmg} damage.`
        );
      }, 240);

      scheduleEnemyTurn(nextEnemyHp, false);
    } else if (action === 'guard') {
      retroAudio.click();
      setTrack(heroAnimRef, 'guard');
      setBattleLog(`${heroChar.title} channels Qi Guard, halving incoming damage.`);
      scheduleEnemyTurn(enemyHp, true);
    } else if (action === 'heal') {
      retroAudio.heal();
      setTrack(heroAnimRef, 'heal');
      const amount = 28;
      setHeroHp((h) => Math.min(100, h + amount));
      spawnPopup(`+${amount}`, '#34D399', 'hero');
      setBattleLog(`Consumed Jade Spirit Pill and restored ${amount} HP.`);
      scheduleEnemyTurn(enemyHp, false);
    }
  };

  const handleDownloadBackdrop = async () => {
    retroAudio.click();
    setExporting(true);
    try {
      await exportImageAsPng(config.bgSrc, config.downloadName);
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="battle-preview" className="mx-auto max-w-[1280px] px-6 py-14 border-t border-white/8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-teal-400 mb-2">
            16:9 Side-View Gongbi Battle Stages
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            Bamboo Grove & Crypt Battle Preview
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Preview grounded movement and combat animations across the Spirit Bamboo Grove and
            Ancient Cultivation Crypt backdrops, or toggle HUD off to inspect the clean artwork.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-teal-400" /> : <VolumeX className="h-3.5 w-3.5 text-slate-500" />}
            {soundEnabled ? 'SFX On' : 'SFX Muted'}
          </button>

          <button
            type="button"
            onClick={handleDownloadBackdrop}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-400 hover:bg-teal-300 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting...' : 'Download Backdrop PNG'}
          </button>
        </div>
      </div>

      {/* Stage Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#141D21] border border-white/8 rounded-lg">
            {(['forest', 'dungeon'] as BattleZone[]).map((z) => {
              const active = zone === z;
              return (
                <button
                  key={z}
                  type="button"
                  onClick={() => handleZoneSwitch(z)}
                  className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {BATTLE_ZONES[z].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              onClearCustomEnemy();
              const nextIdx = (encounterIdx + 1) % config.encounters.length;
              setEncounterIdx(nextIdx);
              const nextLead = getCharacterById(config.encounters[nextIdx].lead);
              resetEncounter(zone, nextLead.title);
            }}
            className="px-3.5 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cycle Encounter ({leadChar.title})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setShowCombatHud((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCombatHud ? <Eye className="h-3.5 w-3.5 text-teal-400" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
            {showCombatHud ? 'HUD & Fighters: On' : 'Clean Backdrop Only'}
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setShowParticles((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141D21] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            {showParticles ? 'Spirit Mist: On' : 'Spirit Mist: Off'}
          </button>
        </div>
      </div>

      {/* 16:9 Battle Stage Container */}
      <div className="bg-[#121A1E] border border-white/8 rounded-xl overflow-hidden">
        <div className="relative aspect-video w-full bg-[#0A0F12] overflow-hidden">
          <img
            src={config.bgSrc}
            alt={config.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover ink-render"
          />

          <canvas
            ref={stageCanvasRef}
            width={800}
            height={450}
            className="absolute inset-0 w-full h-full pointer-events-none ink-render"
          />

          {showCombatHud &&
            popups.map((p) => (
              <span
                key={p.id}
                style={{ color: p.color }}
                className={`absolute font-mono font-bold text-lg md:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] pointer-events-none transition-transform duration-300 ${
                  p.target === 'enemy' ? 'right-[27%] top-[46%]' : 'left-[23%] top-[48%]'
                }`}
              >
                {p.text}
              </span>
            ))}

          {showCombatHud && (
            <div className="absolute inset-x-0 top-0 p-4 flex flex-wrap items-start justify-between gap-4 bg-gradient-to-b from-black/65 via-black/25 to-transparent pointer-events-none">
              <div className="bg-[#0D1316]/90 border border-white/15 rounded-lg px-3.5 py-2.5 min-w-[220px]">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-100 mb-1.5">
                  <span>{heroChar.title}</span>
                  <span className="font-mono tabular-nums text-emerald-400">HP {heroHp}/100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-1.5">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-200"
                    style={{ width: `${heroHp}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-teal-300">
                  <span>Spirit Qi</span>
                  <span>{heroMp}/40</span>
                </div>
              </div>

              <div className="bg-[#0D1316]/90 border border-white/15 rounded-lg px-3.5 py-2.5 min-w-[230px]">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-100 mb-1.5">
                  <span>{leadChar.title}</span>
                  <span className="font-mono tabular-nums text-amber-300">
                    HP {enemyHp}/{config.enemyMaxHp}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-200"
                    style={{ width: `${(enemyHp / config.enemyMaxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {showCombatHud ? (
          <div className="px-5 py-4 border-t border-white/8 bg-[#0E1518] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-sm text-slate-200">{battleLog}</p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleAction('attack')}
                disabled={busy || heroHp <= 0 || enemyHp <= 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A2429] hover:bg-slate-700 disabled:opacity-40 border border-white/10 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sword className="h-3.5 w-3.5" />
                Jian Strike
              </button>
              <button
                type="button"
                onClick={() => handleAction('azure')}
                disabled={busy || heroHp <= 0 || enemyHp <= 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-400 hover:bg-teal-300 disabled:opacity-40 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Azure Sword Qi (10 MP)
              </button>
              <button
                type="button"
                onClick={() => handleAction('guard')}
                disabled={busy || heroHp <= 0 || enemyHp <= 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A2429] hover:bg-slate-700 disabled:opacity-40 border border-white/10 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5" />
                Qi Guard
              </button>
              <button
                type="button"
                onClick={() => handleAction('heal')}
                disabled={busy || heroHp <= 0 || enemyHp <= 0}
                className="px-3.5 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-400/30 text-xs font-semibold text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Spirit Pill
              </button>
              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  resetEncounter(zone);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1012] hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        ) : (
          <div className="px-5 py-3 border-t border-white/8 bg-[#0E1518] flex items-center justify-between text-xs text-slate-400">
            <span>{config.title} — Clean 16:9 Battle Background Preview</span>
            <span className="font-mono">{config.label}</span>
          </div>
        )}
      </div>
    </section>
  );
};
